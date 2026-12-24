/**
 * MCP prompts: the create and clone routes as user-invocable entry points (slash commands in
 * clients that list prompts). Each returns one user message — the caller's input plus the route line
 * from the server instructions — so a prompt and the instructions cannot disagree.
 */
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ROUTES } from "./domains/landing/instructions.js";

const user = (text: string) => ({ messages: [{ role: "user" as const, content: { type: "text" as const, text } }] });

export function registerPrompts(server: McpServer) {
  server.registerPrompt(
    "create_landing_page",
    {
      title: "Create a landing page",
      description: "Build a new Webcake landing page from a short brief: intake questions first, then design, validate and save.",
      argsSchema: { brief: z.string().optional().describe("What the page is for: product, audience, offer, colours.") },
    },
    ({ brief }) => user(`Build a new Webcake landing page.${brief ? ` Brief: ${brief}` : ""}\n\nFollow this route: ${ROUTES.create}`)
  );

  server.registerPrompt(
    "clone_landing_page",
    {
      title: "Clone a web page",
      description: "Copy an existing public web page into Webcake as a faithful, editable landing page, then check the copy against the original.",
      argsSchema: { url: z.string().describe("Public http(s) URL of the page to clone.") },
    },
    ({ url }) => user(`Clone this page into Webcake as a faithful copy: ${url}\n\nFollow this route: ${ROUTES.clone}`)
  );
}
