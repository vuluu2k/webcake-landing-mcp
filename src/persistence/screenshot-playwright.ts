/**
 * Self-hosted screenshot engine (Playwright) for the serve-host's
 * GET /api/render/screenshot route — the UNLIMITED fallback the `render_preview`
 * tool falls over to when Microlink's free per-IP quota is exhausted.
 *
 * Playwright is NOT a package dependency (keeps `npx webcake-landing-mcp` light —
 * no Chromium download for stdio users). It is loaded LAZILY at runtime; absent →
 * captureWithPlaywright returns ok:false and the route replies 503. Install it
 * ONLY on the VPS that runs `serve`:
 *
 *   npm i playwright && npx playwright install --with-deps chromium
 *   # or, to reuse an already-installed Chrome/Chromium without the download:
 *   npm i playwright-core   and set CHROME_BIN=/path/to/chrome
 *
 * Launch uses CHROME_BIN / PLAYWRIGHT_CHROMIUM_PATH as executablePath when set
 * (so playwright-core can drive a system browser); otherwise Playwright's own
 * bundled Chromium. One browser is launched and reused; a fresh context per shot.
 */

// one shared import: concurrent first callers must all wait for it (a bare flag let the 2nd see null)
let pwLoad: Promise<any> | null = null;

// Chromium renders caller-chosen URLs, so its sandbox stays ON (needs unprivileged user namespaces,
// or seccomp=deploy/vps/chrome-seccomp.json in Docker). CHROMIUM_NO_SANDBOX=1 is the opt-out for a
// host that can't provide one.
const NO_SANDBOX = process.env.CHROMIUM_NO_SANDBOX === "1";
if (NO_SANDBOX) console.error("[render] WARNING: CHROMIUM_NO_SANDBOX=1 — Chromium runs WITHOUT its sandbox; a renderer exploit reaches this process's user.");
let browserPromise: Promise<any> | null = null;

/** Lazy-load `playwright` (then `playwright-core`); cache the result (incl. the not-installed case). */
async function loadPlaywright(): Promise<any> {
  // Variable specifier so tsc treats import() as `any` and does NOT require the
  // module to be installed at build time.
  pwLoad ??= (async () => {
    for (const spec of ["playwright", "playwright-core"]) {
      try {
        return await import(spec);
      } catch {
        /* not installed — try next */
      }
    }
    return null;
  })();
  return pwLoad;
}

/** True when a Playwright package is importable on this host. */
export async function playwrightInstalled(): Promise<boolean> {
  return !!(await loadPlaywright());
}

/** Launch (once) and reuse a headless Chromium. Returns null when unavailable. */
async function getBrowser(): Promise<any | null> {
  const pw = await loadPlaywright();
  if (!pw) return null;
  if (!browserPromise) {
    // Playwright adds --no-sandbox itself unless chromiumSandbox is true.
    const launchOpts: any = { headless: true, chromiumSandbox: !NO_SANDBOX, args: ["--disable-dev-shm-usage"] };
    const exe = process.env.PLAYWRIGHT_CHROMIUM_PATH || process.env.CHROME_BIN;
    if (exe) launchOpts.executablePath = exe;
    // No bundled Chromium and no CHROME_BIN (a dev machine): fall back to the installed Chrome.
    let first: any;
    browserPromise = pw.chromium.launch(launchOpts).catch((e: any) => {
      first = e;
      return exe ? Promise.reject(e) : pw.chromium.launch({ ...launchOpts, channel: "chrome" });
    }).catch((e: any) => {
      browserPromise = null; // allow a later retry
      // The route only says "failed to launch"; the real cause (e.g. "No usable sandbox!") goes to the log.
      console.error("[render] chromium launch failed:", String(first?.message ?? e).split("\n").slice(0, 4).join(" | "));
      throw e;
    });
  }
  try {
    return await browserPromise;
  } catch {
    return null;
  }
}

export type PwShotResult =
  | { ok: true; data: Buffer; mimeType: string }
  | { ok: false; error: string; reason?: "not_installed" };

/**
 * Output tuning (env-controlled, so the VPS operator picks the size/quality
 * tradeoff). Default JPEG — a full-page landing screenshot is ~5–10× smaller as
 * JPEG than PNG with no loss that matters for a layout/colour comparison, which
 * shrinks the base64 the model receives. `scale` (deviceScaleFactor) renders at a
 * lower pixel density to cut dimensions too; 1 = crisp, 0.5 = quarter the pixels.
 */
