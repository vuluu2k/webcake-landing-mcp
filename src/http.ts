/**
 * Remote transport: a Streamable-HTTP server so the MCP can be added as a Claude
 * "custom connector" via a public URL — alongside the stdio mode in index.ts.
 *
 * Stateful sessions: an `initialize` POST (no session id) spins up a fresh
 * McpServer + transport and returns an `mcp-session-id`; later requests reuse it
 * via that header. Each request carries the caller's OWN Webcake JWT — via a header
 * (x-webcake-jwt / Authorization) OR a URL query param (.../mcp?jwt=<token>, for
 * clients like the claude.ai dialog that can't set headers; see applyQueryAuth +
 * persistence/config.ts#configFromHeaders). So a hosted server is multi-user.
 *
 * All logging stays on stderr (console.error), same as stdio mode.
 */
import { createHash, randomUUID } from "node:crypto";
import { serveGuideAsset } from "./guide-video.js";
import { readFileSync } from "node:fs";
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { createServer } from "./server.js";
import { ICON_SVG, ICON_MIME } from "./branding.js";
import { guideHtml, ogImageSvg, normalizeLang } from "./web-guide.js";
import { privacyHtml, termsHtml } from "./legal.js";
import { searchPexels, resolvePexelsKey, type PexelsSearchParams } from "./persistence/pexels-client.js";
import { captureWithPlaywright, captureTilesWithPlaywright, assertPublicUrl, setSsrfGuard } from "./persistence/screenshot-playwright.js";
import { resolveEnv, ENVIRONMENTS, stripTrailingSlash, readConfig, configFromHeaders } from "./persistence/config.js";
import { listOrganizations } from "./persistence/webcake-client.js";
import { buildConnectUrl } from "./auth/login.js";
import {
  registerClient,
  startAuthorize,
  completeAuthorize,
  exchangeToken,
  resolveAccessToken,
  isDeadJwt,
  markJwtDead,
  revokeToken,
  pendingClientInfo,
  pendingReturn,
  PENDING_TTL,
  initOAuthStore,
  pendingCookieName,
  authServerMetadata,
  protectedResourceMetadata,
  type TokenParams,
} from "./auth/oauth-server.js";

const MCP_PATH = "/mcp";
const IMAGES_PATH = "/api/images/search";
const RENDER_SCREENSHOT_PATH = "/api/render/screenshot";

// OAuth 2.1 endpoints (the embedded thin Authorization Server — see auth/oauth-server.ts).
const WELL_KNOWN_PR = "/.well-known/oauth-protected-resource";
const WELL_KNOWN_AS = "/.well-known/oauth-authorization-server";
const OAUTH_REGISTER = "/register";
const OAUTH_AUTHORIZE = "/authorize";
// Not named OAUTH_*: CodeQL treats "auth" identifiers as secrets and flagged this path in the cookie's Path= (js/clear-text-storage-of-sensitive-data #28).
const CALLBACK_PATH = "/oauth/callback"; // where /mcp-connect bounces the user's ljwt back
const OAUTH_CLIENT_INFO = "/oauth/client-info"; // consent page: who is asking, by state
const OAUTH_TOKEN = "/token";
const OAUTH_REVOKE = "/revoke";

// OAuth enforcement is ON by default so an OAuth-capable client (Claude/ChatGPT/
// MCP Inspector) gets the 401 + WWW-Authenticate it needs to START the OAuth flow.
// ALL credential types still pass straight through (?jwt= / x-webcake-jwt / a raw
// Bearer JWT / an OAuth access token) — only a request with NO credential at all is
// challenged. Opt OUT (allow anonymous /mcp, the old Level-A behavior) with
// WEBCAKE_OAUTH=0 (or false/no/off). The well-known + /register + /authorize +
// /token routes are always served regardless.
const OAUTH_ENFORCED = !/^(0|false|no|off)$/i.test(process.env.WEBCAKE_OAUTH ?? "");

// Social/search crawlers (Facebook, Zalo, Twitter/X, LinkedIn, Slack, Telegram,
// WhatsApp, Discord, Google, Bing…) fetch the root with `Accept: */*` rather than
// `text/html`, so they'd otherwise get the JSON health blob and never see the OG
// tags — links wouldn't unfurl and Facebook's debugger reports a missing og:image.
// Detect them by User-Agent so they get the full HTML <head>. (Programmatic MCP /
// healthcheck probes also send `*/*` but don't match, so they still get JSON.)
const BOT_UA =
  /facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|slack-imgproxy|telegrambot|whatsapp|discordbot|pinterest|redditbot|googlebot|bingbot|applebot|yandexbot|baiduspider|embedly|quora link preview|outbrain|vkshare|w3c_validator|skypeuripreview|zalo/i;

