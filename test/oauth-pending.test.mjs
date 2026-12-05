// The browser-binding cookie of /authorize lives as long as the pending request (30 min), and a
// callback without it sends the AI app an error (never a code) instead of stranding the user.
import { test, after } from "node:test";
import assert from "node:assert/strict";

delete process.env.DATABASE_URL;
delete process.env.REDIS_URL;
const { startHttpServer } = await import("../dist/http.js");
const port = 20000 + Math.floor(Math.random() * 20000);
await startHttpServer(port);
after(() => setTimeout(() => process.exit(), 50).unref());
const B = `http://127.0.0.1:${port}`;
const CB = "http://127.0.0.1:9/cb";

async function authorize() {
  const reg = await (await fetch(`${B}/register`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "t", redirect_uris: [CB], token_endpoint_auth_method: "none" }) })).json();
  const q = new URLSearchParams({ response_type: "code", client_id: reg.client_id, redirect_uri: CB, state: "client-st",
    code_challenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t2URWbuGJSstw-cM", code_challenge_method: "S256" });
  const r = await fetch(`${B}/authorize?${q}`, { redirect: "manual" });
  assert.equal(r.status, 302);
  const state = new URL(r.headers.get("location")).searchParams.get("state");
  return { state, cookie: r.headers.get("set-cookie") };
}
const callback = (body, cookie) => fetch(`${B}/oauth/callback`, { method: "POST", redirect: "manual",
  headers: { "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie } : {}) }, body: new URLSearchParams(body) });

test("pending cookie lives 30 minutes", async () => {
  const { cookie } = await authorize();
  assert.match(cookie, /Max-Age=1800/);
});

test("callback without the cookie → back to the client with an error, no code; pending still usable", async () => {
  const { state, cookie } = await authorize();
  const r = await callback({ token: "j", state });
  assert.equal(r.status, 302);
  const u = new URL(r.headers.get("location"));
  assert.equal(u.origin + u.pathname, CB);
  assert.equal(u.searchParams.get("error"), "invalid_request");
  assert.equal(u.searchParams.get("state"), "client-st");
  assert.equal(u.searchParams.get("code"), null);
  const ok = await callback({ token: "j", wsid: "w", state }, cookie.split(";")[0]);
  assert.equal(ok.status, 302);
  assert.ok(new URL(ok.headers.get("location")).searchParams.get("code"), "the right browser still finishes");
});

test("unknown / empty state without cookie → plain error page, no redirect", async () => {
  assert.equal((await callback({ token: "j", state: "nope" })).status, 400);
  assert.equal((await callback({ token: "j" })).status, 400);
});