function outputOpts(): { type: "jpeg" | "png"; quality?: number; scale: number } {
  const fmt = (process.env.RENDER_SCREENSHOT_FORMAT ?? "jpeg").toLowerCase();
  const type = fmt === "png" ? "png" : "jpeg";
  const q = parseInt(process.env.RENDER_SCREENSHOT_QUALITY ?? "", 10);
  const quality = type === "jpeg" ? (Number.isFinite(q) && q >= 1 && q <= 100 ? q : 72) : undefined;
  const s = parseFloat(process.env.RENDER_SCREENSHOT_SCALE ?? "");
  const scale = Number.isFinite(s) && s > 0 && s <= 2 ? s : 1;
  return { type, quality, scale };
}

/** Default band height (CSS px) for tiling a tall page; env-tunable. */
function resolveBandHeight(): number {
  const b = parseInt(process.env.RENDER_SCREENSHOT_BAND_HEIGHT ?? "", 10);
  return Number.isFinite(b) && b >= 200 ? b : 1400;
}

/**
 * Run `fn` against a fresh browser context (viewport width + deviceScaleFactor),
 * with a single self-heal retry if the cached browser died (crash, or a system
 * Chrome that closed). Always closes the context. Never throws — the shared
 * lifecycle for both single-shot and tiled capture.
 */
export async function withContext<T>(
  width: number,
  scale: number,
  fn: (ctx: any) => Promise<T>
): Promise<{ ok: true; value: T } | { ok: false; error: string; reason?: "not_installed" }> {
  const pw = await loadPlaywright();
  if (!pw) {
    return {
      ok: false,
      reason: "not_installed",
      error: "playwright is not installed on this host (run: npm i playwright && npx playwright install chromium)",
    };
  }
  await acquireSlot();
  try {
    return await withContextUnlimited(width, scale, fn);
  } finally {
    releaseSlot();
  }
}

// ---------------------------------------------------------------------------
// RAM guard for small VPSes: cap concurrent captures (each context is
// ~100–300 MB) and close the browser after an idle spell so it doesn't sit on
// memory / slowly leak. RENDER_SCREENSHOT_CONCURRENCY (default 2),
// RENDER_SCREENSHOT_IDLE_MS (default 5 min, 0 = keep the browser forever).
// ---------------------------------------------------------------------------

const MAX_CONCURRENT = Math.max(1, parseInt(process.env.RENDER_SCREENSHOT_CONCURRENCY ?? "", 10) || 2);
const idleEnv = parseInt(process.env.RENDER_SCREENSHOT_IDLE_MS ?? "", 10);
const IDLE_CLOSE_MS = Number.isFinite(idleEnv) && idleEnv >= 0 ? idleEnv : 300_000;
let active = 0;
const waiters: (() => void)[] = [];
let idleTimer: ReturnType<typeof setTimeout> | null = null;

/** Wait for a capture slot. ponytail: unbounded FIFO queue — the HTTP caller's own timeout bounds the wait. */
export async function acquireSlot(): Promise<void> {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  if (active < MAX_CONCURRENT) {
    active++;
    return;
  }
  await new Promise<void>((r) => waiters.push(r)); // releaseSlot hands its slot over (active unchanged)
}

/** Free a slot: hand it to the next waiter, else arm the idle close once nothing is running. */
export function releaseSlot(): void {
  const next = waiters.shift();
  if (next) return next();
  active--;
  if (active === 0 && IDLE_CLOSE_MS > 0) {
    idleTimer = setTimeout(closeIdleBrowser, IDLE_CLOSE_MS);
    idleTimer.unref?.();
  }
}

/** Snapshot of the limiter (smoke coverage). */
export function slotStats() {
  return { active, waiting: waiters.length, max: MAX_CONCURRENT };
}

async function closeIdleBrowser(): Promise<void> {
  idleTimer = null;
  const p = browserPromise;
  browserPromise = null; // the next capture relaunches
  const browser = p ? await p.catch(() => null) : null;
  if (browser) await browser.close().catch(() => {});
}

