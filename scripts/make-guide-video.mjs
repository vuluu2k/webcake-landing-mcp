#!/usr/bin/env node
// Narrated install-tutorial video (vi) for the hosted MCP connector: Claude, ChatGPT, Gemini.
// Same file in webcake_cms_mcp and webcake-landing-mcp; the product (name + link) comes from
// package.json, or --name/--link/--slug.
//
//   node scripts/make-guide-video.mjs [--out assets/guide] [--work /tmp/x] [--stills] [--rate 175]
//
// Needs macOS `say` (voice Linh), ffmpeg, Google Chrome and playwright-core (this repo's
// node_modules, or PLAYWRIGHT_CORE=/abs/path/to/playwright-core/index.mjs).
// Writes install-guide.mp4, poster.jpg, captions.vi.vtt, captions.en.vtt, chapters.vi.vtt.
// Every frame is a pure function of time (window.render(t)) — no CSS animation — so frames
// are exact and the narration clips are placed on the same clock.

import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PRESETS = {
  "webcake-storefront-mcp": { name: "WebCake Storefront", link: "https://store.toolvn.io.vn/mcp", slug: "webcake-storefront" },
  "webcake-landing-mcp": { name: "WebCake Landing", link: "https://mcp.toolvn.io.vn/mcp", slug: "webcake-landing" },
};
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).name;
const P = { ...PRESETS[pkg], ...(opt("name") && { name: opt("name") }), ...(opt("link") && { link: opt("link") }), ...(opt("slug") && { slug: opt("slug") }) };
if (!P.name || !P.link || !P.slug) throw new Error("unknown package — pass --name, --link and --slug");
const OUT = resolve(ROOT, opt("out", "assets/guide"));
const WORK = resolve(opt("work", join(tmpdir(), "webcake-guide-video")));
const FFMPEG = process.env.FFMPEG || "/opt/homebrew/bin/ffmpeg";
const FPS = 30, SR = 48000, LEAD = 0.3, TAIL = 0.45, MIN_BEAT = 2.6;
mkdirSync(OUT, { recursive: true }); mkdirSync(join(WORK, "tts"), { recursive: true });

