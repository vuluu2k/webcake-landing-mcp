/**
 * Image re-host: find external image URLs anywhere in a page source and rewrite
 * them to Webcake-hosted URLs. This module is PURE (no network) — it only
 * collects URLs and applies a {original → hosted} map. The network upload pass
 * that produces the map lives in webcake-client (`rehostSourceImages`), which
 * runs on every real create/update/append save so a clone never stores a
 * hotlinked/expiring source URL and the model never has to pre-call
 * upload_images for reference images.
 *
 * What counts as a re-hostable image URL:
 *  - an http(s) URL whose path ends in a known image extension (covers
 *    specials.src, gallery item.link, video poster img — plain-string fields), OR
 *  - any http(s) URL inside a CSS `url(...)` token (covers the styles.background
 *    shorthand `… url(<x>) …` — a background image regardless of extension).
 * Already-hosted (statics.pancake.vn) and deliberate-placeholder hosts
 * (placehold.co / placeholder.com / dummyimage) are left alone.
 *
 * INLINE BASE64 (`data:image/<type>;base64,<payload>`) counts too, and is the
 * reason a base64 image never has to reach the stored source: the bytes are
 * decoded here (no fetch) and uploaded on the same collection path as a remote
 * URL, then rewritten in-tree. Non-base64 data: URIs (`data:image/svg+xml;utf8,
 * <svg…>`) are tiny and inline by design, so they are left alone.
 */

/** Hosts we never re-host: our own CDN + deliberate placeholders. */
const SKIP_HOSTS = [
  "statics.pancake.vn",
  // The editor's resize CDN (its publish writes settings.thumbnail/favicon as
  // content.pancake.vn/<bucket>/s1200x650/…). Re-hosting it swapped a working
  // editor URL for one without the -w:/-h: info the next editor publish needs (#5).
  "content.pancake.vn",
  "placehold.co",
  "placeholder.com",
  "via.placeholder.com",
  "dummyimage.com",
];

const IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|svg|bmp|avif|ico|tiff?)(?:[?#]|$)/i;
/** Self-hosted font files (a clone's settings.fontGroups[].fonts[].url) ride the same re-host pass. */
export const FONT_EXT_RE = /\.(woff2?|ttf|otf)(?:[?#]|$)/i;

/**
 * Sniff the MIME type of a Buffer from its magic bytes.
 * Returns undefined when the signature isn't recognised.
 * Exported for smoke-test coverage.
 */
export function sniffMime(buf: Uint8Array): string | undefined {
  if (buf.length < 4) return undefined;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  // GIF: 47 49 46 38 (GIF87a / GIF89a)
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "image/gif";
  // BMP: 42 4D
  if (buf[0] === 0x42 && buf[1] === 0x4d) return "image/bmp";
  // WEBP: RIFF????WEBP  (bytes 0-3 = RIFF, bytes 8-11 = WEBP)
  if (buf.length >= 12 &&
      buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
      buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) {
    return "image/webp";
  }
  return undefined;
}

/** A font file's extension from its magic bytes, else undefined — the bytes decide, never the URL. */
export function fontExtFromBytes(b: Uint8Array): "woff2" | "woff" | "otf" | "ttf" | undefined {
  const sig = Buffer.from(b.subarray(0, 4)).toString("latin1");
  if (sig === "wOF2") return "woff2";
  if (sig === "wOFF") return "woff";
  if (sig === "OTTO") return "otf";
  if (sig === "\x00\x01\x00\x00" || sig === "true") return "ttf";
  return undefined;
}
/** All `url( … )` tokens in a CSS value (handles optional quotes; stops at `)`). */
const CSS_URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;

/**
 * Image CDNs that serve images WITHOUT a file extension in the path, so the
 * extension test alone would miss them. Google usercontent backs Google Stitch's
 * generated images (`lh3.googleusercontent.com/aida…` and `…/aida-public…`) — a
 * Stitch clone carries those bare URLs into specials.src, and without this they'd
 * be hotlinked into the saved page (and the ephemeral `aida/` ones soon 404)
 * instead of being re-hosted to the Webcake CDN like every other clone image.
 */
const EXTENSIONLESS_IMAGE_HOSTS = ["googleusercontent.com", "ggpht.com"];

function hostOf(url: string): string | undefined {
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return undefined;
  }
}

/** A CDN that serves images without an extension (Google usercontent / Stitch). */
function isExtensionlessImageHost(host: string): boolean {
  return EXTENSIONLESS_IMAGE_HOSTS.some((h) => host === h || host.endsWith("." + h));
}

/**
 * `data:image/<type>;…base64,<payload>` — the inline form we can decode and
 * upload. Anchored to the whole value so it never fires on prose that merely
 * mentions a data URI, and the payload is restricted to the base64 alphabet.
 */
const BASE64_IMAGE_URI_RE = /^data:(image\/[a-z0-9.+-]+)\s*;(?:[^,;]*;)*\s*base64\s*,\s*([A-Za-z0-9+/=\s]+)$/i;

/** Is this string an inline base64 image (the only data: form we re-host)? */
export function isInlineBase64Image(value: string): boolean {
  return typeof value === "string" && BASE64_IMAGE_URI_RE.test(value.trim());
}

/**
 * Decode an inline base64 image to its bytes + content type, or null when the
 * value is not one (a non-base64 data: URI, a plain URL, malformed payload).
 * PURE — decoding only, no network; the upload lives in webcake-client.
 */
export function parseInlineBase64Image(value: string): { contentType: string; bytes: Buffer } | null {
  if (typeof value !== "string") return null;
  const m = value.trim().match(BASE64_IMAGE_URI_RE);
  if (!m) return null;
  const bytes = Buffer.from(m[2].replace(/\s+/g, ""), "base64");
  if (bytes.byteLength === 0) return null; // empty/undecodable payload — nothing to upload
  return { contentType: m[1].toLowerCase(), bytes };
}

/** http(s), not already-hosted/placeholder/data, and image-looking (or a font file) — by extension OR a known extensionless image host. */
export function isRehostableImageUrl(url: string): boolean {
  if (typeof url !== "string") return false;
  const u = url.trim();
  if (!/^https?:\/\//i.test(u)) return false; // skips data:, relative, blob:
  const host = hostOf(u);
  if (!host || host === "localhost" || host.startsWith("127.")) return false;
  if (SKIP_HOSTS.some((h) => host === h || host.endsWith("." + h))) return false;
  let pathname = "";
  try {
    pathname = new URL(u).pathname;
  } catch {
    return false;
  }
  // Fonts may carry their type only in a `#wc.<ext>` fragment (extension-less font URLs; see ingest/fonts.ts).
  const hash = (() => { try { return new URL(u).hash; } catch { return ""; } })();
  return IMAGE_EXT_RE.test(pathname) || FONT_EXT_RE.test(pathname) || FONT_EXT_RE.test(hash) || isExtensionlessImageHost(host);
}

/** Re-hostable if http(s) and not on a skip host — used for `url(...)` inners (a background image even without an extension). */
function isRehostableBgUrl(url: string): boolean {
  const u = (url ?? "").trim();
  if (!/^https?:\/\//i.test(u)) return false;
  const host = hostOf(u);
  if (!host || host === "localhost" || host.startsWith("127.")) return false;
  if (SKIP_HOSTS.some((h) => host === h || host.endsWith("." + h))) return false;
  return true;
}

/** Extract every re-hostable image URL contained in a single string value. */
function urlsInString(s: string, out: Set<string>): void {
  // 1) The whole value is itself an image URL (specials.src, gallery link, poster)
  //    or an inline base64 image pasted into the same slot.
  if (isRehostableImageUrl(s) || isInlineBase64Image(s)) out.add(s.trim());
  // 2) `url(...)` tokens inside a CSS value (background shorthand) — any image,
  //    including a base64 one (the payload has no quote/`)` to end the token early).
  CSS_URL_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CSS_URL_RE.exec(s)) !== null) {
    const inner = m[2]?.trim();
    if (inner && (isRehostableBgUrl(inner) || isInlineBase64Image(inner))) out.add(inner);
  }
}

/** Walk every string in an arbitrary value, applying `visit` to each. */
function walkStrings(value: unknown, visit: (s: string) => void): void {
  if (typeof value === "string") {
    visit(value);
  } else if (Array.isArray(value)) {
    for (const v of value) walkStrings(v, visit);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value as Record<string, unknown>)) walkStrings(v, visit);
  }
}

/** Distinct external image URLs — and inline base64 images — anywhere in the page source (specials.src, backgrounds, gallery, posters). */
export function collectExternalImageUrls(source: unknown): string[] {
  const set = new Set<string>();
  walkStrings(source, (s) => urlsInString(s, set));
  return [...set];
}

/**
 * Deep-clone `source`, replacing every occurrence of each mapped URL — both when
 * a string value IS the URL and when it appears inside a `url(...)` token — with
 * its hosted replacement. Unmapped URLs are left untouched.
 */
export function rewriteImageUrls<T>(source: T, map: Map<string, string>): T {
  if (map.size === 0) return source;
  const rewriteOne = (s: string): string => {
    const direct = map.get(s.trim());
    if (direct && s.trim() === s) return direct;
    // Replace inside url(...) and any embedded exact occurrences.
    let out = s;
    for (const [from, to] of map) {
      if (out.includes(from)) out = out.split(from).join(to);
    }
    return out;
  };
  const recur = (v: unknown): unknown => {
    if (typeof v === "string") return rewriteOne(v);
    if (Array.isArray(v)) return v.map(recur);
    if (v && typeof v === "object") {
      const o: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) o[k] = recur(val);
      return o;
    }
    return v;
  };
  return recur(source) as T;
}

/**
 * Repair `content.pancake.vn/<bucket>/sNaNx<h>[/fwebp<q>]/…` URLs (always 404).
 * The editor's publish resizes settings.thumbnail/favicon from the `-w:…-h:…`
 * info in the file name; a URL without it (the public upload route mints those)
 * gets width NaN, and the editor stores that broken link in the source (#5).
 * Dropping the size segment leaves the original image, which the CDN serves.
 */
const NAN_RESIZE_RE = /(https:\/\/content\.pancake\.vn\/[^/"\s]+)\/sNaNx\d+(?:\/fwebp\d*)?\//g;
export function healBrokenResizeUrls<T>(source: T): T {
  const json = JSON.stringify(source);
  return json?.includes("/sNaNx") ? JSON.parse(json.replace(NAN_RESIZE_RE, "$1/")) : source;
}

/** Hard cap on uploads per save — a runaway-safety backstop, far above a real page's image count.
 *  The {original → hosted} dedup cache itself lives in ./rehost-cache.ts (Redis-or-memory),
 *  kept OUT of this module so rehost.ts stays PURE (no network/IO → no webcake-client cycle). */
export const MAX_REHOST_PER_SAVE = 120;