async function withContextUnlimited<T>(
  width: number,
  scale: number,
  fn: (ctx: any) => Promise<T>
): Promise<{ ok: true; value: T } | { ok: false; error: string; reason?: "not_installed" }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    let browser = await getBrowser();
    if (!browser) return { ok: false, error: "failed to launch headless chromium (check CHROME_BIN / playwright install)" };
    if (typeof browser.isConnected === "function" && !browser.isConnected()) {
      browserPromise = null;
      browser = await getBrowser();
      if (!browser) return { ok: false, error: "failed to relaunch headless chromium" };
    }
    let ctx: any;
    try {
      ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: scale, serviceWorkers: "block" });
      const value = await fn(ctx);
      return { ok: true, value };
    } catch (e: any) {
      const msg = String(e?.message ?? e);
      const dead = /closed|disconnected|crash|Target page, context or browser/i.test(msg);
      if (dead && attempt === 0) {
        browserPromise = null;
        continue;
      }
      return { ok: false, error: `playwright capture failed: ${msg}` };
    } finally {
      if (ctx) await ctx.close().catch(() => {});
    }
  }
  return { ok: false, error: "playwright capture failed after retry" };
}

/** Load a page in `ctx`, wait for it to settle, return the page handle. */
async function openSettledPage(ctx: any, url: string): Promise<any> {
  await guardContext(ctx); // redirects + subresources must not reach the private network either
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 30_000 });
  await page.waitForTimeout(1200); // let webfonts/lazy images settle
  return page;
}

/** Screenshot a URL with Playwright (one image — full page or viewport). Never throws. */
export async function captureWithPlaywright(
  url: string,
  opts: { fullPage?: boolean; width?: number } = {}
): Promise<PwShotResult> {
  const out = outputOpts();
  const width = opts.width && Number.isFinite(opts.width) ? Math.round(opts.width) : 1280;
  const r = await withContext(width, out.scale, async (ctx) => {
    const page = await openSettledPage(ctx, url);
    return Buffer.from(
      await page.screenshot({
        fullPage: opts.fullPage !== false,
        type: out.type,
        ...(out.type === "jpeg" ? { quality: out.quality } : {}),
      })
    );
  });
  if (!r.ok) return r;
  return { ok: true, data: r.value, mimeType: out.type === "png" ? "image/png" : "image/jpeg" };
}

export type PwTilesResult =
  | { ok: true; mimeType: string; pageHeight: number; width: number; truncated: boolean; tiles: { y: number; height: number; data: Buffer }[] }
  | { ok: false; error: string; reason?: "not_installed" };

/**
 * Capture a tall page as a STACK of horizontal bands (top→bottom) via Playwright
 * `clip` — so the model sees each slice at a readable aspect ratio instead of one
 * giant image squished (and blurred) to the vision input's long-edge cap. No image
 * library needed: each band is its own screenshot. Bands are capped at `maxTiles`
 * (truncated:true when the page is taller than that).
 */
export async function captureTilesWithPlaywright(
  url: string,
  opts: { width?: number; bandHeight?: number; maxTiles?: number } = {}
): Promise<PwTilesResult> {
  const out = outputOpts();
  const width = opts.width && Number.isFinite(opts.width) ? Math.round(opts.width) : 1280;
  const bandH = opts.bandHeight && opts.bandHeight >= 200 ? Math.round(opts.bandHeight) : resolveBandHeight();
  const maxTiles = opts.maxTiles && opts.maxTiles > 0 ? Math.round(opts.maxTiles) : 8;
  const r = await withContext(width, out.scale, async (ctx) => {
    const page = await openSettledPage(ctx, url);
    // String form so tsc doesn't type-check `document` against the Node libs.
    const pageHeight = Math.ceil(
      Number(await page.evaluate("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")) || 0
    );
    const total = Math.max(1, Math.ceil(pageHeight / bandH));
    const n = Math.min(total, maxTiles);
    // `clip` is measured against the VIEWPORT, so grow the viewport to cover the
    // bands we'll capture before clipping (Chromium caps a single shot at ~16384px).
    const captureHeight = Math.min(pageHeight, n * bandH, 16000);
    await page.setViewportSize({ width, height: Math.max(captureHeight, 1) });
    await page.waitForTimeout(300); // reflow after the resize
    const tiles: { y: number; height: number; data: Buffer }[] = [];
    for (let i = 0; i < n; i++) {
      const y = i * bandH;
      let h = Math.min(bandH, pageHeight - y);
      if (y + h > captureHeight) h = captureHeight - y; // never clip past the viewport
      if (h <= 0) break;
      const shot = await page.screenshot({
        clip: { x: 0, y, width, height: h },
        type: out.type,
        ...(out.type === "jpeg" ? { quality: out.quality } : {}),
      });
      tiles.push({ y, height: h, data: Buffer.from(shot) });
    }
    return { pageHeight, width, tiles, truncated: total > maxTiles };
  });
  if (!r.ok) return r;
  return { ok: true, mimeType: out.type === "png" ? "image/png" : "image/jpeg", ...r.value };
}

