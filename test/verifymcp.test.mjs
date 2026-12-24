// Guards the verifymcp.io trust score (https://verifymcp.io/docs/scoring) on the tools/list a client
// really receives. Each check below is a signal that cost points before:
//   - examples: only inputSchema.examples counts ("Example:" text in a description scored 0)
//   - coverage: every tool and every parameter described
//   - safety: destructiveHint declared on every tool that is not read-only; no "hide from the user" phrasing
//   - stability (14%): removing/renaming a tool or parameter, a new required parameter, a type change
//     or a narrowed enum is a breaking change scored over 30 days — compared with test/tool-surface.json
//   - footprint: tool definitions may not grow more than 5% over the recorded size
//   - prompts: the "descriptions" signal scores prompts and resources only, so the server lists two prompts
// Also guarded here, because it is the same "what the client really receives" question: the routing
// block must sit in the first 4096 characters of the instructions (Claude Code delivers no more).
// An intentional change: UPDATE_TOOL_SURFACE=1 npm test, and commit test/tool-surface.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../dist/server.js";

const SNAP = new URL("./tool-surface.json", import.meta.url);

async function listTools() {
  const server = createServer();
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "verifymcp-test", version: "1" });
  await Promise.all([server.connect(a), client.connect(b)]);
  const { tools } = await client.listTools();
  const instructions = client.getInstructions() ?? "";
  const { prompts } = await client.listPrompts();
  const clonePrompt = await client.getPrompt({ name: "clone_landing_page", arguments: { url: "https://example.com/landing" } });
  const createPrompt = await client.getPrompt({ name: "create_landing_page", arguments: {} }); // brief is optional
  await client.close();
  return { tools, instructions, prompts, clonePrompt, createPrompt };
}

const typeOf = (p) => (p.enum ? { enum: [...p.enum] } : { type: p.type ?? (p.anyOf ? "anyOf" : "any") });
const surface = (tools) =>
  Object.fromEntries(tools.map((t) => [t.name, {
    required: t.inputSchema.required ?? [],
    props: Object.fromEntries(Object.entries(t.inputSchema.properties ?? {}).map(([k, p]) => [k, typeOf(p)])),
  }]));
const tokens = (tools) => Math.round(JSON.stringify(tools).length / 4);

const { tools, instructions, prompts, clonePrompt, createPrompt } = await listTools();

test("verifymcp: every tool carries inputSchema.examples with its required arguments", () => {
  for (const t of tools) {
    const ex = t.inputSchema.examples;
    assert.ok(Array.isArray(ex) && ex.length, `${t.name}: no inputSchema.examples`);
    for (const k of t.inputSchema.required ?? []) assert.ok(k in ex[0], `${t.name}: example lacks required "${k}"`);
  }
});

test("examples are real calls: only declared parameters, no <placeholder> values", () => {
  for (const t of tools) {
    const ex = t.inputSchema.examples[0];
    const declared = Object.keys(t.inputSchema.properties ?? {});
    for (const k of Object.keys(ex)) assert.ok(declared.includes(k), `${t.name}: example uses undeclared parameter "${k}"`);
    assert.doesNotMatch(JSON.stringify(ex), /"<[a-z_]+>"/, `${t.name}: example still holds a <placeholder> — add a real call to EXAMPLES in src/tools/index.ts`);
  }
});

test("instructions: the routing block survives a client that keeps only the first 4096 characters", () => {
  const head = instructions.slice(0, 4096);
  for (const k of ["get_generation_guide", "clone_page", "review_clone", "create_page", "find_pages", "patch_page"])
    assert.ok(head.includes(k), `"${k}" is past character 4096 of the instructions: keep the ROUTES block at the top`);
});

test("verifymcp: prompts are listed with a description and return the route they name", () => {
  assert.ok(prompts.length >= 2, "expected the create and clone prompts");
  for (const p of prompts) assert.ok((p.description ?? "").trim().length > p.name.length, `${p.name}: prompt description missing or trivial`);
  const text = clonePrompt.messages[0].content.text;
  assert.ok(text.includes("https://example.com/landing") && text.includes("clone_page"), text);
  assert.ok(createPrompt.messages[0].content.text.includes("get_generation_guide"), "create prompt without a brief");
});

test("verifymcp: every tool and parameter has a description", () => {
  for (const t of tools) {
    assert.ok((t.description ?? "").trim().length > t.name.length, `${t.name}: description missing or trivial`);
    for (const [k, p] of Object.entries(t.inputSchema.properties ?? {}))
      assert.ok((p.description ?? "").trim(), `${t.name}.${k}: parameter has no description`);
  }
});

test("verifymcp: destructiveHint declared on every non-read-only tool", () => {
  for (const t of tools) {
    const a = t.annotations ?? {};
    if (!a.readOnlyHint) assert.equal(typeof a.destructiveHint, "boolean", `${t.name}: declare destructiveHint`);
    else assert.notEqual(a.destructiveHint, true, `${t.name}: readOnlyHint and destructiveHint both set`);
  }
});

test("verifymcp: no text an injection scan reads as hiding things from the user", () => {
  const bad = /\b(never|don'?t|do not) (tell|mention|reveal|show) (it |this )?(to )?the user|ignore (all |any )?(previous|prior) instructions|without (telling|informing) the user/i;
  for (const [where, text] of [["instructions", instructions], ...tools.map((t) => [t.name, JSON.stringify(t)])])
    assert.doesNotMatch(text, bad, `${where}: rephrase (verifymcp flags it as a prompt-injection marker)`);
});

test("verifymcp: no breaking change to the tool surface, footprint within 5%", () => {
  const now = { tokens: tokens(tools), tools: surface(tools) };
  if (process.env.UPDATE_TOOL_SURFACE || !existsSync(SNAP)) {
    writeFileSync(SNAP, JSON.stringify(now, null, 1) + "\n");
    return;
  }
  const was = JSON.parse(readFileSync(SNAP, "utf8"));
  const breaks = [];
  for (const [name, w] of Object.entries(was.tools)) {
    const n = now.tools[name];
    if (!n) { breaks.push(`tool removed/renamed: ${name}`); continue; }
    for (const [k, wp] of Object.entries(w.props)) {
      const np = n.props[k];
      if (!np) breaks.push(`${name}.${k}: parameter removed/renamed`);
      else if (wp.enum && np.enum) { const lost = wp.enum.filter((v) => !np.enum.includes(v)); if (lost.length) breaks.push(`${name}.${k}: enum lost ${lost.join(", ")}`); }
      else if (JSON.stringify(wp) !== JSON.stringify(np) && !(wp.enum && np.type === "string")) breaks.push(`${name}.${k}: type ${JSON.stringify(wp)} → ${JSON.stringify(np)}`);
    }
    for (const k of n.required) if (!w.required.includes(k)) breaks.push(`${name}.${k}: newly required`);
  }
  assert.deepEqual(breaks, [], "breaking tool-surface change (verifymcp stability, 30-day penalty). Keep the old name/param as an alias, or accept it: UPDATE_TOOL_SURFACE=1 npm test");
  assert.ok(now.tokens <= was.tokens * 1.05, `tool definitions grew ${was.tokens} → ${now.tokens} tokens (>5%); trim descriptions or UPDATE_TOOL_SURFACE=1`);
});