// ---------- script: one beat = one spoken line + what happens on screen ----------
// cap = subtitle (real names); the voice reads it with SPOKEN respellings so Linh says them right.
const SPOKEN = { Claude: "Cờ lốt", ChatGPT: "Chát gi pi ti", Gemini: "Giê mi nai", WebCake: "Uép kếch", Google: "Gu gồ", AI: "ây ai", plugin: "plấc gin" };
const spoken = (s) => s.replace(/(?<![\p{L}])(Claude|ChatGPT|Gemini|WebCake|Google|AI|plugin)(?![\p{L}])/gu, (w) => SPOKEN[w]);
const host = new URL(P.link).host;
const N = P.name;
const B = [
  // chapter, scene, badge, act (on-screen action line), cap (vi), en, do (actions), zoom, hold
  { ch: "Mở đầu", scene: "title", badge: "Mở đầu", act: "Kết nối với Claude, ChatGPT hoặc Gemini",
    cap: "Xin chào bạn! Video này chỉ bạn cách nối WebCake với trợ lý AI bạn đang dùng.",
    en: "Hi! This video shows you how to connect WebCake to the AI assistant you use." },
  { scene: "title", act: "Chỉ cần một đường link",
    cap: "Bạn chỉ cần một đường link, không cần mã gì cả.", en: "All you need is one link. No codes at all.", do: [{ set: "t.link", f: 0 }] },
  { scene: "guide", badge: "Chuẩn bị", act: "Bấm “Sao chép” (Copy) cạnh đường link",
    cap: "Trên trang hướng dẫn, bấm nút Sao chép cạnh đường link. Lát nữa bạn chỉ việc dán vào.",
    en: "On the guide page, press the Copy button next to the link. Later you just paste it.",
    do: [{ click: "#p-copy", set: "p.copied", f: 0.55 }], zoom: ["#p-linkbox", 1.3], hold: 0.6 },

  { ch: "Claude", scene: "card-claude", badge: "Claude", act: "Trên web claude.ai hoặc ứng dụng máy tính",
    cap: "Cách thứ nhất: Claude, trên trang web hoặc ứng dụng trên máy tính.", en: "Option one: Claude, on the web or in the desktop app." },
  { scene: "claude", badge: "Claude · Bước 1/5", act: "Bấm “Settings” (Cài đặt)", cap: "Mở phần Cài đặt.", en: "Open Settings.",
    do: [{ click: "#c-settings", set: "c.settings" }] },
  { scene: "claude", act: "Chọn “Connectors”", cap: "Chọn mục Kết nối.", en: "Choose Connectors.", do: [{ click: "#c-tab-conn", set: "c.conn" }] },
  { scene: "claude", badge: "Claude · Bước 2/5", act: "Bấm “Add custom connector”", cap: "Bấm nút thêm kết nối tùy chỉnh.",
    en: "Press the button to add a custom connector.", do: [{ click: "#c-add", set: "c.dialog" }] },
  { scene: "claude", badge: "Claude · Bước 3/5", act: `Gõ tên: ${N}`, cap: "Đặt một cái tên dễ nhớ.", en: "Give it a name you will remember.",
    do: [{ type: "#c-name", text: N, f: 0.1 }] },
  { scene: "claude", act: "Dán đường link vào ô URL", cap: "Dán đường link vào ô bên dưới.", en: "Paste the link into the box below.",
    do: [{ paste: "#c-url", text: P.link, f: 0.5 }], zoom: ["#c-url", 1.4] },
  { scene: "claude", act: "Bấm “Add” (Thêm)", cap: "Rồi bấm Thêm.", en: "Then press Add.", do: [{ click: "#c-addbtn", set: "c.added" }] },
  { scene: "claude", badge: "Claude · Bước 4/5", act: "Bấm “Connect” (Kết nối)", cap: "Bấm nút Kết nối.", en: "Press Connect.",
    do: [{ click: "#c-connect", set: "c.signin" }] },
  { scene: "claude", act: "Đăng nhập WebCake", cap: "Trang đăng nhập WebCake hiện ra, bạn đăng nhập.",
    en: "The WebCake sign-in page opens. Sign in.", do: [{ click: "#c-login", set: "c.login", f: 0.85 }] },
  { scene: "claude", act: "Bấm “Cho phép” (Allow)", cap: "Rồi bấm Cho phép.", en: "Then press Allow.", do: [{ click: "#c-allow", set: "c.allowed" }] },
  { scene: "claude", badge: "Claude · Bước 5/5", act: "✓ Connected — đã kết nối", cap: "Xong! Claude báo đã kết nối.",
    en: "Done! Claude shows it is connected.", do: [{ point: "#c-status", f: 0.1 }], zoom: ["#c-status", 1.3] },
  { scene: "claude", act: "Hỏi: “Liệt kê các trang của tôi”", cap: "Giờ mở đoạn chat mới và hỏi thử: Liệt kê các trang của tôi.",
    en: "Now open a new chat and try asking: List my pages.", hold: 1.2,
    do: [{ click: "#c-new", set: "c.chat", f: 0.2 }, { type: "#c-input", text: "Liệt kê các trang của tôi", f: 0.55 }, { set: "c.sent", f: 1.15 }] },

  { ch: "ChatGPT", scene: "card-chatgpt", badge: "ChatGPT", act: "Chỉ trên web chatgpt.com, trên máy tính",
    cap: "Cách thứ hai: ChatGPT, trên trình duyệt máy tính. Ứng dụng điện thoại chưa làm được.",
    en: "Option two: ChatGPT in a computer browser. The phone app cannot do this yet." },
  { scene: "chatgpt", badge: "ChatGPT · Bước 1/5", act: "Mở chatgpt.com/plugins", cap: "Mở trang plugin, địa chỉ như trên màn hình.",
    en: "Open the plugins page, at the address on screen.",
    do: [{ type: "#g-addr", text: "chatgpt.com/plugins", f: 0.1 }, { set: "g.open", f: 1 }], zoom: ["#g-addr", 1.5] },
  { scene: "chatgpt", badge: "ChatGPT · Bước 2/5", act: "Bấm nút “+”", cap: "Bấm dấu cộng.", en: "Press the plus button.", do: [{ click: "#g-plus", set: "g.menu" }] },
  { scene: "chatgpt", act: "Chọn “Add custom MCP server”", cap: "Chọn thêm máy chủ tùy chỉnh.", en: "Choose to add a custom server.",
    do: [{ click: "#g-custom", set: "g.dialog" }] },
  { scene: "chatgpt", badge: "ChatGPT · Bước 3/5", act: "Dán đường link vào ô URL", cap: "Dán đường link vào ô địa chỉ.", en: "Paste the link into the URL box.",
    do: [{ paste: "#g-url", text: P.link, f: 0.5 }], zoom: ["#g-url", 1.4] },
  { scene: "chatgpt", act: "Ô “Authentication”: chọn “OAuth”", cap: "Ở ô xác thực, chọn mục như trên màn hình.",
    en: "In the authentication box, pick the option shown on screen.", do: [{ click: "#g-auth", set: "g.auth", f: 0.75 }], zoom: ["#g-auth", 1.4] },
  { scene: "chatgpt", act: "Bấm “Connect” (Kết nối)", cap: "Rồi bấm Kết nối.", en: "Then press Connect.", do: [{ click: "#g-connect", set: "g.signin" }] },
  { scene: "chatgpt", badge: "ChatGPT · Bước 4/5", act: "Đăng nhập WebCake", cap: "Đăng nhập WebCake.", en: "Sign in to WebCake.", do: [{ click: "#g-login", set: "g.login" }] },
  { scene: "chatgpt", act: "Bấm “Cho phép” (Allow)", cap: "Rồi bấm Cho phép.", en: "Then press Allow.", do: [{ click: "#g-allow", set: "g.allowed" }] },
  { scene: "chatgpt", badge: "ChatGPT · Bước 5/5", act: "✓ Đã có trong Plugins", cap: "WebCake đã có trong danh sách plugin, dùng được ngay trong đoạn chat.",
    en: "WebCake now appears in your plugins, ready to use in a chat.", do: [{ point: "#g-row", f: 0.1 }], zoom: ["#g-row", 1.3] },

  { ch: "Gemini", scene: "card-gemini", badge: "Gemini · Lưu ý", act: "Chưa phải tài khoản nào cũng có",
    cap: "Cách thứ ba: Gemini. Lưu ý, Google mới mở tính năng này cho một số tài khoản cá nhân, ở một số nước.",
    en: "Option three: Gemini. Note: Google offers this only to some personal accounts, in some countries." },
  { scene: "card-gemini", act: "Không thấy “+ Custom”? Dùng Claude hoặc ChatGPT", cap: "Không thấy nút Tùy chỉnh thì bạn dùng Claude hoặc ChatGPT nhé.",
    en: "No Custom button? Then use Claude or ChatGPT instead.", do: [{ set: "m.alt", f: 0 }], hold: 0.6 },
  { scene: "gemini", badge: "Gemini · Bước 1/4", act: "Bấm “Connectors”", cap: "Mở phần Kết nối.", en: "Open Connectors.", do: [{ click: "#m-conn", set: "m.conn" }] },
  { scene: "gemini", act: "Bấm “+ Custom”", cap: "Bấm nút Tùy chỉnh có dấu cộng.", en: "Press the Custom button with the plus sign.",
    do: [{ click: "#m-custom", set: "m.dialog" }] },
  { scene: "gemini", badge: "Gemini · Bước 2/4", act: "Dán đường link vào ô URL", cap: "Dán đường link.", en: "Paste the link.",
    do: [{ paste: "#m-url", text: P.link, f: 0.4 }], zoom: ["#m-url", 1.4] },
  { scene: "gemini", act: "Bấm “Next” (Tiếp)", cap: "Bấm Tiếp.", en: "Press Next.", do: [{ click: "#m-next", set: "m.next" }] },
  { scene: "gemini", badge: "Gemini · Bước 3/4", act: "Đánh dấu ô đồng ý thông báo", cap: "Đánh dấu để đồng ý với thông báo của Google.",
    en: "Tick the box to accept the notice from Google.", do: [{ click: "#m-tick", set: "m.tick", f: 0.75 }], zoom: ["#m-tick", 1.35] },
  { scene: "gemini", act: "Bấm “Connect” (Kết nối)", cap: "Rồi bấm Kết nối.", en: "Then press Connect.", do: [{ click: "#m-connect", set: "m.signin" }] },
  { scene: "gemini", badge: "Gemini · Bước 4/4", act: "Đăng nhập WebCake", cap: "Đăng nhập WebCake.", en: "Sign in to WebCake.", do: [{ click: "#m-login", set: "m.login" }] },
  { scene: "gemini", act: "Bấm “Cho phép” (Allow)", cap: "Rồi bấm Cho phép.", en: "Then press Allow.", do: [{ click: "#m-allow", set: "m.allowed" }] },
  { scene: "gemini", act: "✓ Connected — đã kết nối", cap: "Xong! Gemini đã kết nối.", en: "Done! Gemini is connected.", hold: 1.4,
    do: [{ point: "#m-row", f: 0.1 }, { set: "m.cli", f: 0.6 }] },

  { ch: "Xong rồi", scene: "end", badge: "Xong rồi", act: "Câu đầu tiên nên hỏi trợ lý",
    cap: "Xong rồi! Hãy mở đầu bằng câu: Liệt kê các trang của tôi.", en: "That is it! Start with: List my pages.",
    do: [{ set: "e.q", f: 0.3 }] },
  { scene: "end", act: "Trợ lý xin phép? Bấm “Cho phép” (Allow)", cap: "Trợ lý xin phép dùng công cụ WebCake thì bạn bấm Cho phép.",
    en: "If the assistant asks to use the WebCake tools, press Allow.", do: [{ set: "e.tip", f: 0 }] },
  { scene: "end", act: "Chúc bạn làm việc vui!", cap: "Chúc bạn làm việc thật vui!", en: "Have fun!", hold: 0.8 },
];

