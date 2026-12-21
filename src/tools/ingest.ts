/**
 * Ingest tools: turn an existing page (HTML string or URL) into a compact or
 * full reference AST the model uses as a LAYOUT REFERENCE when generating a
 * Webcake page. The caller maps the AST's sections (hero/features/form/cta/footer…)
 * to Webcake elements and generates fresh content for the user's brand —
 * intent='clone' keeps the original text/assets closer when explicitly asked.
 *
 * detail:'compact' (default) — backward-compatible ~2-5 KB AST.
 * detail:'full'   — richer AST: CSS palette, background_images, gradients,
 *                   per-section blocks (cards/tiles/steps), lists, extended
 *                   paragraphs, images as { src, alt } objects. Use for
 *                   clone-faithful rebuilds. Image URLs found in the result
 *                   (images, background_images, og_image) are the user's
 *                   assets: re-host them via the upload_images tool and reuse
 *                   them for BOTH intents — adapt rewrites text, not imagery.
 *
 * ABSOLUTE-CANVAS shortcut: when the page is a builder export laid out on a
 * fixed canvas (LadiPage-family / Webcake-published HTML), the same fixed
 * canvas Webcake uses, the domain's `canvasToSource` converts the parsed
 * geometry straight into a ready-to-save `source` (folded into the response as
 * `source` + `clone_notes`) — a deterministic 1:1 clone, no hand-rebuild. The
 * heavy per-element `canvas` is then summarized to `canvas_summary`.
 *
 * Image references need no tool: when the user attaches a screenshot, Claude
 * analyzes it natively (multimodal). The server's INSTRUCTIONS string already
 * tells the model how to translate an image into the same role taxonomy.
 */
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Domain } from "../core/domain.js";
import type { IngestedAst, IngestedCanvas } from "../persistence/html-ingest.js";
import { text } from "../mcp/response.js";
import { parseHtml, fetchHtml, fetchStylesheets, applyCloneFonts } from "../persistence/html-ingest.js";
import { cloneToDraft, isNoBrowserError } from "./clone.js";

/**
 * intent:'clone' on a page that is NOT an absolute-canvas export: the static AST would leave the model
 * to rebuild the page by hand (the lossy step), so measure it in a real browser instead — the same
 * deterministic draft clone_page makes. No browser on the host (or the measurement fails) → undefined,
 * and the caller returns the AST with a warning saying why.
 */
async function browserClone(domain: Domain, target: { url?: string; html?: string; baseUrl?: string }, title?: string) {
  try {
    // ingest answers in text: the section pictures are clone_page's
    const { shots, screenshots, ...draft } = await cloneToDraft(domain, target, title);
    return { mode: "browser_clone", ...draft };
  } catch (e: any) {
    const error = String(e?.message ?? e);
    return { fallback: isNoBrowserError(error) ? "no browser on this host (Playwright/Chrome) — returned the reference AST; rebuild by hand from it" : `browser measurement failed (${error.slice(0, 160)}) — returned the reference AST` };
  }
}

/** The AST result, with the reason the browser clone was not used folded into its warnings. */
function withFallback(ast: Record<string, unknown>, why?: string) {
  if (!why) return ast;
  return { ...ast, warnings: [...((ast.warnings as string[] | undefined) ?? []), why] };
}

const sectionsParam = z
  .array(z.string())
  .optional()
  .describe(
    "Canvas exports only: return just these section ids (canvas_summary.sections[].id; 'SECTION_POPUP' = popups)."
  );

const detailParam = z
  .enum(["compact", "full"])
  .optional()
  .describe(
    "'compact' (default, ~2–5 KB) or 'full': adds CSS-variable palette, background_images, gradients, per-section blocks, lists, images {src,alt}, widgets {hint,html,css?} (HTML+CSS of composite visuals, e.g. device mockups)."
  );

/** Folded into the response when a clone `source` is produced from an absolute-canvas export. */
const CLONE_NOTICE =
  "ABSOLUTE-CANVAS DETECTED → a deterministic clone `source` is included. It is a faithful 1:1 rebuild of the original page (exact boxes/styles/images/behaviors on the matching 420/960 canvas), NOT a layout reference — do NOT hand-rebuild from canvas_summary. SAVE IT DIRECTLY: call create_page with this `source` (dry_run:true first to validate + preview; then dry_run:false). External images in it are AUTO-HOSTED to the Webcake CDN on save — do NOT pre-run upload_images for them. Review `clone_notes` for the few lossy approximations (fixed/floating elements, svg-less shapes, skipped social-proof toasts) and patch_page them after the page exists. If a `sections` filter was used, this `source` holds only those sections — pass source.page[0] to add_section instead.";

/** Slim the heavy per-element canvas to a navigable summary (the `source` supersedes it). */
function summarizeCanvas(canvas: IngestedCanvas) {
  return {
    builder: canvas.builder,
    width: canvas.width,
    ...(canvas.mobile_only ? { mobile_only: true } : {}),
    element_count: canvas.element_count,
    ...(canvas.truncated ? { truncated: true, hint: canvas.hint } : {}),
    sections: canvas.sections.map((s) => ({ id: s.id, height: s.height, elements: s.elements.length })),
    popups: canvas.popups?.length ?? 0,
  };
}

