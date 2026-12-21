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

/** Measure → convert → validate → cache as a draft. Throws when the page cannot be measured.
 *  `shots`: one picture per source section (MCP content blocks), shown after the JSON by clone_page. */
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
  const shots: any[] = canvas.shots ?? [];
  return {
    shots,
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
    ...(shots.length ? { screenshots: `${shots.filter((c) => c.type === "image").length} pictures of the source follow (an overview, then each section labelled with the summary's SECTIONn): read colours, pictures, spacing and what the measure missed from them, and compare the built page (render_preview) with them.` } : {}),
    next: result.valid
      ? "create_page({ draft_id, dry_run:false }) saves + publishes it (images are re-hosted on save); then review_clone({ source_url, page_id }) scores how close it is and lists what to fix."
      : "patch_page({ draft_id, patches }) fixes the listed errors and creates the page.",
  };
}

export function registerCloneTools(server: McpServer, domain: Domain) {
  server.tool(
    "clone_page",
    "Clones a web page by MEASURING it in headless Chrome (JS runs) at 1200 px and 420 px: every visible element lands on the canvas (desktop scaled onto 960, mobile as measured; hidden on mobile → config.hide). Mapped natively: links → open_link, sticky header, gradients/filters/rotation/animations, accordions (click→collapse), tabs (carousel + change_tab), hidden modals (popups + open_popup), #anchors (scroll_to), sliders (carousel), forms (native fields); :hover/@keyframes → settings.extra_css, icon fonts → bhet, @font-face → fontGroups. Approximations are listed in clone_notes. Returns a validated draft_id → create_page({ draft_id, dry_run:false }); then review_clone. Needs Playwright on the host; no credentials, no writes.",
    {
      url: z.string().optional().describe("Public http(s) URL to clone."),
      html: z.string().optional().describe("Raw HTML instead of a URL; pass base_url so relative assets load."),
      base_url: z.string().optional().describe("With html: the page's original URL, for relative assets."),
      name: z.string().optional().describe("Page name used when the draft is saved with create_page."),
    },
    { title: "Clone Page (browser)", readOnlyHint: true, openWorldHint: true },
    async ({ url, html, base_url, name }) => {
      if (!url === !html) return text({ ok: false, error: "pass exactly one of url or html" });
      try {
        const { shots, ...result } = await cloneToDraft(domain, url ? { url } : { html: html!, baseUrl: base_url }, name);
        const out = text(result);
        return shots.length ? { content: [...out.content, ...shots] } : out;
      } catch (e: any) {
        const error = String(e?.message ?? e);
        return text({ ok: false, error, ...(isNoBrowserError(error) ? { hint: "No browser on this host: use ingest_url (static HTML) or ask for a screenshot." } : {}) });
      }
    }
  );

  server.tool(
    "review_clone",
    "Scores a clone against its source (headless Chrome, 1200 px and 420 px, texts matched by content) and lists what to fix with patch_page. Per breakpoint: `score` 0–100, position_ok / wrap_ok / size_ok / family_ok, median_offset_px, height_ratio and worded `issues` (wrap → widen the box or check its font; family → font not loaded: fontGroups/bhet; moved → box top/left); fix, then review again. page_id reviews /preview/<id> (republish if expired); clone_url any public URL. Text only; render_preview shows the look. Needs Playwright; no credentials, no writes.",
    {
      source_url: z.string().describe("Public URL of the ORIGINAL page."),
      page_id: z.string().optional().describe("The clone's page id. page_id OR clone_url."),
      clone_url: z.string().optional().describe("Public URL of the clone. Wins over page_id."),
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
