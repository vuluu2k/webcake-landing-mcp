/**
 * Clone review: how close is a clone to its source? Both pages are opened in Chrome at 1200 px
 * (desktop — the clone's 960 canvas column against the source scaled ×0.8) and 420 px (mobile, 1:1),
 * every visible text line is located (glyph box via Range, rendered line count, computed font), and
 * texts are matched by content (a repeated text pairs with its nearest occurrence). The result scores
 * coverage, position, line wrapping, font size and family, and page height, and lists the worst
 * mismatches so they can be fixed with patch_page. Used by the review_clone tool and
 * scripts/clone-check.mjs (which renders a clone locally through the landing renderer).
 */
import { withContext, assertPublicUrl, guardContext } from "../screenshot-playwright.js";

// collectTexts / settlePage run in the browser; the project has no DOM lib, so their globals are loosely typed.
declare const document: any, window: any, getComputedStyle: any, NodeFilter: any, scrollY: number;

export type TextSample = { t: string; top: number; left: number; w: number; lines: number; fs: number; fam: string; weight: string };
export type Measured = { out: TextSample[]; height: number };

/** In-page (serialized into the browser): visible text runs with their boxes. `column` = the clone's canvas width (desktop), 0 = none. */
export function collectTexts(column: number): Measured {
  const out: any[] = [];
  const colLeft = column ? Math.max(0, (document.documentElement.clientWidth - column) / 2) : 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n: any; (n = walker.nextNode()); ) {
    const t = n.textContent.trim().replace(/\s+/g, " ");
    if (t.length < 3) continue;
    const el = n.parentElement;
    if (!el || el.closest("script,style,noscript,template")) continue;
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden") continue;
    if ((el as any).checkVisibility && !(el as any).checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    let clip = false; // clipped away by an overflow:hidden ancestor (a collapsed menu)
    for (let a: any = el; a && a !== document.body; a = a.parentElement) {
      if (getComputedStyle(a).overflow === "visible") continue;
      const q = a.getBoundingClientRect();
      if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1 || r.right <= q.left + 1 || r.left >= q.right - 1) { clip = true; break; }
    }
    if (clip) continue;
    // the size as SHOWN: text inside a CSS-scaled box (a mockup at scale(.7)) renders smaller than computed
    const tm = /matrix\(([^)]+)\)/.exec(s.transform);
    const k0 = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
    const shown = k0 > 0 && Math.abs(k0 - 1) >= 0.02 && !(tm && Math.abs(parseFloat(tm[1].split(",")[1])) > 0.01) ? k0 : 1;
    const lineTops = new Set(Array.from<any>(range.getClientRects()).filter((q: any) => q.width > 0.5).map((q: any) => Math.round(q.top / 4)));
    out.push({
      t: t.slice(0, 60), top: r.top + scrollY, left: r.left - colLeft, w: r.width, lines: Math.max(1, lineTops.size),
      fs: Math.round(parseFloat(s.fontSize) * shown * 10) / 10, fam: s.fontFamily.split(",")[0].replace(/["']/g, "").trim().toLowerCase(), weight: s.fontWeight,
    });
  }
  return { out, height: document.documentElement.scrollHeight };
}

/** In-page: unlock an app shell that scrolls inside a full-height box, then scroll through like a visitor (lazy / reveal-on-scroll content). */
export async function settlePage(): Promise<void> {
  const vh = window.innerHeight;
  if (document.documentElement.scrollHeight <= vh * 1.5) {
    const sc = Array.from<any>(document.querySelectorAll("body *")).find((e: any) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 200 && e.clientHeight > vh * 0.6);
    for (let n = sc; n; n = n.parentElement) for (const [k, v] of [["height", "auto"], ["max-height", "none"], ["overflow", "visible"], ["overflow-y", "visible"]]) n.style.setProperty(k, v, "important");
  }
  document.documentElement.style.setProperty("scroll-behavior", "auto", "important");
  const h = document.documentElement.scrollHeight;
  for (let y = 0; y < h; y += Math.max(400, Math.ceil(h / 80))) {
    window.scrollTo({ top: y, behavior: "instant" as any });
    await new Promise((res) => setTimeout(res, 150));
  }
  window.scrollTo({ top: 0, behavior: "instant" as any });
}

const POS_OK = 8; // canvas px a text may move and still count as in place
const FS_OK = 0.03;

export type Breakpoint = {
  score: number;
  texts: string; // found / source texts
  position_ok: number; // % of matched texts within POS_OK px
  wrap_ok: number; // % with the same line count
  size_ok: number; // % with font size within 3 % (or the whole-px round)
  family_ok: number; // % in the same font family
  median_offset_px: number | null;
  height_ratio: number; // clone page height / source page height (scaled)
  issues: string[];
};

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 100);
const short = (t: string) => `"${t.length > 40 ? t.slice(0, 40) + "…" : t}"`;

