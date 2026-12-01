// Hosted /mcp sessions: a made-up JWT opens nothing (the backend is asked once at initialize),
// a backend outage lets callers through, and one credential can only evict its own idle sessions.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

const backend = http.createServer((req, res) => {
  const jwt = String(req.headers.authorization ?? "").replace(/^Bearer /, "");
  const status = jwt.startsWith("good") ? 200 : jwt === "flaky" ? 503 : 401;
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(status === 200 ? { organizations: [] } : { message: "nope" }));
});
await new Promise((ok) => backend.listen(0, "127.0.0.1", ok));
process.env.WEBCAKE_API_BASE = `http://127.0.0.1:${backend.address().port}`;
delete process.env.DATABASE_URL;
delete process.env.REDIS_URL;
delete process.env.WEBCAKE_OAUTH;
const { startHttpServer } = await import("../dist/http.js");
const port = 20000 + Math.floor(Math.random() * 20000);
await startHttpServer(port);
after(() => setTimeout(() => process.exit(), 50).unref());

const B = `http://127.0.0.1:${port}/mcp`;
const H = (jwt, sid) => ({ "x-webcake-jwt": jwt, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) });
const init = (jwt) =>
  fetch(B, { method: "POST", headers: H(jwt), body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "1" } } }) });
const ping = async (jwt, sid) => (await fetch(B, { method: "POST", headers: H(jwt, sid), body: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "ping" }) })).status;

test("initialize: a JWT the backend rejects gets 401 + WWW-Authenticate and no session", async () => {
  const r = await init("forged");
  assert.equal(r.status, 401);
  assert.match(r.headers.get("www-authenticate") ?? "", /Bearer error="invalid_token", resource_metadata=/);
  assert.equal(r.headers.get("mcp-session-id"), null);
  assert.equal((await init("forged")).status, 401, "now marked dead: refused without asking again");
});

test("initialize: a backend outage (5xx) lets the caller through, a valid JWT opens a session", async () => {
  assert.ok((await init("flaky")).headers.get("mcp-session-id"));
  const ok = await init("good-1");
  assert.equal(ok.status, 200);
  assert.equal(await ping("good-1", ok.headers.get("mcp-session-id")), 200);
});

test("per-credential cap: the 21st session evicts that credential's oldest IDLE one, never a busy one or another user's", async () => {
  const other = (await init("good-other")).headers.get("mcp-session-id");
  const busy = (await init("good-cap")).headers.get("mcp-session-id");
  // an open SSE stream keeps `busy` mid-request
  const ctrl = new AbortController();
  const stream = await fetch(B, { method: "GET", headers: { ...H("good-cap", busy), accept: "text/event-stream" }, signal: ctrl.signal });
  assert.equal(stream.status, 200);
  const ids = [];
  for (let i = 0; i < 20; i++) ids.push((await init("good-cap")).headers.get("mcp-session-id"));
  assert.equal(await ping("good-cap", ids[0]), 404, "the oldest idle session of this credential was evicted");
  assert.equal(await ping("good-cap", ids[1]), 200);
  assert.equal(await ping("good-cap", busy), 200, "the session with a request in flight survived");
  assert.equal(await ping("good-other", other), 200, "another credential's session is untouched");
  ctrl.abort();
});
