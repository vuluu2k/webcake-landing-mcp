/**
 * clone_page: measure ANY page in a real browser (desktop + mobile width) and rebuild it as a landing
 * page source (persistence/ingest/browser-capture.ts → canvasToSource). The source is saved like a
 * write (expand → repair + layout autofix → validate) and parked as a draft, so the model saves it
 * with create_page({ draft_id }) instead of re-sending hundreds of nodes. ingest_html / ingest_url
 * with intent:'clone' take the same path (cloneToDraft) when a browser is available.
 */
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Domain } from "../core/domain.js";
import { text } from "../mcp/response.js";
import { captureLayout } from "../persistence/ingest/browser-capture.js";
import { reviewClone } from "../persistence/ingest/clone-review.js";
import { resolvePreviewBase } from "./media.js";
import { putDraft } from "../persistence/draft-cache.js";
import { parseHtml, fetchHtml, fetchStylesheets, applyCloneFonts, extractFontFaces, extractSubsetFontCss, toFontGroups, type FontGroup, type FontCss } from "../persistence/html-ingest.js";

type Target = { url?: string; html?: string; baseUrl?: string };

/** Self-hosted fonts in the settings.fontGroups shape + unicode-range subsets as bhet CSS: the static ingest
 *  parser (page + its stylesheets, incl. cross-origin ones) plus the @font-face rules the browser itself
 *  loaded (`browserCss` — JS-injected fonts too); their files are re-hosted on save. Best effort: a failure
 *  only skips the static half. */
async function fontsOf(target: Target, browserCss: { css: string; base?: string }[] = []) {
  let groups: FontGroup[] = [];
  let css: FontCss[] = [];
  try {
    const html = target.html ?? (await fetchHtml(target.url!)).html;
    if (html) {
      const base = target.url ?? target.baseUrl;
      const extraCss = base ? await fetchStylesheets(html, base) : undefined;
      const ast = parseHtml(html, "compact", { baseUrl: base, extraCss });
      groups = ast.font_groups ?? [];
      css = ast.font_css ?? [];
    }
  } catch { /* static half skipped */ }
  const haveGroup = new Set(groups.map((g) => g.name));
  const haveCss = new Set(css.map((f) => f.family));
  return {
    groups: [...groups, ...toFontGroups(extractFontFaces(browserCss)).filter((g) => !haveGroup.has(g.name))],
    css: [...css, ...extractSubsetFontCss(browserCss).filter((f) => !haveCss.has(f.family))],
  };
}

/** A browser-less host (no Playwright / Chrome): the caller falls back to the static AST. */
export const isNoBrowserError = (error: string) => /playwright|chrom|executable|browser/i.test(error);

/** Measure → convert → validate → cache as a draft. Throws when the page cannot be measured. */
export async function cloneToDraft(domain: Domain, target: Target, name?: string) {
  const canvas: any = await captureLayout(target);
  const { source, notes } = domain.canvasToSource!(canvas, { title: canvas.title, description: canvas.description });
  const f = await fontsOf(target, canvas.font_css);
  const fonts = applyCloneFonts(source, f.groups, f.css);
  if (fonts.length) notes.push(`self-hosted fonts ${fonts.join(", ")} → settings.fontGroups / settings.bhet (unicode-range subsets); files re-hosted on save`);
  const expanded = domain.expand(source);
  const autoFixed = domain.autofixLayout?.(expanded) ?? [];
  const result = domain.validate(expanded);
  const draft_id = await putDraft({ source: expanded, name: name ?? canvas.title ?? "Cloned page" });
  return {
    ok: true,
    draft_id,
    valid: result.valid,
    ...(result.valid ? {} : { errors: result.errors.slice(0, 20) }),
    warnings: result.warnings.length,
    auto_fixed: autoFixed.length,
    summary: {
      title: canvas.title,
      elements: canvas.element_count,
      sections: canvas.sections.map((s: any) => ({ id: s.id, height: s.height, mobile_height: s.mobile?.height, elements: s.elements.length })),
      ...(canvas.truncated ? { truncated: true, hint: canvas.hint } : {}),
    },
    clone_notes: notes,
    next: result.valid
      ? "create_page({ draft_id, dry_run:false }) saves + publishes it (images are re-hosted on save); then review_clone({ source_url, page_id }) scores how close it is and lists what to fix."
      : "patch_page({ draft_id, patches }) fixes the listed errors and creates the page.",
  };
}

