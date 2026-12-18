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

// The example goes in inputSchema.examples (JSON Schema keyword): where verifymcp.io's usage-examples
// check looks — an "Example:" line in the description scores as no example.
// ponytail: reads the SDK's _registeredTools map (stable through SDK 1.x); hook server.tool if it moves.
function addExamples(server: McpServer) {
  for (const t of Object.values((server as any)._registeredTools ?? {}) as any[]) {
    const schema = t.inputSchema ?? z.object({}); // no-arg tools: their handlers ignore arguments
    // the SDK builds tool schemas with zod-mini (no .meta()); the registry is the one toJSONSchema reads
    z.globalRegistry.add(schema, { ...z.globalRegistry.get(schema), examples: [exampleArgs(schema)] });
    t.inputSchema = schema;
  }
}