/** Source vs clone texts at one breakpoint; `k` scales source px to clone canvas px (960/1200 desktop, 1 mobile). */
export function compareTexts(src: Measured, cl: Measured, k: number, maxIssues = 12): Breakpoint {
  const pool = new Map<string, number[]>();
  cl.out.forEach((c, i) => pool.set(c.t, [...(pool.get(c.t) ?? []), i]));
  const missing: string[] = [];
  const moved: { d: number; msg: string }[] = [];
  const wraps: string[] = [];
  const sizes: string[] = [];
  const fams: string[] = [];
  const offsets: number[] = [];
  let found = 0, posOk = 0, wrapOk = 0, sizeOk = 0, famOk = 0;
  for (const s of src.out) {
    const cands = pool.get(s.t);
    if (!cands?.length) { missing.push(s.t); continue; }
    // a repeated text ("Xem thêm") pairs with its nearest unused occurrence
    let bi = 0;
    for (let j = 1; j < cands.length; j++) if (Math.abs(cl.out[cands[j]].top - s.top * k) < Math.abs(cl.out[cands[bi]].top - s.top * k)) bi = j;
    const c = cl.out[cands.splice(bi, 1)[0]];
    found++;
    const dx = c.left - s.left * k, dy = c.top - s.top * k;
    const d = Math.hypot(dx, dy);
    offsets.push(d);
    if (d <= POS_OK) posOk++;
    else moved.push({ d, msg: `moved ${short(s.t)}: ${dy > 0 ? "+" : ""}${Math.round(dy)} px vertical, ${dx > 0 ? "+" : ""}${Math.round(dx)} px horizontal` });
    if (c.lines === s.lines) wrapOk++;
    else wraps.push(`wraps ${short(s.t)}: ${s.lines} line(s) in the source, ${c.lines} in the clone — ${c.lines > s.lines ? "box too narrow or font larger/wider" : "box too wide or font smaller/narrower"}`);
    if (Math.abs(c.fs - s.fs * k) <= Math.max(0.5, FS_OK * s.fs * k)) sizeOk++; // the renderer keeps whole px: ±0.5 is exact
    else sizes.push(`font size ${short(s.t)}: ${Math.round(s.fs * k * 10) / 10} px expected, ${c.fs} px in the clone`);
    if (c.fam === s.fam) famOk++;
    else fams.push(`font family ${short(s.t)}: "${s.fam}" in the source, "${c.fam}" in the clone`);
  }
  offsets.sort((a, b) => a - b);
  const heightRatio = Math.round((cl.height / Math.max(1, src.height * k)) * 100) / 100;
  const cover = found / Math.max(1, src.out.length);
  const q = (n: number) => n / Math.max(1, found);
  const heightOk = Math.max(0, 1 - Math.abs(1 - heightRatio) * 2);
  const score = Math.round(100 * (0.3 * cover + 0.3 * q(posOk) + 0.15 * q(wrapOk) + 0.1 * q(sizeOk) + 0.05 * q(famOk) + 0.1 * heightOk));
  const issues = [
    ...missing.slice(0, 6).map((t) => `missing ${short(t)} (not visible in the clone)`),
    ...fams.slice(0, 3),
    ...wraps.slice(0, 5),
    ...moved.sort((a, b) => b.d - a.d).slice(0, 5).map((m) => m.msg),
    ...sizes.slice(0, 3),
    ...(Math.abs(1 - heightRatio) > 0.05 ? [`page height ${Math.round(heightRatio * 100)} % of the source`] : []),
  ].slice(0, maxIssues);
  return {
    score,
    texts: `${found}/${src.out.length}`,
    position_ok: pct(posOk, found),
    wrap_ok: pct(wrapOk, found),
    size_ok: pct(sizeOk, found),
    family_ok: pct(famOk, found),
    median_offset_px: offsets.length ? Math.round(offsets[Math.floor(offsets.length / 2)]) : null,
    height_ratio: heightRatio,
    issues,
  };
}

const DESKTOP = 1200;
const MOBILE = 420;
const CANVAS = 960;

async function measure(url: string, width: number, column: number): Promise<Measured> {
  const r = await withContext(width, 1, async (ctx: any) => {
    await guardContext(ctx, url);
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 }).catch(() => undefined);
      await page.evaluate(settlePage).catch(() => undefined);
      await page.waitForTimeout(300);
      return await page.evaluate(collectTexts, column);
    } finally {
      await page.close().catch(() => undefined);
    }
  });
  if (!r.ok) throw new Error(r.error);
  return r.value as Measured;
}

/** Score a clone (its /preview or published url) against the source url at desktop and mobile. */
export async function reviewClone(sourceUrl: string, cloneUrl: string) {
  await assertPublicUrl(sourceUrl, sourceUrl);
  await assertPublicUrl(cloneUrl, cloneUrl);
  const [sd, cd, sm, cm] = await Promise.all([
    measure(sourceUrl, DESKTOP, 0), measure(cloneUrl, DESKTOP, CANVAS), measure(sourceUrl, MOBILE, 0), measure(cloneUrl, MOBILE, 0),
  ]);
  if (!cd.out.length) throw new Error(`no visible text on the clone (${cloneUrl}) — an expired / unpublished preview? publish_page, then review again`);
  const desktop = compareTexts(sd, cd, CANVAS / DESKTOP);
  const mobile = compareTexts(sm, cm, 1);
  return { score: Math.round((desktop.score + mobile.score) / 2), desktop, mobile };
}