// ---------------------------------------------------------------------------
// SSRF guard — this route fetches an arbitrary `url`, so block private/loopback
// targets (someone could otherwise screenshot internal services). Pure + exported
// for smoke coverage. Opt out with RENDER_ALLOW_PRIVATE=1 (e.g. local dev).
// ---------------------------------------------------------------------------

/** The eight 16-bit groups of an IPv6 literal (a trailing dotted quad allowed), else undefined. */
function v6Groups(h: string): number[] | undefined {
  if (!h.includes(":")) return undefined;
  const quad = /(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h);
  if (quad) h = `${h.slice(0, quad.index)}${((+quad[1] << 8) | +quad[2]).toString(16)}:${((+quad[3] << 8) | +quad[4]).toString(16)}`;
  const [head, tail, extra] = h.split("::");
  if (extra !== undefined) return undefined;
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  const g = [...a, ...Array(tail === undefined ? 0 : Math.max(0, 8 - a.length - b.length)).fill("0"), ...b].map((x) => parseInt(x, 16));
  return g.length === 8 && g.every((x) => x >= 0 && x <= 0xffff) ? g : undefined;
}

/** True when `hostname` resolves to a loopback / link-local / RFC-1918 private host. */
export function isPrivateHost(hostname: string): boolean {
  let h = hostname.toLowerCase().replace(/^\[|\]$/g, ""); // strip IPv6 brackets
  const g = v6Groups(h);
  if (g) {
    // IPv6 forms that carry an IPv4 are judged by that IPv4 (else ::ffff:127.0.0.1 walks past).
    const zero = (from: number, to: number) => g.slice(from, to).every((x) => x === 0);
    const v4 = (hi: number, lo: number) => [hi >> 8, hi & 255, lo >> 8, lo & 255].join(".");
    if (zero(0, 5) && (g[5] === 0 || g[5] === 0xffff)) h = v4(g[6], g[7]); // ::/96 (incl. :: and ::1), ::ffff:0:0/96
    else if (zero(0, 4) && g[4] === 0xffff && g[5] === 0) h = v4(g[6], g[7]); // ::ffff:0:a.b.c.d (translated)
    else if (g[0] === 0x64 && g[1] === 0xff9b && zero(2, 6)) h = v4(g[6], g[7]); // NAT64 64:ff9b::/96
    else if (g[0] === 0x2002) h = v4(g[1], g[2]); // 6to4 2002::/16
    else {
      return (
        (g[0] & 0xfe00) === 0xfc00 || // ULA fc00::/7
        (g[0] & 0xffc0) === 0xfe80 || // link-local fe80::/10
        (g[0] & 0xffc0) === 0xfec0 || // site-local fec0::/10
        (g[0] & 0xff00) === 0xff00 // multicast
      );
    }
  }
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (/^127\./.test(h)) return true; // loopback
  if (/^10\./.test(h)) return true; // private A
  if (/^192\.168\./.test(h)) return true; // private C
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true; // private B
  if (/^169\.254\./.test(h)) return true; // link-local / cloud metadata
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h)) return true; // CGNAT 100.64/10 (Alibaba metadata 100.100.100.200)
  if (/^0\./.test(h)) return true; // "this" network
  if (/^2(2[4-9]|[3-5]\d)\./.test(h)) return true; // multicast 224/4, reserved 240/4, broadcast
  if (h === "168.63.129.16" || h === "192.0.0.192") return true; // Azure wireserver / Oracle metadata
  return false;
}

/** Like isAllowedScreenshotUrl, plus DNS: rejects a public-looking name that resolves to a private
 *  address (localtest.me → 127.0.0.1), or that does not resolve at all. */