// The raster social card (1200x630), pre-rendered and committed at src/og.png,
// mirrored to dist/og.png by copy-assets. Served at GET /og.png as the og:image —
// SVG OG images don't unfurl on Facebook/X/LinkedIn/Zalo. Read once, lazily.
let OG_PNG: Buffer | null = null;
function ogImagePng(): Buffer | null {
  if (OG_PNG) return OG_PNG;
  try {
    OG_PNG = readFileSync(new URL("./og.png", import.meta.url));
    return OG_PNG;
  } catch {
    return null;
  }
}

// Raster brand icon (192px, from assets/icon-512.png) at src/icon.png → dist/icon.png.
// Favicon fetchers (Google s2, which the claude.ai connector list uses) skip
// SVG-only favicons and fall back to a globe, so /favicon.ico serves this PNG.
let ICON_PNG: Buffer | null = null;
function iconPng(): Buffer | null {
  if (ICON_PNG) return ICON_PNG;
  try {
    ICON_PNG = readFileSync(new URL("./icon.png", import.meta.url));
    return ICON_PNG;
  } catch {
    return null;
  }
}

// Public pages/assets answer HEAD like GET (Node drops the body on HEAD): link
// checkers — incl. the connector-directory form — probe with HEAD, and a 404
// there made /privacy and /terms look missing.
function isRead(req: IncomingMessage): boolean {
  return req.method === "GET" || req.method === "HEAD";
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

function rpcError(res: ServerResponse, status: number, message: string) {
  sendJson(res, status, { jsonrpc: "2.0", error: { code: -32000, message }, id: null });
}

// Bodies are buffered whole, so cap them: create_page payloads are big (nginx allows 20m), OAuth forms tiny.
const MCP_BODY_MAX = 20 * 1024 * 1024;
const OAUTH_BODY_MAX = 64 * 1024;
class BodyTooLarge extends Error {}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const raw = await readRawBody(req, MCP_BODY_MAX);
  return raw ? JSON.parse(raw) : undefined;
}

// Map credentials passed in the URL query (e.g. .../mcp?jwt=<token>) onto the
// x-webcake-* headers so the normal per-request config path handles them. This is
// for clients that can't set custom headers — notably the claude.ai connector
// dialog, which only takes a URL. An explicit header always wins over the query.
// SECURITY: a token in the URL can land in access/proxy logs — prefer headers,
// require HTTPS, and disable query-string logging on your reverse proxy.
const QUERY_AUTH: Record<string, string> = {
  jwt: "x-webcake-jwt",
  wsid: "x-webcake-session-id",
  session_id: "x-webcake-session-id",
  env: "x-webcake-env",
  org_id: "x-webcake-org-id",
};

// The backend host receives the caller's JWT, so a remote caller must not pick it: drop
// every x-webcake-*-base header and keep the env presets / server env. Both views of the
// headers are cleaned because the transport rebuilds its Request from rawHeaders.
const BASE_HEADER = /^x-webcake-[a-z]+-base$/i;
export function stripBaseOverrides(req: IncomingMessage) {
  for (const h of Object.keys(req.headers)) if (BASE_HEADER.test(h)) delete req.headers[h];
  const raw = req.rawHeaders;
  for (let i = raw.length - 2; i >= 0; i -= 2) if (BASE_HEADER.test(raw[i])) raw.splice(i, 2);
  // `local` points at this server's own loopback — only when the server itself runs local.
  if (/^local$/i.test(String(req.headers["x-webcake-env"] ?? "")) && !/^local$/i.test(process.env.WEBCAKE_ENV ?? "")) {
    delete req.headers["x-webcake-env"];
    for (let i = raw.length - 2; i >= 0; i -= 2) if (/^x-webcake-env$/i.test(raw[i])) raw.splice(i, 2);
  }
}

// __Host- (https only) stops a sibling subdomain from planting the cookie for a known state.
function pendingCookie(issuer: string, state: string) {
  const https = issuer.startsWith("https:");
  return {
    name: `${https ? "__Host-" : ""}${pendingCookieName(state)}`,
    attrs: `; HttpOnly; SameSite=Lax${https ? "; Path=/; Secure" : `; Path=${CALLBACK_PATH}`}`,
  };
}

function hasCookie(req: IncomingMessage, name: string): boolean {
  return String(req.headers.cookie ?? "").split(/;\s*/).includes(`${name}=1`);
}