export function registerCloneTools(server: McpServer, domain: Domain) {
  server.tool(
    "clone_page",
    "Clones any web page into a Webcake landing page by MEASURING it in a real browser (headless Chrome via Playwright, JavaScript executed — works for React/Vue/Next sites too). The page is loaded at 1200 px and at 420 px; every visible text, image, button, painted box, divider, svg icon and form is recorded with its box, rotation and typography and placed on the landing canvas: desktop boxes scaled onto 960, mobile boxes as measured on 420 (elements the mobile layout hides get config.hide on mobile; mobile-only ones are hidden on desktop). Links become open_link events; fixed elements are pinned; a sticky header becomes the section's native sticky (a-t). Effects, native first: gradients (also gradient text), filters/backdrop blur, rotation and AOS / animate.css / WOW entrance animations map onto native settings; an overflow:hidden box whose content spills out becomes a clipping group (custom_css overflow:hidden); the page's own :hover rules (also ancestor rules like .card:hover img, applied on the element itself) + transitions and its looping CSS animations (@keyframes) become settings.extra_css scoped to #w-<id> (the one thing no native setting covers); icon-font stylesheets go to settings.bhet; self-hosted @font-face fonts (read from the browser's own stylesheets too, so JS-injected / next/font ones count) to settings.fontGroups, and unicode-range subset fonts verbatim as a <style> in settings.bhet — every font file is downloaded and re-uploaded to the media collection on save. Forms keep every control as its native field (select with options, radio, checkbox-group, textarea, date, file), also forms without a <form> tag. Interactive parts stay interactive, natively: accordions / FAQs (<details>, Bootstrap collapse, aria-expanded panels) become a click→collapse on the question that collapses the answer on load; tab sets ([role=tabpanel], .tab-pane) become a carousel switched by its tab buttons (change_tab); modals hidden on load (.modal, <dialog>, [role=dialog], .popup…) become landing popups, and the buttons/links that open them get open_popup; #anchor links get scroll_to; sliders (Swiper, Slick, Splide, Owl, Bootstrap carousel, Glide, Flickity, Keen, Embla) become a carousel of slides (hidden slides measured too, library clones skipped); YouTube / Vimeo / <video> become the video element. Multi-colour svgs (logos, illustrations, gradients) become images of themselves; single-colour icons stay native svg masks. The source is validated like a save and cached: the result carries `draft_id` — save it with create_page({ draft_id, dry_run:false }). Robust to real sites: cookie / consent / newsletter overlays are dismissed (their accept / close clicked) and chat widgets left out before measuring, a fixed site header becomes the sticky first section, app shells that scroll inside a full-height box are unlocked, reveal-on-scroll content is scrolled into its shown state, a tall <main> (also through a lone wrapper div) is split into its sections, overlapping (angled) sections keep their stacking, content clipped by overflow:hidden is cropped (images keep a crop), measured text heights are kept (config.virtualHeight), every colour is rgba(), and desktop/mobile elements are matched by DOM path, else by their text / picture. Approximations: an ancestor :hover fires when the element itself is hovered, other iframes become html-box embeds, content a site renders differently on each load may shift. Needs Playwright on the host (playwright-core + Chrome, or CHROME_BIN). No credentials, no writes. Typography is measured where the text really is: its line boxes (a flex-centred label sits where it shows, one-line texts get room so they never re-wrap), the style most of its characters are set in (a heading whose words sit in sized spans), inline runs keep their own size (em), weight, colour and face (inline code); the renderer keeps font-size and letter-spacing as whole px, so the font round is paid back by line-height and the box width (lines break at the same words) and a fractional letter-spacing goes to custom_css in em. A muted looping autoplay <video> stays autoplaying (autoPlay / autoReplay / muteOnPlay, no controls). After saving, review_clone scores the clone against the source.",
    {
      url: z.string().optional().describe("Public http(s) URL of the page to clone."),
      html: z.string().optional().describe("Raw HTML instead of a URL (a saved page / an exported file). Pass base_url so its relative images, stylesheets and fonts load."),
      base_url: z.string().optional().describe("With html: the page's original URL — relative assets (images, CSS, fonts) resolve against it, as if the page were loaded from there."),
      name: z.string().optional().describe("Page name used when the draft is saved with create_page."),
    },
    { title: "Clone Page (browser)", readOnlyHint: true, openWorldHint: true },
    async ({ url, html, base_url, name }) => {
      if (!url === !html) return text({ ok: false, error: "pass exactly one of url or html" });
      try {
        return text(await cloneToDraft(domain, url ? { url } : { html: html!, baseUrl: base_url }, name));
      } catch (e: any) {
        const error = String(e?.message ?? e);
        return text({ ok: false, error, ...(isNoBrowserError(error) ? { hint: "No browser on this host: use ingest_url (static HTML) or ask for a screenshot." } : {}) });
      }
    }
  );

  server.tool(
    "review_clone",
    "Scores how close a clone is to its source page and lists what differs, so it can be fixed with patch_page. Both pages are opened in headless Chrome at 1200 px (the clone's 960 canvas column against the source scaled ×0.8) and at 420 px; every visible text is located (glyph box, rendered line count, computed font size + family) and matched by content. Per breakpoint: `score` 0–100 (text coverage 30 %, position 30 %, line wrapping 15 %, font size 10 %, font family 5 %, page height 10 %), `texts` found/total, `position_ok` / `wrap_ok` / `size_ok` / `family_ok` (% of matched texts), `median_offset_px`, `height_ratio`, and `issues` — the worst mismatches in words (missing text, wrong font family, a line that wraps differently, a moved text with its offset, a wrong font size, page height). Fix the issues (a wrap → widen the text box or check its font; a family → the font did not load: fontGroups / bhet; moved → the box top/left) and review again. `page_id` reviews its /preview/<id> (live ~10 minutes after create_page / publish_page — publish_page again if it has expired); `clone_url` any public url (a published domain). Text only — compare the look with render_preview. Needs Playwright on the host, like clone_page. No credentials, no writes.",
    {
      source_url: z.string().describe("Public http(s) URL of the ORIGINAL page that was cloned."),
      page_id: z.string().optional().describe("The clone's page id — its /preview/<id> is reviewed. Provide page_id OR clone_url."),
      clone_url: z.string().optional().describe("Public URL of the clone (published domain or preview link). Wins over page_id."),
    },
    { title: "Review Clone Fidelity", readOnlyHint: true, openWorldHint: true },
    async ({ source_url, page_id, clone_url }, extra) => {
      const target = clone_url?.trim() || (page_id ? `${resolvePreviewBase(extra?.requestInfo?.headers)}/preview/${encodeURIComponent(page_id)}` : "");
      if (!target) return text({ ok: false, error: "pass page_id or clone_url" });
      try {
        return text({ ok: true, clone_url: target, ...(await reviewClone(source_url, target)) });
      } catch (e: any) {
        const error = String(e?.message ?? e);
        return text({ ok: false, error, ...(isNoBrowserError(error) ? { hint: "No browser on this host: compare render_preview screenshots of both pages instead." } : {}) });
      }
    }
  );
}
