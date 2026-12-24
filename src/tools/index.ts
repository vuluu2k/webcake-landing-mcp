/**
 * Tool registration: wire every tool group onto the server for a given Domain.
 * Grouped by need — reference + generation work offline; persistence needs env.
 *
 * `allowLocalFiles` (default true) is passed to registerMediaTools. It must be
 * set to false when the server runs in remote HTTP (serve) mode so that the
 * upload_images tool cannot read arbitrary files from the host filesystem.
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Domain } from "../core/domain.js";
import { registerReferenceTools } from "./reference.js";
import { registerGenerationTools } from "./generation.js";
import { registerMediaTools } from "./media.js";
import { registerIngestTools } from "./ingest.js";
import { registerPersistenceTools } from "./persistence.js";
import { registerCloneTools } from "./clone.js";
import { registerApiGatewayTools } from "./api-gateway.js";

export function registerTools(server: McpServer, domain: Domain, { allowLocalFiles = true }: { allowLocalFiles?: boolean } = {}) {
  registerReferenceTools(server, domain);
  registerGenerationTools(server, domain);
  registerMediaTools(server, allowLocalFiles);
  registerIngestTools(server, domain);
  registerCloneTools(server, domain);
  registerPersistenceTools(server, domain);
  registerApiGatewayTools(server);
  addExamples(server);
}

/** A sample call with the tool's required arguments (else its first one) at typed sample values. */
export function exampleArgs(schema: any): Record<string, unknown> {
  const js: any = schema ? z.toJSONSchema(schema, { unrepresentable: "any", io: "input" }) : {};
  const args: Record<string, unknown> = {};
  const props = Object.keys(js.properties ?? {});
  for (const k of js.required?.length ? js.required : props.slice(0, 1)) {
    const p = js.properties?.[k] ?? {};
    args[k] = p.enum?.[0] ?? p.const ?? ({ number: 1, integer: 1, boolean: true, array: [], object: {} } as any)[p.type] ?? `<${k}>`;
  }
  return args;
}

// One sparse section (both breakpoints on every node) — the shape validate_page / create_page take.
const SECTION = {
  id: "sec_hero", type: "section",
  responsive: { desktop: { styles: { height: 240 } }, mobile: { styles: { height: 200 } } },
  children: [{
    id: "hero_title", type: "text-block",
    responsive: {
      desktop: { styles: { top: 96, left: 80, width: 800, fontSize: 44 } },
      mobile: { styles: { top: 64, left: 20, width: 380, fontSize: 30 } },
    },
    specials: { text: "Cà phê rang mộc", tag: "h1" },
  }],
};

/**
 * A REAL call per tool — the call a model most often needs to get right. A tool not listed here
 * (a new one, a no-argument one) gets exampleArgs' typed sample. test/verifymcp.test.mjs checks every
 * example uses only declared parameters, carries the required ones and holds no "<placeholder>".
 */
export const EXAMPLES: Record<string, Record<string, unknown>> = {
  get_element: { types: ["section", "text-block", "button"] },
  new_element: { type: "button", name: "CTA" },
  new_page_skeleton: { mobileOnly: false, desktopWidth: 960 },
  validate_page: { page: { page: [SECTION] } },
  layout: { mode: "row", count: 3, itemWidth: 250, itemHeight: 170, top: 80 },
  search_images: { queries: ["roasted coffee beans", "barista pouring latte"], orientation: "landscape" },
  get_icon_svg: { icons: ["ms:verified", "fa:chart-line"] },
  render_preview: { page_id: "pg9", width: 420 },
  upload_images: { urls: ["https://example.com/logo.png"], organization_id: "org_1" },
  ingest_html: { html: "<section><h1>Sale 50%</h1><a href='#order'>Mua ngay</a></section>", detail: "full" },
  ingest_url: { url: "https://example.com/landing", detail: "full" },
  clone_page: { url: "https://example.com/landing", name: "Bản sao landing" },
  review_clone: { source_url: "https://example.com/landing", page_id: "pg9" },
  create_page: { draft_id: "draft_3f9a1c2b7d4e5f6a8b90", organization_id: "org_1", dry_run: false },
  list_pages: { organization_id: "org_1" },
  find_pages: { name: "khuyến mãi", organization_id: "org_1" },
  get_page: { page_id: "pg9", outline: true },
  update_page: { draft_id: "draft_3f9a1c2b7d4e5f6a8b90", dry_run: false },
  add_section: {
    page_id: "pg9",
    sections: [{
      id: "sec_cta", type: "section",
      responsive: { desktop: { styles: { height: 160 } }, mobile: { styles: { height: 160 } } },
      children: [{
        id: "cta_buy", type: "button",
        responsive: {
          desktop: { styles: { top: 54, left: 380, width: 200, height: 52, background: "rgba(194,65,12,1)" } },
          mobile: { styles: { top: 54, left: 110, width: 200, height: 52, background: "rgba(194,65,12,1)" } },
        },
        specials: { text: "Đặt mua ngay" },
        events: [{ id: "ev_buy", type: "click", action: "open_link", target: "https://example.com/order" }],
      }],
    }],
    dry_run: false,
  },
  patch_page: { page_id: "pg9", patches: [{ id: "hero_title", specials: { text: "Ưu đãi 50% hôm nay" } }], dry_run: false },
  publish_page: { page_id: "pg9", dry_run: false },
  api_find: { query: "dataset records" },
  api_get: { id: "get:/api/datasets/records", query: { entity_id: "12" } },
  api_call: { id: "post:/api/datasets/attributes/hidden", body: { attribute_id: "34", value: true }, dry_run: true },
};

// The example goes in inputSchema.examples (JSON Schema keyword): where verifymcp.io's usage-examples
// check looks — an "Example:" line in the description scores as no example.
// ponytail: reads the SDK's _registeredTools map (stable through SDK 1.x); hook server.tool if it moves.
function addExamples(server: McpServer) {
  for (const [name, t] of Object.entries((server as any)._registeredTools ?? {}) as [string, any][]) {
    const schema = t.inputSchema ?? z.object({}); // no-arg tools: their handlers ignore arguments
    // the SDK builds tool schemas with zod-mini (no .meta()); the registry is the one toJSONSchema reads
    z.globalRegistry.add(schema, { ...z.globalRegistry.get(schema), examples: [EXAMPLES[name] ?? exampleArgs(schema)] });
    t.inputSchema = schema;
  }
}