// ---------- voice: macOS say (Linh), cached per text ----------
const RATE = opt("rate", "");
function clip(text) {
  const say = spoken(text);
  const f = join(WORK, "tts", createHash("sha1").update(`Linh|${RATE}|${say}`).digest("hex").slice(0, 16));
  if (!existsSync(f + ".pcm")) {
    execFileSync("say", ["-v", "Linh", ...(RATE ? ["-r", RATE] : []), "-o", f + ".aiff", say]);
    const trim = "silenceremove=start_periods=1:start_threshold=-50dB";
    const pcm = execFileSync(FFMPEG, ["-v", "error", "-i", f + ".aiff", "-af", `${trim},areverse,${trim},areverse`,
      "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 });
    writeFileSync(f + ".tmp", pcm); renameSync(f + ".tmp", f + ".pcm");
  }
  return readFileSync(f + ".pcm");
}

// ---------- timeline ----------
let t = 0, chapter = "", badge = "";
const beats = B.map((b) => {
  const pcm = clip(b.cap), d = pcm.length / 2 / SR;
  const dur = Math.max(LEAD + d + TAIL, MIN_BEAT) + (b.hold || 0);
  const o = { ...b, ch: (chapter = b.ch || chapter), badge: (badge = b.badge || badge), t0: t, d, dur, pcm };
  t += dur; return o;
});
const T = t + 0.4;
const FLAGS = {}, MOVES = [], CLICKS = [], RINGS = [], TEXTS = [];
for (const b of beats) for (const a of b.do || []) {
  const at = b.t0 + Math.max(LEAD + (a.f ?? 0.6) * b.d, 1.1);
  const sel = a.click || a.point || a.type || a.paste;
  if (sel) {
    MOVES.push({ a: at - 1.0, b: at - 0.1, sel, scene: b.scene });
    RINGS.push({ a: at - 1.0, b: a.click ? at + 0.7 : b.t0 + b.dur, sel });
  }
  if (a.click || a.type || a.paste) CLICKS.push({ t: at, sel });
  if (a.type || a.paste) TEXTS.push({ sel, text: a.text, a: at + 0.25, mode: a.type ? "type" : "paste" });
  if (a.set) FLAGS[a.set] = sel ? at + 0.15 : at;
}
RINGS.sort((x, y) => x.a - y.a).forEach((r, i, all) => { if (all[i + 1]) r.b = Math.min(r.b, all[i + 1].a); });
const BEATS = beats.map(({ scene, badge, act, t0, dur, zoom }) => ({ scene, badge, act, t0, dur, zoom }));

// ---------- page ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const win = (app, addr, body) => `<div class="win"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><b class="app">${app}</b>${addr}</div><div class="body">${body}</div></div>`;
const addr = (txt, id) => `<span class="addr"${id ? ` id="${id}" data-ph="${esc(txt)}"` : ""}>${id ? "" : esc(txt)}</span>`;
const pop = (p, app) => `<div class="pop" data-on="${p}.signin" data-off="${p}.allowed"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><b class="app">WebCake — Đăng nhập</b></div>
  <div class="pbody stack">
    <div data-off="${p}.login"><h3>Đăng nhập WebCake</h3><div class="lbl">Email</div><div class="field">ban@email.com</div>
      <div class="lbl">Mật khẩu</div><div class="field">••••••••</div><div class="btn wide" id="${p}-login">Đăng nhập</div></div>
    <div data-on="${p}.login"><h3>Cho phép ${app} dùng ${esc(N)}?</h3><p class="sub">${app} sẽ làm việc với website của bạn khi bạn yêu cầu.</p>
      <div class="row"><span class="btn ghost">Từ chối</span><span class="btn" id="${p}-allow">Cho phép (Allow)</span></div></div>
  </div></div>`;
const field = (id, ph) => `<div class="field" id="${id}" data-ph="${esc(ph)}"></div>`;
const bars = `<div class="bars"><i style="width:80%"></i><i style="width:64%"></i><i style="width:72%"></i></div>`;
const card = (id, kicker, h1, sub, extra = "") => `<section class="scene card" id="s-${id}"><div><div class="kicker">${kicker}</div><h1>${h1}</h1><p class="big">${sub}</p>${extra}</div></section>`;

const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1280px;height:720px;overflow:hidden;background:#0b1220;color:#fff;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}
#head{position:absolute;left:56px;right:56px;top:18px;height:68px;display:flex;align-items:center;gap:22px}
#badge{flex:none;background:#FFD60A;color:#000;font-weight:800;font-size:26px;padding:10px 20px;border-radius:14px}
#act{font-size:30px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#view{position:absolute;left:0;top:100px;width:1280px;height:516px;overflow:hidden}
#zoom{position:absolute;inset:0;transform-origin:0 0}
.scene{position:absolute;inset:0;opacity:0;visibility:hidden}
.card{display:grid;place-items:center;text-align:center}
.card h1{font-size:64px;font-weight:800;line-height:1.15;margin:10px 0 18px}
.kicker{font-size:26px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#FFD60A}
.big{font-size:30px;color:#e8ecf2;max-width:1000px;margin:0 auto;line-height:1.35}
.pills{display:flex;gap:16px;justify-content:center;margin-top:28px}.pills span{border:2px solid #fff;border-radius:999px;padding:8px 22px;font-size:26px;font-weight:700}
.warn{margin:26px auto 0;max-width:1000px;border:3px solid #FFD60A;border-radius:16px;padding:18px 24px;font-size:27px;line-height:1.35;text-align:left;background:#151d2e}
.warn b{color:#FFD60A}
.quote{margin:22px auto 0;display:inline-block;background:#fff;color:#111;border-radius:18px;padding:18px 34px;font-size:40px;font-weight:800}
.tip{margin-top:22px;font-size:28px;color:#e8ecf2}
.win,.pop{position:absolute;background:#fff;color:#111;border-radius:16px;overflow:hidden;box-shadow:0 22px 60px rgba(0,0,0,.55)}
.win{left:80px;top:6px;width:1120px;height:504px}
.pop{left:370px;top:40px;width:560px;border:2px solid #111}
.bar{height:48px;background:#e3e6ea;display:flex;align-items:center;gap:14px;padding:0 18px;border-bottom:1px solid #b9c0c8}
.dots{display:flex;gap:8px}.dots i{width:13px;height:13px;border-radius:50%;background:#7d858f;display:block}
.app{font-weight:800;font-size:20px}
.addr{flex:1;background:#fff;border:1px solid #9aa2ac;border-radius:10px;height:32px;display:flex;align-items:center;padding:0 14px;font-size:18px;color:#222;white-space:nowrap}
.body{position:absolute;top:48px;left:0;right:0;bottom:0;display:flex}
.side{width:230px;flex:none;background:#f1f3f5;border-right:1px solid #d0d5db;padding:18px 14px;display:flex;flex-direction:column;gap:6px;font-size:19px}
.side .it{padding:10px 12px;border-radius:10px;align-self:flex-start}.side .cur{background:#dde1e6;font-weight:700}.side .sp{flex:1}
.main{flex:1;position:relative;padding:28px 34px}
.layer{position:absolute;inset:0;padding:28px 34px;background:#fff}
h2{font-size:28px;font-weight:800}h3{font-size:24px;font-weight:800;margin-bottom:6px}
.sub{font-size:18px;color:#333;margin-top:6px;line-height:1.4}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#111;color:#fff;font-weight:700;font-size:19px;padding:11px 20px;border-radius:11px;white-space:nowrap}
.btn.ghost{background:#fff;color:#111;border:2px solid #111}.btn.wide{display:flex;margin-top:22px}
.field{border:2px solid #555;border-radius:10px;height:46px;display:flex;align-items:center;padding:0 14px;font-size:18px;color:#111;white-space:nowrap;overflow:hidden;background:#fff}
.ph{color:#555}.caret{display:inline-block;width:2px;height:24px;background:#111;margin-left:1px;vertical-align:middle}
.lbl{font-size:17px;font-weight:700;margin:14px 0 6px}
.overlay{position:absolute;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center}
.dialog{width:620px;background:#fff;border-radius:16px;padding:24px 28px;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.row{display:flex;gap:12px;justify-content:flex-end;margin-top:20px}
.pbody{padding:26px 30px}
.stack{display:grid}.stack>*{grid-area:1/1}
.conn{margin-top:22px;border:2px solid #b9c0c8;border-radius:12px;padding:12px 18px;display:flex;align-items:center;gap:16px;font-size:19px}
.conn .grow{flex:1}.conn small{display:block;font-size:16px;color:#333}
.ok{font-weight:800;font-size:19px;padding:11px 4px;white-space:nowrap}
.tabs{width:190px;flex:none;border-right:1px solid #d0d5db;padding:22px 12px;display:flex;flex-direction:column;gap:4px;font-size:19px}
.tabs div{padding:9px 12px;border-radius:9px}
.bars i{display:block;height:16px;background:#dfe3e8;border-radius:8px;margin-top:14px}
.input{position:absolute;left:34px;right:34px;bottom:26px;height:56px;border-radius:16px}
.bubble{margin-left:auto;width:max-content;max-width:70%;background:#e8eaed;border-radius:16px;padding:12px 18px;font-size:19px;margin-top:22px}
.chip{display:inline-block;border:2px solid #111;border-radius:999px;padding:4px 14px;font-size:16px;font-weight:700;margin:18px 0 8px}
.mono{font-family:Menlo,Consolas,monospace}
.linkbox{margin-top:22px;display:flex;align-items:center;gap:14px;border:2px solid #111;border-radius:14px;padding:12px 12px 12px 20px;width:max-content}
.linkbox .mono{font-size:24px;font-weight:700}
.menu{position:absolute;right:34px;top:92px;width:340px;background:#fff;border:2px solid #111;border-radius:12px;padding:8px;font-size:19px;box-shadow:0 12px 30px rgba(0,0,0,.25)}
.menu div{padding:10px 12px;border-radius:8px}
.plus{position:absolute;right:34px;top:26px;width:52px;height:52px;font-size:30px;padding:0}
.notice{border:2px solid #555;border-radius:12px;padding:12px 16px;font-size:17px;line-height:1.4;margin-top:10px}
.tick{display:flex;align-items:center;gap:12px;font-size:19px;margin-top:16px;width:max-content;padding:4px}
.box{width:28px;height:28px;border:3px solid #111;border-radius:6px;display:grid;place-items:center;font-weight:900;font-size:20px}
.cli{position:absolute;left:34px;right:34px;bottom:22px;border:2px dashed #555;border-radius:12px;padding:10px 16px;font-size:16px;line-height:1.5;color:#222}
#ring{position:absolute;border:5px solid #FFD60A;border-radius:14px;box-shadow:0 0 0 2px #000,inset 0 0 0 2px #000;pointer-events:none}
#ripple{position:absolute;border:5px solid #FFD60A;border-radius:50%;box-shadow:0 0 0 2px #000}
#cursor{position:absolute;width:36px;height:36px;margin:-3px 0 0 -5px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
</style><body>
<div id="head"><span id="badge"></span><span id="act"></span></div>
<div id="view"><div id="zoom">
${card("title", "Hướng dẫn cài đặt", `Kết nối ${esc(N)}<br>với trợ lý AI của bạn`, "Dùng được với:", `<div class="pills"><span>Claude</span><span>ChatGPT</span><span>Gemini</span></div><p class="big" data-on="t.link" style="margin-top:30px;font-weight:700">Chỉ cần một đường link — không cần mã gì cả.</p>`)}
<section class="scene" id="s-guide">${win("Trang hướng dẫn", addr(host), `<div class="main" style="padding:40px 48px">
  <h2>Kết nối ${esc(N)} với trợ lý AI</h2><p class="sub">Bước đầu tiên: chép đường link dưới đây.</p>
  <div class="linkbox" id="p-linkbox"><span class="mono">${esc(P.link)}</span><span class="btn stack" id="p-copy"><span data-off="p.copied">⧉ Sao chép (Copy)</span><span data-on="p.copied">✓ Đã chép</span></span></div>
  <p class="sub" style="margin-top:28px">Sau đó dán vào Claude, ChatGPT hoặc Gemini — làm theo từng bước trong video.</p></div>`)}</section>
${card("card-claude", "Cách 1", "Claude", "Trên web claude.ai hoặc ứng dụng Claude trên máy tính")}
<section class="scene" id="s-claude">${win("Claude", addr("claude.ai"), `
  <div class="side"><div class="it" id="c-new">+ Đoạn chat mới</div><div class="it">Đoạn chat gần đây</div><div class="sp"></div><div class="it" id="c-settings">⚙ Settings (Cài đặt)</div></div>
  <div class="main"><h2 data-off="c.sent">Chào bạn! Hôm nay mình giúp gì?</h2>
    <div data-on="c.sent"><div class="bubble">Liệt kê các trang của tôi</div><div class="chip">✓ Đã dùng công cụ ${esc(N)}</div><p class="sub">Đây là các trang trên website của bạn:</p>${bars}</div>
    <div class="field input" id="c-input" data-ph="Nhắn cho Claude…"></div>
    <div class="layer" style="display:flex;padding:0" data-on="c.settings" data-off="c.chat">
      <div class="tabs"><div>General</div><div>Account</div><div id="c-tab-conn" style="font-weight:700">Connectors</div></div>
      <div class="main stack"><div data-off="c.conn"><h2>General</h2>${bars}</div>
        <div data-on="c.conn"><h2>Connectors</h2><p class="sub">Kết nối Claude với ứng dụng và công cụ khác.</p>
          <div style="margin-top:18px"><span class="btn ghost" id="c-add">+ Add custom connector</span></div>
          <div class="conn" data-on="c.added"><div class="grow"><b>${esc(N)}</b><small class="mono">${esc(P.link)}</small></div>
            <span class="stack" id="c-status"><span class="btn" id="c-connect" data-off="c.allowed">Connect</span><span class="ok" data-on="c.allowed">✓ Connected (Đã kết nối)</span></span></div></div></div></div>
  </div>
  <div class="overlay" data-on="c.dialog" data-off="c.added"><div class="dialog"><h3>Add custom connector</h3>
    <div class="lbl">Name</div>${field("c-name", "Ví dụ: WebCake")}<div class="lbl">Remote MCP server URL</div>${field("c-url", "https://…")}
    <div class="row"><span class="btn ghost">Cancel</span><span class="btn" id="c-addbtn">Add</span></div></div></div>`)}${pop("c", "Claude")}</section>
${card("card-chatgpt", "Cách 2", "ChatGPT", "Chỉ trên web chatgpt.com (máy tính) — ứng dụng điện thoại chưa làm được bước này")}
<section class="scene" id="s-chatgpt">${win("ChatGPT", addr("Nhập địa chỉ…", "g-addr"), `
  <div class="main" data-off="g.open" style="display:grid;place-items:center"><p class="sub">Thẻ mới</p></div>
  <div class="layer" style="display:flex;padding:0" data-on="g.open">
    <div class="side"><div class="it">+ Đoạn chat mới</div><div class="it cur">Plugins</div></div>
    <div class="main"><h2>Plugins</h2><p class="sub">Ứng dụng và công cụ bạn đã kết nối.</p><span class="btn plus" id="g-plus">+</span>
      <div class="conn" data-on="g.allowed" id="g-row"><div class="grow"><b>${esc(N)}</b><small class="mono">${esc(P.link)}</small></div><span class="ok">✓ Đã thêm (Added)</span></div>
      <div class="menu" data-on="g.menu" data-off="g.dialog"><div>Duyệt plugin</div><div id="g-custom" style="font-weight:700">Add custom MCP server</div></div></div></div>
  <div class="overlay" data-on="g.dialog" data-off="g.allowed"><div class="dialog"><h3>Add custom MCP server</h3>
    <div class="lbl">URL</div>${field("g-url", "https://…")}<div class="lbl">Authentication</div>
    <div class="field stack" id="g-auth" style="width:240px"><span class="ph" data-off="g.auth">Chọn… ▾</span><span data-on="g.auth"><b>OAuth</b> ▾</span></div>
    <div class="row"><span class="btn" id="g-connect">Connect</span></div></div></div>`)}${pop("g", "ChatGPT")}</section>
${card("card-gemini", "Cách 3", "Gemini", "gemini.google.com", `<div class="warn"><b>⚠ Lưu ý:</b> Google hiện chỉ mở “kết nối tùy chỉnh” cho một số tài khoản (tài khoản cá nhân, ở một số quốc gia).<div data-on="m.alt" style="margin-top:10px">Không thấy nút <b>“+ Custom”</b>? → Hãy dùng <b>Claude</b> hoặc <b>ChatGPT</b>.</div></div>`)}
<section class="scene" id="s-gemini">${win("Gemini", addr("gemini.google.com"), `
  <div class="side"><div class="it">+ Đoạn chat mới</div><div class="it" id="m-conn">Connectors</div></div>
  <div class="main stack" style="align-content:start">
    <div data-off="m.conn"><h2>Xin chào! Hôm nay bạn muốn làm gì?</h2><div class="field input" data-ph="Hỏi Gemini"><span class="ph">Hỏi Gemini</span></div></div>
    <div data-on="m.conn"><h2>Connectors</h2><p class="sub">Kết nối Gemini với ứng dụng và dịch vụ khác.</p><span class="btn ghost plus" style="width:auto;padding:0 18px;font-size:19px" id="m-custom">+ Custom</span>
      <div class="conn" data-on="m.allowed" id="m-row"><div class="grow"><b>${esc(N)}</b><small class="mono">${esc(P.link)}</small></div><span class="ok">✓ Connected (Đã kết nối)</span></div>
      <div class="cli mono" data-on="m.cli"><b>Dành cho người rành kỹ thuật — Gemini CLI:</b><br>gemini mcp add --transport http ${esc(P.slug)} ${esc(P.link)}<br>/mcp auth ${esc(P.slug)}</div></div>
  </div>
  <div class="overlay" data-on="m.dialog" data-off="m.allowed"><div class="dialog stack">
    <div data-off="m.next"><h3>Custom connector</h3><div class="lbl">URL</div>${field("m-url", "https://…")}<div class="row"><span class="btn" id="m-next">Next</span></div></div>
    <div data-on="m.next"><h3>Custom connector</h3><div class="notice"><b>Thông báo của Google</b> (tóm tắt): connector tùy chỉnh do bên thứ ba cung cấp. Chỉ kết nối dịch vụ bạn tin tưởng.</div>
      <div class="tick" id="m-tick"><span class="box stack"><span data-on="m.tick">✓</span></span>Tôi đã hiểu và đồng ý</div>
      <div class="row"><span class="btn" id="m-connect">Connect</span></div></div></div></div>`)}${pop("m", "Gemini")}</section>
${card("end", "Xong rồi!", "Giờ chỉ việc trò chuyện", "Câu đầu tiên nên hỏi trợ lý:", `<div data-on="e.q"><span class="quote">“Liệt kê các trang của tôi”</span></div><p class="tip" data-on="e.tip">Trợ lý xin phép dùng công cụ WebCake? → Bấm <b>“Cho phép” (Allow)</b>.</p>`)}
<div id="ring"></div><div id="ripple"></div>
<svg id="cursor" viewBox="0 0 24 24"><path d="M3 2 L3 19 L7.5 14.8 L10.6 21.5 L13.6 20.2 L10.6 13.6 L16.5 13.6 Z" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>
</div></div>
<script>
const BEATS=${JSON.stringify(BEATS)},FLAGS=${JSON.stringify(FLAGS)},MOVES=${JSON.stringify(MOVES)},CLICKS=${JSON.stringify(CLICKS)},RINGS=${JSON.stringify(RINGS)},TEXTS=${JSON.stringify(TEXTS)};
const $=(s)=>document.querySelector(s),view=$('#view'),zoomEl=$('#zoom'),ring=$('#ring'),rip=$('#ripple'),cur=$('#cursor');
const vr=view.getBoundingClientRect(),R={};
const rect=(s)=>R[s]||(R[s]=(()=>{const r=$(s).getBoundingClientRect();return{x:r.left-vr.left,y:r.top-vr.top,w:r.width,h:r.height,cx:r.left-vr.left+r.width/2,cy:r.top-vr.top+r.height/2}})());
[...MOVES,...RINGS,...CLICKS].forEach(m=>rect(m.sel));BEATS.forEach(b=>b.zoom&&rect(b.zoom[0]));
const HOME={cx:1000,cy:470};MOVES.forEach((m,i)=>{const p=MOVES[i-1];m.from=p&&p.scene===m.scene?rect(p.sel):HOME;m.to=rect(m.sel)});
const toggles=[...document.querySelectorAll('[data-on],[data-off]')].map(el=>({el,on:(el.dataset.on||'').split(' ').filter(Boolean),off:(el.dataset.off||'').split(' ').filter(Boolean)}));
const scenes={};document.querySelectorAll('.scene').forEach(s=>scenes[s.id.slice(2)]=s);
const fields={};TEXTS.forEach(x=>(fields[x.sel]||(fields[x.sel]=[])).push(x));
const cl=(x)=>Math.max(0,Math.min(1,x)),ease=(x)=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2),lerp=(a,b,p)=>a+(b-a)*p;
const ramp=(t,f,d=.3)=>FLAGS[f]===undefined?0:cl((t-FLAGS[f])/d);
window.render=function(t){
  const sig=[];let i=0;while(i<BEATS.length-1&&BEATS[i+1].t0<=t)i++;
  const b=BEATS[i];let j=i;while(j>0&&BEATS[j-1].scene===b.scene)j--;
  const sp=cl((t-BEATS[j].t0)/.4),prev=j>0?BEATS[j-1].scene:null;
  for(const k in scenes){const o=k===b.scene?(j===0?1:sp):k===prev?1-sp:0;scenes[k].style.opacity=o;scenes[k].style.visibility=o>0?'visible':'hidden';sig.push(o.toFixed(3))}
  if($('#badge').textContent!==b.badge)$('#badge').textContent=b.badge;
  if($('#act').textContent!==b.act)$('#act').textContent=b.act;sig.push(i);
  for(const g of toggles){let o=1;for(const f of g.on)o*=ramp(t,f);for(const f of g.off)o*=1-ramp(t,f);g.el.style.opacity=o;g.el.style.visibility=o>0?'visible':'hidden';sig.push(o.toFixed(3))}
  for(const s in fields){const el=$(s);const x=fields[s].filter(e=>e.a<=t).pop();let h='';
    if(!x)h='<span class="ph">'+el.dataset.ph+'</span>';
    else{const n=x.mode==='paste'?x.text.length:Math.min(x.text.length,Math.floor((t-x.a)*16));const typing=t<x.a+(x.mode==='paste'?0:x.text.length/16)+.7;
      h=x.text.slice(0,n).replace(/&/g,'&amp;').replace(/</g,'&lt;')+(typing?'<span class="caret"></span>':'');
      el.style.background=x.mode==='paste'&&t-x.a<.8?'#fff3b0':'';sig.push(n,typing,t-x.a<.8)}
    if(el.innerHTML!==h)el.innerHTML=h}
  const zb=(z)=>z?{k:z[1],x:rect(z[0]).cx,y:rect(z[0]).cy}:null;
  const z1=zb(b.zoom),z0=i>0?zb(BEATS[i-1].zoom):null,zp=ease((t-b.t0)/.7);
  const A=z0||{k:1,...(z1||{x:640,y:258})},Bz=z1||{k:1,x:A.x,y:A.y},Az=z0?A:{...A,x:Bz.x,y:Bz.y};
  const k=lerp(Az.k,Bz.k,zp),fx=lerp(Az.x,Bz.x,zp),fy=lerp(Az.y,Bz.y,zp);
  zoomEl.style.transform='translate('+(fx*(1-k))+'px,'+(fy*(1-k))+'px) scale('+k+')';sig.push(k.toFixed(4),fx.toFixed(1),fy.toFixed(1));
  const isApp=!!scenes[b.scene].querySelector('.win');
  let m=null;for(const x of MOVES)if(x.a<=t)m=x;let p=HOME;
  if(m&&m.scene===b.scene){const q=ease((t-m.a)/(m.b-m.a));p={cx:lerp(m.from.cx,m.to.cx,q),cy:lerp(m.from.cy,m.to.cy,q)}}
  const c=CLICKS.find(c=>t>=c.t&&t-c.t<.6),press=CLICKS.some(c=>t>=c.t-.05&&t-c.t<.12);
  cur.style.left=p.cx+'px';cur.style.top=p.cy+'px';cur.style.transform=press?'scale(.85)':'';cur.style.opacity=isApp?(j===i?sp:1):0;
  sig.push(p.cx.toFixed(1),p.cy.toFixed(1),press,isApp);
  if(c){const q=(t-c.t)/.6,r=14+44*q,o=rect(c.sel);Object.assign(rip.style,{left:o.cx-r+'px',top:o.cy-r+'px',width:2*r+'px',height:2*r+'px',opacity:1-q});sig.push(q.toFixed(3))}else rip.style.opacity=0;
  const rg=RINGS.find(r=>t>=r.a&&t<r.b);
  if(rg){const o=rect(rg.sel),a=Math.min(cl((t-rg.a)/.25),cl((rg.b-t)/.25));Object.assign(ring.style,{left:o.x-4+'px',top:o.y-4+'px',width:o.w+8+'px',height:o.h+8+'px',opacity:a});sig.push(rg.sel,a.toFixed(3))}else ring.style.opacity=0;
  return sig.join('|');
};
</script></body></html>`;
writeFileSync(join(WORK, "deck.html"), html);

// ---------- subtitles + chapters ----------
const ts = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
// two balanced lines: break at the space nearest the middle
const wrap = (s) => { if (s.length <= 50) return s; const m = s.length / 2; let k = -1; for (let i = 0; i < s.length; i++) if (s[i] === " " && (k < 0 || Math.abs(i - m) < Math.abs(k - m))) k = i; return s.slice(0, k) + "\n" + s.slice(k + 1); };
const cues = (key) => "WEBVTT\n\n" + beats.map((b, i) => `${i + 1}\n${ts(b.t0 + LEAD)} --> ${ts(Math.min(b.t0 + LEAD + b.d + 0.3, b.t0 + b.dur))}\n${wrap(b[key])}\n`).join("\n");
writeFileSync(join(OUT, "captions.vi.vtt"), cues("cap"));
writeFileSync(join(OUT, "captions.en.vtt"), cues("en"));
const chs = beats.filter((b, i) => i === 0 || b.ch !== beats[i - 1].ch);
writeFileSync(join(OUT, "chapters.vi.vtt"), "WEBVTT\n\n" + chs.map((b, i) => `${i + 1}\n${ts(i ? b.t0 : 0)} --> ${ts(chs[i + 1]?.t0 ?? T)}\n${b.ch}\n`).join("\n"));

// ---------- narration track (one WAV on the same clock) ----------
const pcm = Buffer.alloc(Math.ceil(T * SR) * 2);
for (const b of beats) b.pcm.copy(pcm, Math.round((b.t0 + LEAD) * SR) * 2);
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write("WAVEfmt ", 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20);
hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
hdr.write("data", 36); hdr.writeUInt32LE(pcm.length, 40);
writeFileSync(join(WORK, "narration.wav"), Buffer.concat([hdr, pcm]));

// ---------- frames → mp4 ----------
const pw = await import("playwright-core").catch(() => import(process.env.PLAYWRIGHT_CORE || join(ROOT, "../webcake_cms_mcp/node_modules/playwright-core/index.mjs")));
const browser = await pw.chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await page.goto("file://" + join(WORK, "deck.html"));
await page.evaluate(() => document.fonts.ready);
const shot = async (tt, type = "png") => { await page.evaluate((x) => window.render(x), tt); return page.screenshot({ type, ...(type === "jpeg" && { quality: 88 }) }); };
writeFileSync(join(OUT, "poster.jpg"), await shot(1.4, "jpeg"));
if (args.includes("--stills")) {
  mkdirSync(join(WORK, "stills"), { recursive: true });
  for (const [i, b] of beats.entries()) writeFileSync(join(WORK, "stills", `${String(i + 1).padStart(2, "0")}.png`), await shot(b.t0 + b.dur - 0.1));
} else {
  const mp4 = join(OUT, "install-guide.mp4");
  const ff = spawn(FFMPEG, ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-i", join(WORK, "narration.wav"),
    "-c:v", "libx264", "-preset", "slow", "-crf", opt("crf", "24"), "-tune", "animation", "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", String(FPS * 2),
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "96k", "-ac", "1",
    "-t", T.toFixed(3), "-movflags", "+faststart", mp4 + ".tmp.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
  let last = "", buf;
  for (let f = 0, n = Math.ceil(T * FPS); f < n; f++) {
    const sig = await page.evaluate((x) => window.render(x), f / FPS);
    if (sig !== last || !buf) { buf = await page.screenshot({ type: "png" }); last = sig; }
    if (!ff.stdin.write(buf)) await once(ff.stdin, "drain");
    if (f % 300 === 0) process.stdout.write(`\rframe ${f}/${n}`);
  }
  ff.stdin.end();
  const [code] = await once(ff, "close");
  if (code) throw new Error("ffmpeg failed: " + code);
  renameSync(mp4 + ".tmp.mp4", mp4);
  console.log(`\n${mp4}`);
}
await browser.close();
console.log(`${P.name}: ${T.toFixed(1)} s, ${beats.length} beats`);
console.log(beats.map((b, i) => `${String(i + 1).padStart(2)} ${b.t0.toFixed(1).padStart(6)}s  ${b.badge.padEnd(20)} ${b.cap}`).join("\n"));