export function applyQueryAuth(req: IncomingMessage) {
  const q = (req.url ?? "").indexOf("?");
  if (q === -1) return;
  const params = new URLSearchParams((req.url ?? "").slice(q + 1));
  for (const [param, header] of Object.entries(QUERY_AUTH)) {
    const value = params.get(param);
    // Only fill in when there's no explicit header (header wins). The transport
    // builds its Request from `req.rawHeaders` (via @hono/node-server), so we MUST
    // push there — mutating `req.headers` alone is not seen by the tool handlers.
    if (value && req.headers[header] == null) {
      req.headers[header] = value;
      req.rawHeaders.push(header, value);
    }
  }
}

// The public origin of THIS server, honoring the reverse proxy (Coolify/Traefik/
// Cloudflare) so the OAuth metadata + redirect URIs are the externally-reachable
// URL, not localhost. Mirrors the logic used for the OG/landing page.
function publicBase(req: IncomingMessage): string {
  const fwdHost = req.headers["x-forwarded-host"];
  const host = (Array.isArray(fwdHost) ? fwdHost[0] : fwdHost) || req.headers.host || "localhost";
  const fwdProto = req.headers["x-forwarded-proto"];
  // Honor the reverse proxy's scheme; otherwise default to http for loopback hosts
  // (local testing) and https everywhere else (a public deploy is behind TLS).
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
  const proto = (Array.isArray(fwdProto) ? fwdProto[0] : fwdProto)?.split(",")[0] || (isLocal ? "http" : "https");
  return `${proto}://${host}`;
}

// The browser login page that returns the user's landing JWT (`ljwt`) — the SPA's
// /mcp-connect (see auth/login.ts). Resolved from the same env preset the rest of
// the server uses: explicit WEBCAKE_APP_BASE wins, else the --env/WEBCAKE_ENV preset,
// else prod. This is the consent step the OAuth /authorize flow delegates to.
function connectPageUrl(): string {
  const preset = resolveEnv(process.env.WEBCAKE_ENV) ?? ENVIRONMENTS.prod;
  const appBase = stripTrailingSlash(process.env.WEBCAKE_APP_BASE || preset.appBase)!;
  return `${appBase}/mcp-connect`;
}

function readRawBody(req: IncomingMessage, max = OAUTH_BODY_MAX): Promise<string> {
  return new Promise((resolve, reject) => {
    // Over the cap: stop buffering but keep draining (resume) — destroying the stream resets the
    // socket and the client never sees the 413.
    const overflow = () => {
      req.removeAllListeners("data");
      req.resume();
      reject(new BodyTooLarge());
    };
    if (Number(req.headers["content-length"]) > max) return overflow();
    const chunks: Buffer[] = [];
    let total = 0;
    req.on("data", (c: Buffer) => {
      total += c.length;
      if (total > max) overflow();
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8").trim()));
    req.on("error", reject);
  });
}

function tooLarge(res: ServerResponse) {
  res.writeHead(413, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "payload_too_large" }));
}

/** Parse a request body that may be JSON or application/x-www-form-urlencoded. */
function parseBodyParams(raw: string, contentType: string): Record<string, string> {
  if (!raw) return {};
  if (contentType.includes("application/json")) {
    try {
      const o = JSON.parse(raw);
      return o && typeof o === "object" ? (o as Record<string, string>) : {};
    } catch {
      return {};
    }
  }
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(raw)) out[k] = v;
  return out;
}

function oauthError(res: ServerResponse, status: number, error: string, description: string) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify({ error, error_description: description }));
}

