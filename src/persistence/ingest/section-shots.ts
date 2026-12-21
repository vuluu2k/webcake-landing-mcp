// Source page as one picture per section, like Cake AI's read_webpage (builderx_api
// editor_ai/web_page.ex desktop_regions): the model reads colours, pictures and spacing the DOM
// measure misses, and checks the clone against the same picture. Same file in webcake_cms_mcp
// (src/builder/section-shots.ts).

/** A band of the source page in CSS px at the capture width (document coordinates). */
export type Band = { y: number; h: number; label: string };

const span = (g: Band[]) => g[g.length - 1].y + g[g.length - 1].h - g[0].y;

/** Bands → the areas to shoot: a band inside the previous one goes, an overlap is trimmed; bands
 *  shorter than `minH` (notice bar, header) join the next; an area taller than `maxH` splits evenly;
 *  more than `max` areas → the adjacent pair spanning least merges (the sections near the footer
 *  need a picture too, so nothing is dropped). */
export function shotRegions(bands: Band[], { minH = 200, maxH = 1600, max = 12 } = {}): Band[] {
  const kept: Band[] = [];
  for (const b of bands.filter((b) => b.h > 0).sort((a, b) => a.y - b.y || b.h - a.h)) {
    const end = kept.length ? kept[kept.length - 1].y + kept[kept.length - 1].h : 0;
    if (b.y + b.h <= end) continue;
    kept.push(b.y < end ? { ...b, y: end, h: b.y + b.h - end } : b);
  }
  const groups: Band[][] = [];
  let pending: Band[] = [];
  for (const b of kept) {
    pending.push(b);
    if (span(pending) >= minH) groups.push(pending), (pending = []);
  }
  if (pending.length) groups.length ? groups[groups.length - 1].push(...pending) : groups.push(pending);
  const areas = groups.flatMap((g) => {
    const y = g[0].y, h = span(g), parts = Math.max(1, Math.ceil(h / maxH));
    const label = g.map((b) => b.label).join(" + ");
    return Array.from({ length: parts }, (_, i) => ({
      y: Math.round(y + (h * i) / parts),
      h: Math.round((h * (i + 1)) / parts) - Math.round((h * i) / parts),
      label: parts > 1 ? `${label} (part ${i + 1}/${parts})` : label,
    }));
  });
  while (areas.length > max) {
    let at = 0;
    for (let i = 1; i < areas.length - 1; i++) if (areas[i + 1].y + areas[i + 1].h - areas[i].y < areas[at + 1].y + areas[at + 1].h - areas[at].y) at = i;
    const [a, b] = areas.slice(at, at + 2);
    areas.splice(at, 2, { y: a.y, h: b.y + b.h - a.y, label: a.label === b.label ? a.label : `${a.label} + ${b.label}` });
  }
  return areas;
}

/** Init script, before the page's own: to shoot past the viewport Chrome shrinks it and grows it back, so the page's
 *  resize / media-query handlers would rebuild sliders and replay reveal effects mid-shot. They are held while
 *  window.__aiHold is set (PREPARE). As landing_page_build service/ai-screenshot.js holdPageEvents. */
export const HOLD_EVENTS = `(() => {
  const hold = (e) => { if (window.__aiHold) e.stopImmediatePropagation(); };
  window.addEventListener("resize", hold, true);
  const wrapped = new WeakMap();
  const wrap = (fn) => {
    if (typeof fn !== "function") return fn;
    if (!wrapped.has(fn)) wrapped.set(fn, function (e) { if (!window.__aiHold) return fn.call(this, e); });
    return wrapped.get(fn);
  };
  // the page's own resize handlers are wrapped too: a document written with document.open() (setContent) has lost the
  // capturing listener above, and the wrap stays with the window
  for (const name of ["addEventListener", "removeEventListener"]) {
    const original = window[name];
    window[name] = function (type, fn, ...rest) { return original.call(this, type, type === "resize" ? wrap(fn) : fn, ...rest); };
  }
  const proto = window.MediaQueryList && window.MediaQueryList.prototype;
  if (!proto) return;
  for (const name of ["addEventListener", "removeEventListener"]) {
    const original = proto[name];
    proto[name] = function (type, fn, ...rest) { return original.call(this, type, wrap(fn), ...rest); };
  }
  for (const name of ["addListener", "removeListener"]) {
    const original = proto[name];
    proto[name] = function (fn) { return original.call(this, wrap(fn)); };
  }
})()`;

/** In the page: wait until the layout holds still — boxes, visibility, opacity — for 600 ms (at least 1 s, at most 4 s).
 *  The clone's probes resize the viewport and come back, and sliders (Swiper, Slick…) rebuild on their own timers. */
