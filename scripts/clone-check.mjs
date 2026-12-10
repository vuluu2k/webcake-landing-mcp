#!/usr/bin/env node
// Clone fidelity for the landing platform (dev machine: Chrome + ../landing_page_build). For each
// fixture (test/fidelity/fixtures/*.html) or URL argument: capture it in Chrome (browser-capture.ts),
// convert (canvasToPageSource), save it like create_page does (expand → repair → validate), render it
// through the REAL landing renderer (+ settings.bhet in <head> and settings.extra_css, which the
// published page's template / runtime inject; the runtime also hides the #sticky-<id> placeholders on
// load — render_v4/sticky), open it at 1200 and 420 and score it against the source:
//   the review_clone score (clone-review.ts): coverage · position · wraps · font size + family · height;
//   VERBOSE=1 adds the issues. Screenshots → test/fidelity/out/.
//   npm run build && node scripts/clone-check.mjs [url|file …]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const OUT = path.join(ROOT, "test/fidelity/out");
fs.mkdirSync(OUT, { recursive: true });
const BUILD_DIR = path.resolve(process.env.LANDING_BUILD_DIR || path.join(ROOT, "../landing_page_build"));
console.error(`renderer: ${(await import("./source-rev.mjs")).sourceRev(BUILD_DIR, "landing_page_build")}`);
const { captureLayout } = await import(pathToFileURL(path.join(ROOT, "dist/persistence/ingest/browser-capture.js")).href);
const { collectTexts, settlePage, compareTexts } = await import(pathToFileURL(path.join(ROOT, "dist/persistence/ingest/clone-review.js")).href);
const { landingDomain: D } = await import(pathToFileURL(path.join(ROOT, "dist/domains/landing/index.js")).href);
const { chromium } = await import("playwright-core");
const ARGS = process.argv.slice(2).map((a) => (/^https?:/.test(a) ? a : path.resolve(a))); // before chdir
process.chdir(BUILD_DIR);
const { default: build } = await import(pathToFileURL(path.join(BUILD_DIR, "render/build/index.js")).href);

const targets = ARGS.length
  ? ARGS
  : fs.readdirSync(path.join(ROOT, "test/fidelity/fixtures")).filter((f) => f.endsWith(".html")).map((f) => path.join(ROOT, "test/fidelity/fixtures", f));

const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
/** Visible texts of a page (the review_clone measurement: clone-review.ts), plus a full-page screenshot. */
async function texts(url, width, column) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 }).catch(() => undefined);
  await page.evaluate(settlePage).catch(() => undefined);
  await page.waitForTimeout(300);
  const name = path.basename(url).replace(/\W+/g, "_");
  await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`), fullPage: true }).catch(() => undefined);
  const res = await page.evaluate(collectTexts, column);
  await page.close();
  return res;
}

const rows = [];
for (const t of targets) {
  const url = /^https?:/.test(t) ? t : pathToFileURL(path.resolve(t)).href;
  const target = /^https?:/.test(t) ? { url } : { html: fs.readFileSync(t, "utf8") };
  const canvas = await captureLayout(target);
  const { source, notes } = D.canvasToSource(canvas, { title: canvas.title });
  const saved = D.expand(source);
  const fixed = D.autofixLayout(saved);
  const v = D.validate(saved);
  const body = { settings: saved.settings, page: saved.page, popups: saved.popup, options: saved.options, pageId: "clone", $cartConfigs: {}, $syncVariations: [], products: [], domain: null, promotions: [], currency: "VND", multiple_currency: [], currency_activated: [], country_code: "VN" };
  const { app, app_css } = await build(body, { _uid: `cc${rows.length}` });
  const name = path.basename(t).replace(/\W+/g, "_");
  const htmlFile = path.join(OUT, `${name}.clone.html`);
  fs.writeFileSync(htmlFile, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${app_css}${saved.settings.bhet || ""}<style>${saved.settings.extra_css || ""}[id^="sticky-"]{display:none}</style></head><body style="margin:0">${app}</body></html>`);
  const row = { name, elements: canvas.element_count, extra_css: (saved.settings.extra_css || "").length, valid: v.valid, errors: v.errors.slice(0, 3), warnings: v.warnings.length, repairs: fixed.length, notes: notes.length };
  for (const [w, cw] of [[1200, 960], [420, 420]]) {
    const r = compareTexts(await texts(url, w, 0), await texts(pathToFileURL(htmlFile).href, w, w === 1200 ? 960 : 0), cw / w, process.env.VERBOSE ? 20 : 0);
    for (const [k, v] of Object.entries(r)) if (k !== "issues" || v.length) row[`${k}@${w}`] = v;
  }
  rows.push(row);
  console.log(JSON.stringify(row));
}
await browser.close();
process.exit(0);