// ponytail: 30 s per-host cache, so one page's subresources don't each re-resolve. The fetcher
// (Chromium / undici) resolves again after this check — a DNS-rebinding TOCTOU; pin the resolved
// IP via an undici Agent `lookup` if that window ever matters.
const DNS_TTL_MS = 30_000;
const resolvedPrivate = new Map<string, { priv: boolean; at: number }>();
export async function isPublicUrl(raw: string): Promise<boolean> {
  if (!isAllowedScreenshotUrl(raw).ok) return false;
  if (process.env.RENDER_ALLOW_PRIVATE) return true;
  const host = new URL(raw).hostname.replace(/^\[|\]$/g, "");
  if (/^[\d.]+$/.test(host) || host.includes(":")) return true; // an IP literal: already checked above
  const hit = resolvedPrivate.get(host);
  if (hit && Date.now() - hit.at < DNS_TTL_MS) return !hit.priv;
  const { lookup } = await import("node:dns/promises");
  const addrs = await lookup(host, { all: true }).catch(() => []);
  const priv = addrs.length === 0 || addrs.some((a: any) => isPrivateHost(a.address));
  if (resolvedPrivate.size > 1000) resolvedPrivate.clear();
  resolvedPrivate.set(host, { priv, at: Date.now() });
  return !priv;
}

// serve (hosted, next to a private network): every URL must be public. stdio (the user's own
// machine): the same, except the host of the URL the user handed in (`trust`) — so a localhost dev
// page still ingests, while a PUBLIC page can't steer this machine into its LAN.
let ssrfGuard = false;
export function setSsrfGuard(on: boolean): void {
  ssrfGuard = on;
}

/** Throw unless `raw` is http(s) and public — or, in stdio only, on the same host as `trust`. */
export async function assertPublicUrl(raw: string, trust?: string): Promise<void> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error("URL not allowed: invalid url");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("URL not allowed: only http(s) urls are allowed");
  if (!ssrfGuard && trust && (() => { try { return new URL(trust).hostname; } catch { return ""; } })() === u.hostname) return;
  if (!(await isPublicUrl(raw))) throw new Error("URL not allowed: private, loopback or link-local address");
}

/**
 * Guard a Playwright context: WebSockets are refused, and every request is fetched here with
 * its redirect chain walked by hand (Chromium follows a redirect without routing the next hop),
 * each hop checked by assertPublicUrl, at most 5; the final answer is served under the first URL.
 * ponytail: a redirected document keeps its first URL as base (relative links resolve there).
 */
export async function guardContext(ctx: any, trust?: string): Promise<void> {
  if (ctx.routeWebSocket) await ctx.routeWebSocket("**/*", (ws: any) => ws.close()).catch(() => {});
  await ctx.route("**/*", async (route: any) => {
    let u = route.request().url();
    if (/^(data|blob|about):/.test(u)) return route.continue();
    try {
      for (let hop = 0; ; hop++) {
        await assertPublicUrl(u, trust);
        const res = await route.fetch({ url: u, maxRedirects: 0 });
        const loc = res.headers()["location"];
        if (res.status() < 300 || res.status() > 399 || !loc) return await route.fulfill({ response: res });
        if (hop >= 5) throw new Error("Too many redirects");
        u = new URL(loc, u).href;
      }
    } catch {
      await route.abort("blockedbyclient").catch(() => {});
    }
  });
}

/** fetch() with redirects followed by hand (max 5), each hop re-checked by assertPublicUrl. */
export async function fetchPublic(url: string, init: RequestInit = {}, trust?: string): Promise<Response> {
  let target = url;
  for (let hop = 0; hop <= 5; hop++) {
    await assertPublicUrl(target, trust);
    const res = await fetch(target, { ...init, redirect: "manual" });
    const loc = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!loc) return res;
    await res.body?.cancel().catch(() => {});
    target = new URL(loc, target).href;
  }
  throw new Error("Too many redirects (> 5)");
}

/** Validate a screenshot target URL: http(s) only, no private host (unless RENDER_ALLOW_PRIVATE). */
export function isAllowedScreenshotUrl(raw: string): { ok: boolean; error?: string } {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false, error: "invalid url" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { ok: false, error: "only http(s) urls are allowed" };
  if (!process.env.RENDER_ALLOW_PRIVATE && isPrivateHost(u.hostname)) {
    return { ok: false, error: "private/loopback hosts are blocked (set RENDER_ALLOW_PRIVATE=1 to allow)" };
  }
  return { ok: true };
}