/**
 * When the parse produced an absolute-canvas `canvas` and the domain can convert
 * it, fold a ready-to-save `source` (+ clone_notes + notice) into the response and
 * replace the heavy per-element canvas with a summary. Otherwise return as-is.
 */
function withCloneSource(domain: Domain, parsed: IngestedAst): Record<string, unknown> {
  if (!parsed.canvas || !domain.canvasToSource) return parsed as unknown as Record<string, unknown>;
  const { source, notes } = domain.canvasToSource(parsed.canvas, { title: parsed.title });
  const fonts = applyCloneFonts(source, parsed.font_groups ?? [], parsed.font_css ?? []);
  if (fonts.length) notes.push(`custom fonts ${fonts.join(", ")} → settings.fontGroups / settings.bhet (unicode-range subsets); their files are uploaded to the media collection on save`);
  const { canvas, ...rest } = parsed;
  return {
    ...rest,
    canvas_summary: summarizeCanvas(canvas),
    source,
    clone_notes: notes,
    clone_notice: CLONE_NOTICE,
  };
}

export function registerIngestTools(server: McpServer, domain: Domain) {
  server.tool(
    "ingest_html",
    "Parses HTML into a reference AST for rebuilding in Webcake: title, description, og_image, language; sections classified by role (hero, features, form, cta, faq, footer…) with headings, paragraphs, images, CTAs, links, form fields, size_hint (desktop px height); colors, fonts, palette, background_images; Tailwind-CDN pages add design_tokens; font_groups (settings.fontGroups shape), typography and per-section text_styles (computed size, weight, family, line height, letter spacing). Absolute-canvas builder exports (LadiPage family, Webcake HTML) convert deterministically into a full page `source` + clone_notes + canvas_summary. Garbled Vietnamese (UTF-8 as Latin-1) is repaired. No credentials, no writes.",
    {
      html: z.string().describe("Raw HTML of a page or a section."),
      intent: z
        .enum(["adapt", "clone"])
        .optional()
        .describe("'adapt' (default): reference layout/imagery, text rewritten for the user's brand. 'clone': faithful copy — with Playwright on the host the page is MEASURED like clone_page → draft_id for create_page; else AST + warning. Canvas exports return a clone `source` either way."),
      detail: detailParam,
      sections: sectionsParam,
      base_url: z
        .string()
        .optional()
        .describe("Original URL of the HTML: resolves relative font/image URLs and fetches its stylesheets."),
    },
    { title: "Ingest HTML Reference", readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    async ({ html, intent, detail, sections, base_url }) => {
      const baseUrl = base_url && /^https?:\/\//i.test(base_url) ? base_url : undefined;
      const extraCss = baseUrl ? await fetchStylesheets(html, baseUrl) : undefined;
      const parsed = parseHtml(html, detail ?? "compact", { sections, baseUrl, extraCss });
      if (intent === "clone" && !parsed.canvas) {
        const bc = await browserClone(domain, { html, baseUrl }, parsed.title);
        if ("draft_id" in bc) return text({ intent, ...bc });
        return text({ intent, ...withFallback(parsed as unknown as Record<string, unknown>, bc.fallback) });
      }
      return text({ intent: intent ?? "adapt", ...withCloneSource(domain, parsed) });
    }
  );

  server.tool(
    "ingest_url",
    "Fetches a public webpage (GET, 10 s, 2 MB cap, public hosts only) with its stylesheets and returns the same reference AST as ingest_html; absolute-canvas builder exports also yield a full page `source`. JavaScript is not executed: client-rendered sites (React/Vue/Next) may return little (warning: empty body) — use clone_page or intent:'clone'. No credentials, no writes.",
    {
      url: z.string().describe("Public http(s) URL to fetch."),
      intent: z
        .enum(["adapt", "clone"])
        .optional()
        .describe("As ingest_html; 'clone' runs JS, so client-rendered sites work."),
      detail: detailParam,
      sections: sectionsParam,
    },
    { title: "Ingest URL Reference", readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    async ({ url, intent, detail, sections }) => {
      const fetched = await fetchHtml(url);
      if (!fetched.ok) {
        return text({
          ok: false,
          url,
          status: fetched.status,
          error: fetched.error,
          hint: "If the page is client-rendered, ask the user for a screenshot — Claude can analyze it natively.",
        });
      }
      const extraCss = await fetchStylesheets(fetched.html!, url);
      const parsed = parseHtml(fetched.html!, detail ?? "compact", { sections, baseUrl: url, extraCss });
      if (intent === "clone" && !parsed.canvas) {
        const bc = await browserClone(domain, { url }, parsed.title);
        if ("draft_id" in bc) return text({ url, status: fetched.status, intent, ...bc });
        return text({ ok: true, url, status: fetched.status, intent, ...withFallback(parsed as unknown as Record<string, unknown>, bc.fallback) });
      }
      return text({
        ok: true,
        url,
        status: fetched.status,
        intent: intent ?? "adapt",
        ...withCloneSource(domain, parsed),
      });
    }
  );
}
