/**
 * Generation tools (no env needed): build a default element node, build the
 * top-level page-source shell, and validate an assembled source. All driven by
 * the injected Domain.
 */
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Domain } from "../core/domain.js";
import { sparseTemplate } from "../core/compact.js";
import { text, warningsField, autoFixedField } from "../mcp/response.js";
import { objectOrJson } from "../mcp/params.js";

export function registerGenerationTools(server: McpServer, domain: Domain) {
  // 5) New element ------------------------------------------------------------
  server.tool(
    "new_element",
    "Returns the node the editor drops for a type, in sparse authoring shape: fresh id, default look/settings for both breakpoints, default children (a form with name + phone fields and submit, a carousel with slides…). Images are sized placeholders to replace. Boilerplate is omitted; the server fills it on validate and save.",
    {
      type: z.string().describe("Element type."),
      name: z.string().optional().describe("Optional properties.name (layer label)."),
    },
    { title: "New Element Node", readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    async ({ type, name }) => {
      if (!domain.catalog[type]) {
        return text({ error: `Unknown element type "${type}".`, valid_types: domain.elementTypes });
      }
      const el = sparseTemplate((domain.presetElement ?? domain.createElement)(type));
      if (name) el.properties = { name };
      return text(el);
    }
  );

  // 6) New page skeleton ------------------------------------------------------
  server.tool(
    "new_page_skeleton",
    "Returns an empty page source { page:[], popup:[], settings, options, cartConfigs }. desktopWidth (960|1200) and mobileWidth (420|360) set settings.width_section, the canvas width all coordinates use.",
    {
      mobileOnly: z.boolean().optional().describe("true if the page renders mobile-only."),
      desktopWidth: z.union([z.literal(960), z.literal(1200)]).optional().describe("960 (default) or 1200 (wide/multi-column, or cloning a >960 page)."),
      mobileWidth: z.union([z.literal(420), z.literal(360)]).optional().describe("420 (default) or 360 (narrow design)."),
    },
    { title: "New Page Skeleton", readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    async ({ mobileOnly, desktopWidth, mobileWidth }) =>
      text(
        domain.createPageSource({
          mobileOnly: mobileOnly ?? false,
          settings:
            desktopWidth || mobileWidth
              ? { width_section: { desktop: desktopWidth ?? 960, mobile: mobileWidth ?? 420 } }
              : undefined,
        })
      )
  );

  // 7) Validate page ----------------------------------------------------------
  server.tool(
    "validate_page",
    "Validates a page source against the JSON schema and semantic rules (unique ids, dangling event targets, children only on containers, missing field_name, top-level types, form-data bindings). First applies deterministic layout fixes (listed in auto_fixed). Returns errors (block saving) and warnings (visible defects: overlapping text, off-canvas, empty bands).",
    {
      page: objectOrJson()
        .describe("Page source { page:[...], settings:{} } as object or JSON string."),
    },
    { title: "Validate Page Source", readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    async ({ page }) => {
      // Hydrate sparse nodes (the model may omit boilerplate) before validating,
      // so what we check is the same full tree that create_page/add_section persist.
      const expanded = domain.expand(page);
      // Apply the same deterministic layout auto-fix create_page/add_section run,
      // so validate reflects (and reports) the tree that would actually be saved.
      const autoFixed = domain.autofixLayout?.(expanded) ?? [];
      const result = domain.validate(expanded);
      return text({ ...result, ...autoFixedField(autoFixed), ...warningsField(result.warnings) });
    }
  );

  // 7b) Layout coordinates -----------------------------------------------------
  server.tool(
    "layout",
    "Computes top/left/width/height per element on both breakpoints: center = one centered box; row = N boxes in a centered row; grid = uniform cells in `cols` columns; stack = vertical list in the content column (row/grid stack on mobile). Respects page margins (content column 80–880 desktop, 20–400 mobile). Returns one box per item in input order, plus `notes`. Pure computation.",
    {
      mode: z.enum(["center", "row", "grid", "stack"]).describe("center | row | grid | stack."),
      items: z
        .array(z.object({ width: z.number(), height: z.number() }))
        .optional()
        .describe("Per-item sizes in order; this OR count+itemWidth+itemHeight."),
      count: z.number().int().positive().optional().describe("Number of identical boxes."),
      itemWidth: z.number().optional().describe("Item width (with count)."),
      itemHeight: z.number().optional().describe("Item height (with count)."),
      gap: z.number().optional().describe("Horizontal gap px (default 24)."),
      rowGap: z.number().optional().describe("Vertical gap px (default = gap)."),
      cols: z.number().int().positive().optional().describe("Grid columns (default min(count, 3))."),
      top: z.number().optional().describe("Desktop start y px (default 0)."),
      mobileTop: z.number().optional().describe("Mobile start y (default = top)."),
      canvasDesktop: z.number().optional().describe("Desktop canvas width (default 960)."),
      canvasMobile: z.number().optional().describe("Mobile canvas width (default 420)."),
      marginDesktop: z.number().optional().describe("Desktop inset (default 80)."),
      marginMobile: z.number().optional().describe("Mobile inset (default 20)."),
      align: z.enum(["center", "left", "right"]).optional().describe("Block alignment (default center)."),
      mobileItemWidth: z.number().optional().describe("Stacked-mobile item width (default = content width)."),
    },
    { title: "Compute Layout Coordinates", readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    async (opts) => {
      if (!domain.computeLayout) {
        return text({ error: "This domain does not provide layout coordinates." });
      }
      if (!opts.items?.length && !(opts.count && (opts.itemWidth != null || opts.itemHeight != null))) {
        return text({
          error: "Provide either `items` (an array of {width,height}) or `count` + `itemWidth` + `itemHeight`.",
        });
      }
      return text(domain.computeLayout(opts));
    }
  );
}