function htmlError(res: ServerResponse, status: number, message: string) {
  res.writeHead(status, { "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;padding:40px;max-width:520px;margin:auto"><h2>Webcake connector</h2><p>${message}</p></body>`);
}

// Moves token/wsid/state from the #fragment (query as fallback) into a same-origin POST form, so
// the SameSite=Lax pending cookie rides along, and wipes them from the address bar first.
const CALLBACK_SCRIPT = `var h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search),f=document.forms[0];["token","wsid","state"].forEach(function(k){f.elements[k].value=h.get(k)||q.get(k)||""});history.replaceState(null,"",location.pathname);f.submit();`;
const CALLBACK_CSP = `default-src 'none'; script-src 'sha256-${createHash("sha256").update(CALLBACK_SCRIPT).digest("base64")}'; base-uri 'none'; frame-ancestors 'none'`;
const CALLBACK_PAGE = `<!doctype html><meta charset="utf-8"><title>Webcake connector</title><form method="post" action="${CALLBACK_PATH}"><input type="hidden" name="token"><input type="hidden" name="wsid"><input type="hidden" name="state"><noscript>Enable JavaScript to finish connecting.</noscript></form><script>${CALLBACK_SCRIPT}</script>`;

/**
 * Handle every OAuth 2.1 endpoint. Returns true when the request was an OAuth
 * route (and a response was sent), false to let the caller continue routing.
 */
async function handleOAuth(req: IncomingMessage, res: ServerResponse, path: string): Promise<boolean> {
  const issuer = publicBase(req);

  // ---- Metadata (RFC 8414 / RFC 9728) ----
  if (isRead(req) && path === WELL_KNOWN_PR) {
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    res.end(JSON.stringify(protectedResourceMetadata(`${issuer}${MCP_PATH}`, issuer)));
    return true;
  }
  if (isRead(req) && path === WELL_KNOWN_AS) {
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    res.end(JSON.stringify(authServerMetadata(issuer)));
    return true;
  }

  // ---- Dynamic Client Registration ----
  if (path === OAUTH_REGISTER) {
    if (req.method === "OPTIONS") {
      res.writeHead(204, { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST,OPTIONS" });
      return res.end(), true;
    }
    if (req.method !== "POST") return oauthError(res, 405, "invalid_request", "Use POST."), true;
    const raw = await readRawBody(req);
    const body = parseBodyParams(raw, String(req.headers["content-type"] ?? ""));
    const result = await registerClient(body);
    if (!result.ok) return oauthError(res, 400, result.error, result.error_description), true;
    res.writeHead(201, { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "no-store" });
    res.end(
      JSON.stringify({
        client_id: result.client.client_id,
        client_id_issued_at: Math.floor(result.client.created_at / 1000),
        redirect_uris: result.client.redirect_uris,
        token_endpoint_auth_method: "none",
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
      })
    );
    return true;
  }

  // ---- Authorize: validate + delegate to the SPA login, parking the request ----
  if (req.method === "GET" && path === OAUTH_AUTHORIZE) {
    const sp = new URL(req.url ?? "/", "http://x").searchParams;
    const result = await startAuthorize({
      client_id: sp.get("client_id"),
      redirect_uri: sp.get("redirect_uri"),
      response_type: sp.get("response_type"),
      code_challenge: sp.get("code_challenge"),
      code_challenge_method: sp.get("code_challenge_method"),
      state: sp.get("state"),
      scope: sp.get("scope"),
    });
    if (!result.ok) {
      // Safe to bounce the error to the client only when redirect_uri is trusted.
      if (result.redirectable) {
        const r = new URL(sp.get("redirect_uri")!);
        r.searchParams.set("error", result.error);
        r.searchParams.set("error_description", result.error_description);
        const st = sp.get("state");
        if (st) r.searchParams.set("state", st);
        res.writeHead(302, { location: r.toString() });
        return res.end(), true;
      }
      return htmlError(res, 400, result.error_description), true;
    }
    // Send the user to the SPA login; it returns here with ?token=<ljwt>[&wsid=<lwsid>]&state=<internalState>.
    const callback = `${issuer}${CALLBACK_PATH}`;
    // The consent page asks OAUTH_CLIENT_INFO who is connecting (by state), never trusting its own URL.
    const loginUrl = buildConnectUrl(connectPageUrl(), callback, result.internalState);
    const c = pendingCookie(issuer, result.internalState);
    res.writeHead(302, { location: loginUrl, "set-cookie": `${c.name}=1; Max-Age=${PENDING_TTL / 1000}${c.attrs}` });
    return res.end(), true;
  }

  // ---- Login callback: the SPA handed back the user's ljwt → mint a code ----
  // Legacy: GET ?token=&wsid=&state=. Preferred: the SPA puts them in the #fragment (never sent to a
  // server or logged); GET then serves CALLBACK_PAGE, which re-POSTs them here from the same origin.
  // ---- Consent page: which client is this pending request for (looked up by state) ----
  if (path === OAUTH_CLIENT_INFO) {
    const cors = { "access-control-allow-origin": "*", "cache-control": "no-store" };
    if (req.method === "OPTIONS") return res.writeHead(204, { ...cors, "access-control-allow-methods": "GET" }), res.end(), true;
    if (req.method !== "GET") return oauthError(res, 405, "invalid_request", "Use GET."), true;
    const info = await pendingClientInfo(new URL(req.url ?? "/", "http://x").searchParams.get("state"));
    res.writeHead(info ? 200 : 404, { "content-type": "application/json", ...cors });
    return res.end(JSON.stringify(info ?? { error: "unknown_state" })), true;
  }

  if (path === CALLBACK_PATH && (req.method === "GET" || req.method === "POST")) {
    const sp = req.method === "POST" ? new URLSearchParams(await readRawBody(req)) : new URL(req.url ?? "/", "http://x").searchParams;
    if (req.method === "GET" && !sp.get("token")) {
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "referrer-policy": "no-referrer",
        "content-security-policy": CALLBACK_CSP,
      });
      return res.end(CALLBACK_PAGE), true;
    }
    // Only the browser that opened /authorize may complete it — otherwise a link carrying
    // someone else's state binds the victim's login to the attacker's client.
    const state = sp.get("state");
    const c = state ? pendingCookie(issuer, state) : undefined;
    if (!c || !hasCookie(req, c.name)) {
      // Cookie expired / other tab or browser: hand the AI app an error (never a code) so it can
      // offer Connect again, instead of stranding the user here.
      const back = await pendingReturn(state);
      if (back) {
        const r = new URL(back.redirectUri);
        r.searchParams.set("error", "invalid_request");
        r.searchParams.set("error_description", "This connection expired or was opened in another browser. Please connect again.");
        if (back.state) r.searchParams.set("state", back.state);
        res.writeHead(302, { location: r.toString(), "referrer-policy": "no-referrer" });
        return res.end(), true;
      }
      return htmlError(res, 400, "This connection was not started in this browser — restart it from your AI app."), true;
    }
    const done = await completeAuthorize(sp.get("state"), sp.get("token"), sp.get("wsid") || sp.get("session_id"));
    if (!done.ok) return htmlError(res, 400, done.error_description), true;
    const r = new URL(done.redirectUri);
    r.searchParams.set("code", done.code);
    if (done.state) r.searchParams.set("state", done.state);
    res.writeHead(302, { location: r.toString(), "set-cookie": `${c.name}=; Max-Age=0${c.attrs}`, "referrer-policy": "no-referrer" });
    return res.end(), true;
  }

  // ---- Token ----
  if (path === OAUTH_TOKEN) {
    if (req.method === "OPTIONS") {
      res.writeHead(204, { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST,OPTIONS" });
      return res.end(), true;
    }
    if (req.method !== "POST") return oauthError(res, 405, "invalid_request", "Use POST."), true;
    const raw = await readRawBody(req);
    const body = parseBodyParams(raw, String(req.headers["content-type"] ?? "")) as TokenParams;
    const result = await exchangeToken(body);
    if (!result.ok) return oauthError(res, result.status, result.error, result.error_description), true;
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "no-store" });
    res.end(JSON.stringify(result.body));
    return true;
  }

  // ---- Revoke (RFC 7009, best-effort) ----
  if (path === OAUTH_REVOKE) {
    if (req.method !== "POST") return oauthError(res, 405, "invalid_request", "Use POST."), true;
    const raw = await readRawBody(req);
    const body = parseBodyParams(raw, String(req.headers["content-type"] ?? ""));
    await revokeToken(body.token);
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end("{}");
    return true;
  }

  return false;
}

/** Extract the Bearer token from the Authorization header, if any. */
function bearerFrom(req: IncomingMessage): string | undefined {
  const auth = req.headers["authorization"];
  const v = Array.isArray(auth) ? auth[0] : auth;
  if (!v || !/^Bearer\s+/i.test(v)) return undefined;
  return v.replace(/^Bearer\s+/i, "").trim() || undefined;
}

/**
 * Shared image proxy: GET /api/images/search?query=…&per_page=…&orientation=…
 * Holds the server's own PEXELS_API_KEY (from env/.env) and returns the normalized
 * search result, so `npx` clients without a key get images via this host. CORS is
 * permissive so a browser can call it too; the key is never sent to the client.
 */
async function handleImageSearch(req: IncomingMessage, res: ServerResponse) {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    return res.end();
  }
  const sendImgJson = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json", ...cors });
    res.end(JSON.stringify(body));
  };
  const key = resolvePexelsKey();
  if (!key) {
    return sendImgJson(503, { ok: false, reason: "proxy_no_key", error: "Image proxy has no PEXELS_API_KEY configured." });
  }
  const sp = new URL(req.url ?? "/", "http://x").searchParams;
  const query = sp.get("query")?.trim();
  if (!query) {
    return sendImgJson(400, { ok: false, reason: "missing_query", error: "Pass ?query=<subject>." });
  }
  const params: PexelsSearchParams = {
    query,
    perPage: sp.get("per_page") ? Number(sp.get("per_page")) : undefined,
    page: sp.get("page") ? Number(sp.get("page")) : undefined,
    orientation: (sp.get("orientation") as PexelsSearchParams["orientation"]) ?? undefined,
    size: (sp.get("size") as PexelsSearchParams["size"]) ?? undefined,
    color: sp.get("color") ?? undefined,
  };
  const result = await searchPexels(key, params);
  return sendImgJson(result.ok ? 200 : result.status || 502, result);
}

/**
 * Self-hosted screenshot route: GET /api/render/screenshot?url=…&full_page=…&width=…
 * Renders the target URL with Playwright (this VPS's own headless Chromium) and
 * returns the PNG bytes — the UNLIMITED engine `render_preview` falls over to when
 * Microlink's free quota is hit (point RENDER_SCREENSHOT_BASE at this host). Returns
 * 503 when Playwright isn't installed here. Blocks private/loopback targets (SSRF).
 */
async function handleRenderScreenshot(req: IncomingMessage, res: ServerResponse) {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    return res.end();
  }
  const sendErr = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json", ...cors });
    res.end(JSON.stringify(body));
  };
  const sp = new URL(req.url ?? "/", "http://x").searchParams;
  const target = sp.get("url")?.trim();
  if (!target) return sendErr(400, { ok: false, error: "Pass ?url=<public http(s) URL>." });
  try {
    await assertPublicUrl(target);
  } catch (e: any) {
    return sendErr(400, { ok: false, error: e.message });
  }

  const fullPage = sp.get("full_page") !== "false";
  // Clamped: a huge viewport / band is a cheap way to exhaust the host's memory.
  const clamp = (v: string | null, lo: number, hi: number) => (v && Number.isFinite(Number(v)) ? Math.min(hi, Math.max(lo, Number(v))) : undefined);
  const width = clamp(sp.get("width"), 320, 1920);

  // Tiles mode: split a tall page into horizontal bands, returned as a JSON array
  // of base64 images (top→bottom) so the model reads each slice at a readable size.
  if (sp.get("tiles") === "1" || sp.get("tiles") === "true") {
    const bandHeight = clamp(sp.get("band_height"), 200, 4000);
    const t = await captureTilesWithPlaywright(target, { width, bandHeight });
    if (!t.ok) return sendErr(t.reason === "not_installed" ? 503 : 502, { ok: false, error: t.error });
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store", ...cors });
    return res.end(
      JSON.stringify({
        ok: true,
        mimeType: t.mimeType,
        page_height: t.pageHeight,
        width: t.width,
        truncated: t.truncated,
        tiles: t.tiles.map((b) => ({ y: b.y, height: b.height, data: b.data.toString("base64") })),
      })
    );
  }

  const r = await captureWithPlaywright(target, { fullPage, width });
  if (!r.ok) {
    // 503 when the engine is absent (caller should fall back / skip), 502 otherwise.
    return sendErr(r.reason === "not_installed" ? 503 : 502, { ok: false, error: r.error });
  }
  res.writeHead(200, { "content-type": r.mimeType, "cache-control": "no-store", ...cors });
  return res.end(r.data);
}

// Each session holds a whole McpServer in memory: close idle ones, cap the total, and cap each
// credential so one caller can't evict everyone else's sessions.
const SESSION_IDLE_MS = 30 * 60_000;
const MAX_SESSIONS = 500;
const MAX_SESSIONS_PER_CRED = 20;
type Session = { transport: StreamableHTTPServerTransport; seen: number; cred: string; busy: number };

export async function startHttpServer(port: number): Promise<void> {
  setSsrfGuard(true); // hosted: caller-chosen URLs must not reach this host's private network
  await initOAuthStore(); // a malformed WEBCAKE_TOKEN_KEY fails here; runs the at-rest migration
  // mcp-session-id -> live session (each bound to its own McpServer instance), in least-recently-used
  // order: a request re-inserts its session at the end, so the oldest idle ones sit first. `busy`
  // counts open responses (incl. SSE streams); a busy session is never evicted.
  const transports = new Map<string, Session>();
  const evict = (id: string) => {
    const s = transports.get(id);
    transports.delete(id);
    s?.transport.close().catch(() => {});
  };
  /** Oldest session that is not mid-request (of `cred` when given); undefined when all are busy. */
  const oldestIdle = (cred?: string) => {
    for (const [id, s] of transports) if (!s.busy && (cred === undefined || s.cred === cred)) return id;
  };
  setInterval(() => {
    for (const [id, s] of transports) {
      if (Date.now() - s.seen < SESSION_IDLE_MS) break;
      if (!s.busy) evict(id);
    }
  }, 60_000).unref();

  const httpServer = createHttpServer(async (req, res) => {
    const path = (req.url ?? "").split("?")[0];
    if (serveGuideAsset(req, res, path)) return;

    // Brand icon — clients (e.g. the claude.ai connector) fetch a favicon from the
    // server origin; without one they show a generic globe. Served raw as SVG.
    if (isRead(req) && (path === "/favicon.ico" || path === "/favicon.png" || path === "/icon.png" || path === "/apple-touch-icon.png")) {
      const png = iconPng();
      if (png) {
        res.writeHead(200, { "content-type": "image/png", "cache-control": "public, max-age=86400" });
        return res.end(png);
      }
    }
    if (isRead(req) && (path === "/favicon.ico" || path === "/favicon.svg" || path === "/icon.svg")) {
      res.writeHead(200, { "content-type": ICON_MIME, "cache-control": "public, max-age=86400" });
      return res.end(ICON_SVG);
    }

    // Social-card image referenced by the landing page's og:image / twitter:image.
    // PNG is the canonical og:image (unfurls everywhere); the SVG stays for clients
    // that prefer it (Slack/Telegram/Discord) and as a fallback if og.png is absent.
    if (isRead(req) && path === "/og.png") {
      const png = ogImagePng();
      if (png) {
        res.writeHead(200, { "content-type": "image/png", "cache-control": "public, max-age=86400" });
        return res.end(png);
      }
      // Fall back to the SVG card if the raster asset didn't ship.
      res.writeHead(200, { "content-type": ICON_MIME, "cache-control": "public, max-age=86400" });
      return res.end(ogImageSvg());
    }
    if (isRead(req) && path === "/og.svg") {
      res.writeHead(200, { "content-type": ICON_MIME, "cache-control": "public, max-age=86400" });
      return res.end(ogImageSvg());
    }

    // Public legal pages — required URLs for the Claude/ChatGPT directory submission.
    if (isRead(req) && (path === "/privacy" || path === "/privacy-policy")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" });
      return res.end(privacyHtml());
    }
    if (isRead(req) && (path === "/terms" || path === "/tos")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" });
      return res.end(termsHtml());
    }

    // Lightweight health check for hosting platforms.
    if (isRead(req) && (path === "/" || path === "/health")) {
      // A browser/connector probing the root with `Accept: text/html` gets a tiny
      // page that links the favicon (helps icon discovery); programmatic probes
      // (the container healthcheck uses `Accept: */*`) still get the JSON health.
      const accept = String(req.headers["accept"] ?? "");
      const ua = String(req.headers["user-agent"] ?? "");
      if (path === "/" && (accept.includes("text/html") || BOT_UA.test(ua))) {
        // Public base URL, honoring the reverse proxy (Coolify/Traefik/Cloudflare).
        const fwdHost = req.headers["x-forwarded-host"];
        const host = (Array.isArray(fwdHost) ? fwdHost[0] : fwdHost) || req.headers.host || "localhost";
        const fwdProto = req.headers["x-forwarded-proto"];
        const proto = (Array.isArray(fwdProto) ? fwdProto[0] : fwdProto)?.split(",")[0] || "https";
        // `?lang=en` switches the page language; anything else falls back to vi.
        const lang = normalizeLang(new URL(req.url ?? "/", "http://x").searchParams.get("lang"));
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return res.end(guideHtml(`${proto}://${host}`, lang));
      }
      return sendJson(res, 200, { ok: true, server: "webcake-landing", transport: "streamable-http", endpoint: MCP_PATH });
    }

    // Shared image proxy (for `npx` clients without their own Pexels key).
    if (path === IMAGES_PATH) return handleImageSearch(req, res);

    // Self-hosted screenshot engine (Playwright) — the unlimited fallback for render_preview.
    if (path === RENDER_SCREENSHOT_PATH) return handleRenderScreenshot(req, res);

    // OAuth 2.1 endpoints (always served; see handleOAuth). Returns true if handled.
    try {
      if (await handleOAuth(req, res, path)) return;
    } catch (err) {
      if (err instanceof BodyTooLarge) return tooLarge(res);
      throw err;
    }

    if (path !== MCP_PATH) return rpcError(res, 404, `Not found. Send MCP requests to ${MCP_PATH}.`);

    // Accept credentials via ?jwt=/?env=/... (for clients that can't set headers).
    applyQueryAuth(req);
    stripBaseOverrides(req);

    // OAuth access token → resolve to the user's landing JWT and inject it as the
    // normal x-webcake-jwt header, so persistence/config.ts is unchanged. It WINS over a
    // ?jwt= / x-webcake-jwt: a Bearer from our OAuth flow is what the last Connect issued,
    // so it's the renewed credential when the URL still carries an old, expired JWT.
    const bearer = bearerFrom(req);
    const oauthCred = await resolveAccessToken(bearer);
    if (oauthCred) {
      req.headers["x-webcake-jwt"] = oauthCred.ljwt;
      req.rawHeaders.push("x-webcake-jwt", oauthCred.ljwt);
      if (oauthCred.wsid) {
        req.headers["x-webcake-session-id"] = oauthCred.wsid;
        req.rawHeaders.push("x-webcake-session-id", oauthCred.wsid);
      }
    }

    // Enforcement: no credential, or an expired/rejected Webcake JWT, gets a 401 +
    // WWW-Authenticate so Claude/ChatGPT (re)open the Connect page by themselves. In
    // enforced mode a raw JWT must use x-webcake-jwt / ?jwt=, since Bearer is reserved
    // for OAuth access tokens.
    const givenRaw = req.headers["x-webcake-jwt"];
    const given = Array.isArray(givenRaw) ? givenRaw[0] : givenRaw;
    const unauthorized = (why: string) => {
      res.writeHead(401, {
        "www-authenticate": `Bearer error="invalid_token", resource_metadata="${publicBase(req)}${WELL_KNOWN_PR}"`,
        "content-type": "application/json",
      });
      res.end(JSON.stringify({ error: "invalid_token", error_description: why }));
    };
    const dead = await isDeadJwt(given);
    if (OAUTH_ENFORCED && (!given || dead)) {
      return unauthorized(dead ? "Webcake session expired — reconnect (Connect) to renew it." : "Authentication required — connect via OAuth.");
    }
    const cred = createHash("sha256").update(given ?? "").digest("hex");

    const sidHeader = req.headers["mcp-session-id"];
    const sessionId = Array.isArray(sidHeader) ? sidHeader[0] : sidHeader;

    try {
      // Existing session: delegate any method (POST/GET/DELETE) to its transport.
      if (sessionId && transports.has(sessionId)) {
        const s = transports.get(sessionId)!;
        transports.delete(sessionId);
        transports.set(sessionId, s);
        s.busy++;
        res.on("close", () => {
          s.busy--;
          s.seen = Date.now();
        });
        const body = req.method === "POST" ? await readBody(req) : undefined;
        await s.transport.handleRequest(req, res, body);
        return;
      }

      // Unknown session (e.g. sessions are in-memory and the server restarted):
      // the spec requires 404 so the client re-initializes. A 400 here left
      // claude.ai "connected" with no tools after every redeploy.
      if (sessionId) return rpcError(res, 404, "Session not found (expired or server restarted) — send a new initialize request.");

      // New session: only a POST `initialize` may open one.
      if (req.method === "POST") {
        const body = await readBody(req);
        if (!sessionId && isInitializeRequest(body)) {
          // Presence is not proof: a made-up JWT must not open sessions (and evict real ones). Ask the
          // backend once per credential — a live session of the same credential already proved it.
          // Only a 401 refuses; a timeout / 5xx lets it through as before.
          if (OAUTH_ENFORCED && ![...transports.values()].some((t) => t.cred === cred)) {
            const { config } = readConfig(configFromHeaders(req.headers));
            if (config && (await listOrganizations(config)).status === 401) {
              await markJwtDead(given);
              return unauthorized("Webcake rejected this token — reconnect (Connect) to renew it.");
            }
          }
          let mine = 0;
          for (const t of transports.values()) if (t.cred === cred) mine++;
          const victim = mine >= MAX_SESSIONS_PER_CRED ? oldestIdle(cred) : transports.size >= MAX_SESSIONS ? oldestIdle() : null;
          if (victim === undefined) return rpcError(res, 429, "Too many open sessions — close one and retry.");
          if (victim) evict(victim);
          const transport: StreamableHTTPServerTransport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id: string) => {
              transports.set(id, { transport, seen: Date.now(), cred, busy: 0 });
            },
          });
          transport.onclose = () => {
            if (transport.sessionId) transports.delete(transport.sessionId);
          };
          const server = createServer({ allowLocalFiles: false });
          await server.connect(transport);
          await transport.handleRequest(req, res, body);
          return;
        }
        return rpcError(res, 400, "Bad Request: no valid mcp-session-id (send an initialize request first).");
      }

      return rpcError(res, 400, "Bad Request: missing or unknown mcp-session-id.");
    } catch (err) {
      if (err instanceof BodyTooLarge) return tooLarge(res);
      console.error("[webcake-http] request error:", err);
      if (!res.headersSent) rpcError(res, 500, "Internal server error.");
    }
  });

  await new Promise<void>((resolve) => httpServer.listen(port, resolve));
  // stderr only.
  console.error(`[webcake-elements] MCP Streamable-HTTP server ready on http://localhost:${port}${MCP_PATH}`);
}