const SETTLE = `(async () => {
  const shape = () => {
    const els = document.querySelectorAll("body *");
    let sum = els.length;
    for (let i = 0; i < Math.min(els.length, 4000); i++) {
      const r = els[i].getBoundingClientRect(), st = getComputedStyle(els[i]);
      sum += Math.round(r.x) + Math.round(r.y) * 3 + Math.round(r.width) * 5 + Math.round(r.height) * 7 + (st.visibility === "hidden" ? i * 11 : 0) + Math.round(parseFloat(st.opacity) * 10) * 13;
    }
    return sum;
  };
  const start = Date.now();
  let last = null, since = start;
  while (Date.now() - start < 4000) {
    await new Promise((r) => setTimeout(r, 200));
    const now = shape();
    if (now !== last) (last = now), (since = Date.now());
    else if (Date.now() - since >= 600 && Date.now() - start >= 1000) return;
  }
})()`;

/** In the page, after the DOM measure and right before the shots (ai-screenshot.js openForAi's last steps): reveal-on-
 *  scroll content shown and animations at their end frame, fixed layers hidden (in a picture past the viewport they
 *  drift into the middle of the page) except the top bar, page events held. → image counts for the warnings. */
const PREPARE = `(() => {
  const css = document.createElement("style");
  css.textContent = "*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; } [data-aos], .aos-init, .wow, .elementor-invisible, [data-sal], [data-sr-id], .animate__animated, [data-w-id][style*=opacity] { opacity: 1 !important; visibility: visible !important; } [data-aos], [data-sal] { transform: none !important; }";
  document.head.appendChild(css);
  const vw = window.innerWidth, pageText = document.body.innerText.length;
  // ponytail: ai-screenshot.js hideOverlays also keeps edge rails and reports the page's own floating bars; add them if shots need them
  for (const el of document.querySelectorAll("body *")) {
    const dialog = el.matches("dialog[open], [aria-modal=true]");
    if (!dialog && getComputedStyle(el).position !== "fixed") continue;
    const r = el.getBoundingClientRect();
    if (!dialog && ((r.top < 100 && r.height < 160 && r.width >= vw * 0.9) || (pageText > 200 && (el.innerText || "").length > pageText * 0.5))) continue;
    el.style.setProperty("display", "none", "important");
  }
  for (const el of [document.documentElement, document.body]) if (getComputedStyle(el).overflow === "hidden") el.style.setProperty("overflow", "visible", "important");
  window.__aiHold = true;
  if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach((t) => { if (t.animation) t.animation.progress(1); t.kill(); });
  for (const a of document.getAnimations()) {
    if (a.timeline !== document.timeline) { a.cancel(); if (a.effect && a.effect.target) a.effect.target.style.setProperty("animation", "none", "important"); }
    else if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish();
  }
  window.scrollTo(0, 0);
  const images = [...document.images].filter((i) => i.getClientRects().length);
  return { pending: images.filter((i) => !i.complete).length, failed: images.filter((i) => i.complete && !i.naturalWidth && (i.currentSrc || i.src)).length, height: document.documentElement.scrollHeight };
})()`;

/** Shoot the loaded page (Chromium, via CDP so Chrome itself scales the picture — no image library) → MCP content: a
 *  small overview of the whole page (Cake AI's: order of the sections, colour changes), then each area at `outW` wide,
 *  each picture after its label line; a warning line when pictures were still loading. Best effort: [] when the
 *  browser can't. `width` = the viewport width the bands were measured at; the page should have run HOLD_EVENTS. */
export async function sectionShots(page: any, areas: Band[], width: number, outW = 1024): Promise<any[]> {
  if (!areas.length) return [];
  try {
    await page.evaluate(SETTLE);
    const seen = await page.evaluate(PREPARE);
    await page.waitForTimeout(200);
    const cdp = await page.context().newCDPSession(page);
    const shot = async (y: number, h: number, scale: number) =>
      (await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 70, captureBeyondViewport: true, clip: { x: 0, y, width, height: h, scale } })).data;
    const total = areas.length + (areas.length > 1 ? 1 : 0);
    const out: any[] = [];
    if (areas.length > 1) {
      const scale = Math.min(1, 512 / width), h = Math.min(seen.height, Math.round(4096 / scale));
      out.push({ type: "text", text: `Picture 1/${total}: overview of the whole source page, scaled down${h < seen.height ? " (top part only)" : ""} — only for the overall layout, the order of the sections and the colour changes between them; read the details from the section pictures after it.` },
        { type: "image", data: await shot(0, h, scale), mimeType: "image/jpeg" });
    }
    for (const a of areas) {
      out.push({ type: "text", text: `Picture ${out.length / 2 + 1}/${total}: source ${a.label} (y ${a.y}–${a.y + a.h}px at ${width}px wide)` },
        { type: "image", data: await shot(a.y, a.h, Math.min(1, outW / width)), mimeType: "image/jpeg" });
    }
    await cdp.detach().catch(() => undefined);
    await page.evaluate("window.__aiHold = false").catch(() => undefined);
    const warn = [seen.pending && `${seen.pending} picture(s) of the page were still loading`, seen.failed && `${seen.failed} failed to load`].filter(Boolean);
    return warn.length ? [...out, { type: "text", text: `Capture warning: ${warn.join(", ")} — a blank spot in a picture may be one of them, not empty design.` }] : out;
  } catch {
    return [];
  }
}
