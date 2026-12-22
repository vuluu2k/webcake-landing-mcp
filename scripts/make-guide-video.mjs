#!/usr/bin/env node
// Narrated install videos (vi) for the guide page, two per product:
//   install-guide.mp4  "Kết nối bằng đường link"  — Claude web/desktop, ChatGPT, Gemini, Claude Code
//   install-npx.mp4    "Cài bằng một lệnh (npx)"  — Terminal → browser Connect → apps configured
// Same file in webcake_cms_mcp and webcake-landing-mcp; the product comes from package.json.
//
//   node scripts/make-guide-video.mjs [--only guide|npx] [--work DIR] [--stills] [--crf 20] [--scale 1.5]
//        [--voice-id ID --model eleven_v4] [--probe-voices]
//
// Voice: ElevenLabs when ELEVENLABS_API_KEY or ~/.config/elevenlabs.key exists (never printed),
// else macOS `say -v Linh` as a placeholder. Clips are cached per provider+voice+model+text in
// the work dir, so a re-render only pays for changed lines.
// Needs ffmpeg, Google Chrome and playwright-core (this repo's node_modules, or
// PLAYWRIGHT_CORE=/abs/path/index.mjs, or the sibling webcake_cms_mcp checkout).
// Every frame is a pure function of time (window.render(t)), no CSS animation, so frames are
// exact and the narration clips sit on the same clock.

import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { once } from "node:events";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).name;
const OUT = resolve(ROOT, opt("out", "assets/guide"));
const WORK = resolve(opt("work", join(tmpdir(), "webcake-guide-video")));
const FFMPEG = process.env.FFMPEG || "/opt/homebrew/bin/ffmpeg";
const FPS = 30, SR = 48000, LEAD = 0.3, TAIL = 0.45, MIN_BEAT = 2.6;
mkdirSync(OUT, { recursive: true }); mkdirSync(join(WORK, "tts"), { recursive: true });

// ---------- the product (real strings: builderx_spa i18n mcp.*, src/install.ts, src/auth/login.ts) ----------
const HOME_DIR = "/Users/minhanh";
const PRODUCTS = {
  "webcake-storefront-mcp": {
    name: "WebCake Storefront", ask: "Tạo trang sản phẩm mới cho cửa hàng của mình", tag: "Quản lý trang, sản phẩm và đơn hàng chỉ bằng lời nói.", link: "https://store.toolvn.io.vn/mcp", slug: "webcake-storefront",
    consent: { path: "mcp-storefront", title: "Kết nối WebCake Storefront MCP",
      desc: "Cho phép trợ lý AI (Claude, Cursor, Windsurf…) <b>đọc dữ liệu và tạo/sửa trang</b> trên website của bạn bằng tài khoản hiện tại.",
      scopes: ["Đọc và chỉnh sửa trang, sản phẩm, đơn hàng…", "Truy cập với tài khoản đang đăng nhập"],
      hint: "Cửa sổ này được mở bởi lệnh <code>webcake-storefront-mcp login</code> trên máy bạn." },
    success: ["Connected to WebCake", "Your storefront account is linked. You can close this tab now."],
    pages: ["Trang chủ", "Sản phẩm", "Giới thiệu", "Liên hệ"],
    out1: [["", ""], ["m", "  WebCake Storefront MCP — installer"], ["g", "  Build sites, pages, products & orders on WebCake from a prompt."],
      ["", "  <c>›</c> Opening your browser to log in…"], ["", "Opening your browser to connect (log in to WebCake there if prompted):"],
      ["", "  https://webcake.io/mcp-storefront?redirect_uri=http%3A%2F%2F127.0.0.1%3A52814%2Fcallback&state=7c1e0b9f4a2d6e8b3c5f1a7d9e2b4c6a"]],
    out2: [["", ""], ["", "✓ Connected. Token + session saved to local config (api https://api.storefront.webcake.io)."], ["", ""],
      ["b", "Writing config <g>(launch: npx -y webcake-storefront-mcp)</g>"],
      ["", "  <c>›</c> Claude Desktop…"], ["", `  <k>✓</k> Claude Desktop configured (${HOME_DIR}/Library/Application Support/Claude/claude_desktop_config.json)`],
      ["", "  <y>!</y> Restart Claude Desktop to load the server."], ["", "  <c>›</c> Claude Code…"],
      ["", "Added stdio MCP server webcake-storefront with command: npx -y webcake-storefront-mcp to user config"],
      ["", `File modified: ${HOME_DIR}/.claude.json`], ["", "  <k>✓</k> Claude Code configured via CLI — verify: claude mcp list"],
      ["", "  <c>›</c> Cursor…"], ["", `  <k>✓</k> Cursor configured (${HOME_DIR}/.cursor/mcp.json)`], ["", ""],
      ["k", "  ✓ Done."], ["g", "  Environment : prod"], ["g", "  Auth        : browser login (saved to local config)"],
      ["g", "  Token saved to local config (not written into IDE files)."], ["c", "  Restart your IDE, then ask the AI to build a storefront page."]],
  },
  "webcake-landing-mcp": {
    name: "WebCake Landing", ask: "Dựng landing page khuyến mãi cuối năm cho mình", tag: "Dựng landing page Webcake chỉ bằng lời nói.", link: "https://mcp.toolvn.io.vn/mcp", slug: "webcake-landing",
    consent: { path: "mcp-connect", title: "Kết nối Webcake Landing MCP",
      desc: "Cho phép công cụ AI này dùng tài khoản Webcake của bạn để <b>tạo và chỉnh sửa Landing Page</b>?",
      scopes: ["Tạo và chỉnh sửa landing page", "Truy cập với tài khoản hiện tại của bạn"],
      hint: "Token chỉ được gửi tới máy của bạn (127.0.0.1 / localhost) hoặc host connector Webcake chính thức." },
    success: ["Connected to Webcake", "Your account is linked. You can close this tab now."],
    pages: ["Khuyến mãi cuối năm", "Ra mắt sản phẩm mới", "Đăng ký tư vấn"],
    out1: [["", ""], ["cb", "Webcake Landing MCP — installer"], ["g", "Build & edit Webcake landing pages from a prompt."],
      ["", "  <c>›</c> Connecting to https://webcake.io …"], ["", "Opening your browser to connect to Webcake (log in there if prompted):"],
      ["", "  https://webcake.io/mcp-connect?redirect_uri=http%3A%2F%2F127.0.0.1%3A52814%2Fcallback&state=7c1e0b9f4a2d6e8b3c5f1a7d9e2b4c6a"]],
    out2: [["", ""], ["", `✓ Connected. Token saved to ${HOME_DIR}/.webcake-landing-mcp/auth.json (api https://api.webcake.io).`], ["", ""],
      ["b", "Writing config <g>(launch: npx -y webcake-landing-mcp)</g>"],
      ["", "  <c>›</c> Claude Desktop…"], ["", `  <k>✓</k> Claude Desktop configured (${HOME_DIR}/Library/Application Support/Claude/claude_desktop_config.json)`],
      ["", "  <y>!</y> Restart Claude Desktop to load the server."], ["", "  <c>›</c> Claude Code…"],
      ["", "Added stdio MCP server webcake-landing with command: npx -y webcake-landing-mcp to user config"],
      ["", `File modified: ${HOME_DIR}/.claude.json`], ["", "  <k>✓</k> Claude Code configured via CLI — verify: claude mcp list"],
      ["", "  <c>›</c> Cursor…"], ["", `  <k>✓</k> Cursor configured (${HOME_DIR}/.cursor/mcp.json)`], ["", ""],
      ["k", "✓ Done."], ["g", "  Environment : prod  (api https://api.webcake.io)"], ["g", "  Auth        : browser login (saved to auth.json)"],
      ["", "  Restart your IDE, then ask the AI: “Build a Webcake landing page”."]],
  },
};
const P = PRODUCTS[pkg];
if (!P) throw new Error(`no product preset for package ${pkg}`);
const N = P.name, host = new URL(P.link).host;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- voice ----------
const KEY = process.env.ELEVENLABS_API_KEY || (existsSync(join(homedir(), ".config/elevenlabs.key")) ? readFileSync(join(homedir(), ".config/elevenlabs.key"), "utf8").trim() : "");
const VOICE = opt("voice-id", process.env.ELEVENLABS_VOICE_ID || "");
const MODEL = opt("model", "eleven_v4");
const SETTINGS = { stability: 0.4, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true, speed: 0.95 };
const USE_11 = !!(KEY && VOICE) && !args.includes("--say");
let charsSpent = 0;
async function eleven(text, voice = VOICE, model = MODEL) {
  const body = { text, model_id: model, voice_settings: SETTINGS, ...(model.startsWith("eleven_multilingual_v2") ? {} : { language_code: "vi" }) };
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST", headers: { "xi-api-key": KEY, "content-type": "application/json", accept: "audio/mpeg" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  charsSpent += text.length;
  return Buffer.from(await r.arrayBuffer());
}
const trim = "silenceremove=start_periods=1:start_threshold=-50dB";
const toPcm = (file) => execFileSync(FFMPEG, ["-v", "error", "-i", file, "-af", `${trim},areverse,${trim},areverse`, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 });
async function clip(text) {
  const id = USE_11 ? `11|${VOICE}|${MODEL}|${JSON.stringify(SETTINGS)}|${text}` : `say|Linh|${text}`;
  const f = join(WORK, "tts", createHash("sha1").update(id).digest("hex").slice(0, 16));
  if (!existsSync(f + ".pcm")) {
    if (USE_11) writeFileSync(f + ".mp3", await eleven(text)); else execFileSync("say", ["-v", "Linh", "-o", f + ".aiff", text]);
    writeFileSync(f + ".tmp", toPcm(f + (USE_11 ? ".mp3" : ".aiff"))); renameSync(f + ".tmp", f + ".pcm");
  }
  return readFileSync(f + ".pcm");
}

if (args.includes("--probe-voices")) {
  // Lists Vietnamese female voices (yours + the shared library) and voices one line with up to 3 of them.
  if (!KEY) throw new Error("no ElevenLabs key: set ELEVENLABS_API_KEY or write ~/.config/elevenlabs.key");
  const get = async (u) => { const r = await fetch(u, { headers: { "xi-api-key": KEY } }); if (!r.ok) throw new Error(`${u} → ${r.status}`); return r.json(); };
  const models = (await get("https://api.elevenlabs.io/v1/models")).filter((m) => m.can_do_text_to_speech && (m.languages || []).some((l) => l.language_id === "vi"));
  console.log("models with Vietnamese:", models.map((m) => m.model_id).join(", "));
  const shared = await get("https://api.elevenlabs.io/v1/shared-voices?page_size=30&language=vi&gender=female&sort=usage_character_count_1y");
  for (const v of shared.voices || []) console.log(`shared ${v.voice_id} ${v.public_owner_id} | ${v.name} | ${v.age} ${v.accent} | ${v.use_case} | ${(v.descriptive || "")} | ${(v.description || "").slice(0, 90).replace(/\s+/g, " ")}`);
  const mine = await get("https://api.elevenlabs.io/v2/voices?page_size=100");
  for (const v of mine.voices || []) if ((v.labels?.gender || "") === "female") console.log(`mine   ${v.voice_id} | ${v.name} | ${JSON.stringify(v.labels)} | langs ${(v.verified_languages || []).map((l) => l.language).join(",")}`);
  const ids = (opt("try", "") || "").split(",").filter(Boolean);
  for (const id of ids) {
    const f = join(WORK, `probe-${id}.mp3`);
    if (!existsSync(f)) writeFileSync(f, await eleven("Chào bạn nha! Giờ mình bấm vào đây, dán đường link vào là xong rồi đó.", id));
    const d = toPcm(f).length / 2 / SR;
    console.log(`probe ${id}: ${d.toFixed(2)} s → ${f}`);
  }
  console.log(`characters spent: ${charsSpent}`);
  process.exit(0);
}

// ---------- page pieces (realistic macOS + browser chrome; app names as plain text, no logos) ----------
const LOCK = `<svg class="lock" viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7" rx="1.6"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none"/></svg>`;
const lights = `<span class="lights"><i class="r"></i><i class="y"></i><i class="g"></i></span>`;
const browser = (id, box, tab, url, body, cls = "") => `<div class="mwin browser ${cls}" id="${id}" style="${box}">
  <div class="tabstrip">${lights}<span class="tab on"><span class="fav"></span><span class="tt">${tab}</span><span class="tx">×</span></span><span class="tabplus">+</span></div>
  <div class="toolbar"><span class="navb">‹</span><span class="navb dim">›</span><span class="navb">↻</span><span class="url">${LOCK}<span class="u">${url}</span></span><span class="avatar sm">MA</span></div>
  <div class="page">${body}</div></div>`;
const appwin = (id, box, title, body, cls = "") => `<div class="mwin app ${cls}" id="${id}" style="${box}"><div class="titlebar">${lights}<span class="ttl">${title}</span></div><div class="page">${body}</div></div>`;
const terminal = (id, box, body) => `<div class="mwin term" id="${id}" style="${box}"><div class="titlebar dark">${lights}<span class="ttl">minhanh — -zsh — 112×30</span></div><div class="tbody">${body}</div></div>`;
const field = (id, ph, cls = "") => `<div class="field ${cls}" id="${id}" data-ph="${esc(ph)}"></div>`;
const toggle = (on, attrs = "") => `<span class="tog ${on ? "on" : ""}" ${attrs}><i></i></span>`;
const out = (lines) => lines.map(([c, s]) => `<div class="ln ${c}">${(s || "&nbsp;").replace(/<(\/?)([ckymgb])>/g, (m, cl, t) => (cl ? "</span>" : `<span class="${t}">`))}</div>`).join("");
const ICON_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" fill=\"none\"><path d=\"M0 16C0 8.598 0 4.89699 2.23049 2.54229C2.33157 2.43558 2.43552 2.33163 2.54223 2.23055C4.89692 6.10352e-05 8.59793 6.10352e-05 16 6.10352e-05C23.402 6.10352e-05 27.103 6.10352e-05 29.4577 2.23055C29.5644 2.33163 29.6683 2.43558 29.7694 2.54229C31.9999 4.89699 31.9999 8.598 31.9999 16C31.9999 23.402 31.9999 27.103 29.7694 29.4577C29.6683 29.5645 29.5644 29.6684 29.4577 29.7695C27.103 32 23.402 32 16 32C8.59793 32 4.89692 32 2.54223 29.7695C2.43552 29.6684 2.33157 29.5645 2.23049 29.4577C0 27.103 0 23.402 0 16Z\" fill=\"url(#wc_grad)\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M14.3011 11.3523C14.395 12.3191 14.4157 12.0816 15.0571 13.6768C15.0571 21.9423 13.5334 16.5399 12.2589 13.6732C11.4363 11.7505 10.7943 9.30526 8.74858 9.1988C7.57201 9.1623 6.51244 9.98392 6.47107 11.062C6.44377 11.4475 6.49804 11.8319 6.64075 12.191C7.2016 13.6024 8.65083 17.1402 8.92789 17.7945C9.36942 18.8396 9.77116 19.8691 10.1854 20.8761C10.6124 21.9109 11.0522 22.8274 12.5529 22.8274H12.8564C13.9412 22.8274 15.026 21.8587 15.4402 21.1763C16.0707 20.1346 15.8417 17.4106 16.1743 16.3166C16.2961 16.756 17.7389 20.1485 17.9731 20.6986C18.3873 21.6795 18.8071 22.8271 20.23 22.8271H20.686C21.8473 22.8271 22.8155 21.7767 22.8155 20.6483V20.5753C22.7647 19.951 20.713 15.1116 20.3587 14.2785C19.9081 13.2212 19.5137 12.2125 19.0666 11.1569C18.6251 10.1118 18.1725 9.17255 16.6572 9.17255H16.4281C15.2651 9.17255 14.3004 10.209 14.3004 11.3513L14.3011 11.3523Z\" fill=\"white\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M23.4118 9.17242C22.2193 9.17242 21.252 10.1378 21.252 11.3277C21.252 12.5177 22.2193 13.4818 23.4118 13.4818C24.6042 13.4818 25.5703 12.5177 25.5703 11.3277C25.5703 10.1378 24.6042 9.17242 23.4118 9.17242Z\" fill=\"#FFD591\"/><defs><linearGradient id=\"wc_grad\" x1=\"16\" y1=\"0\" x2=\"16\" y2=\"32\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#3FBB57\"/><stop offset=\"1\" stop-color=\"#108B67\"/></linearGradient></defs></svg>";
// ---------- brand scenes: title (= the poster), chapter cards, end ----------
// Webcake brand: green #3FBB57 → #108B67, peach #FFD591, the official icon (src/branding.ts ICON_SVG).
// Entrance = data-in="delay" → opacity + slide as a function of the scene's local time (render()); data-type types a string.
const icon = (id) => ICON_SVG.replaceAll("wc_grad", `wc_${id}`);
const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const chips = (list, d0) => `<div class="chips">${list.map((c, i) => `<span class="chip" data-in="${(d0 + i * 0.07).toFixed(2)}"><i></i>${c}</span>`).join("")}</div>`;
const artChat = () => `<div class="art">
  <div class="chatp" data-in="0.25"><div class="ch-h"><i></i><b></b></div>
    <div class="bub me" data-in="0.4">${esc(P.ask)}</div>
    <div class="bub ai" data-in="0.55"><b></b><b class="s"></b><span class="tdots"><i></i><i></i><i></i></span></div>
    <div class="ch-in"><span>Nhắn cho trợ lý…</span><em>↑</em></div></div>
  <svg class="arrow" data-in="0.62" viewBox="0 0 70 50" fill="none" stroke="#FFD591" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 38C16 10 40 8 60 24"/><path d="M48 21l13 4-5 12"/></svg>
  <div class="pagep" data-in="0.45"><div class="pg-h"><i></i><i></i><i></i></div>
    <div class="pg-hero" data-in="0.7"><b></b><b class="s"></b><span></span></div>
    <div class="pg-row"><div data-in="0.82"><b></b><b class="s"></b></div><div data-in="0.9"><b></b><b class="s"></b></div></div>
    <div class="pg-ln" data-in="0.95"></div><div class="pg-ln s" data-in="1"></div></div>
  <span class="pdot" data-in="1.05"></span></div>`;
const artTerm = () => `<div class="art"><div class="termp" data-in="0.25"><div class="tp-h"><span class="lights"><i class="r"></i><i class="y"></i><i class="g"></i></span><em>Terminal</em></div>
  <div class="tp-b"><div class="tl"><span class="pr">~ %</span> <span data-type="npx -y ${esc(pkg)}" data-d="0.4"></span></div>
  <div class="tl ok" data-in="0.7"><u>✓</u> Đã kết nối tài khoản WebCake</div>
  <div class="tl ok" data-in="0.8"><u>✓</u> Đã cài vào Claude</div>
  <div class="tl ok" data-in="0.9"><u>✓</u> Đã cài vào Cursor</div>
  <div class="tl ok" data-in="1.0"><u>✓</u> Đã cài vào VS Code</div></div></div>
  <span class="pdot" data-in="1.0"></span></div>`;
const card = (id, kicker, h1, sub, extra = "", o = {}) => {
  if (id === "title") return `<section class="scene card hero" id="s-title"><div class="hcol">
  <div class="brand" data-in="0"><span class="logo">${icon("t")}</span><span class="bn">${esc(N)} <b>MCP</b></span></div>
  <div class="kicker" data-in="0.1">${kicker}</div>
  <h1 data-in="0.2">${h1}</h1>
  <p class="big" data-in="0.32">${sub}</p>
  ${chips(o.chips || [], 0.42)}${extra}</div>${o.art === "term" ? artTerm() : artChat()}</section>`;
  const n = (kicker.match(/Cách (\d)/) || [])[1];
  const mark = id === "end" ? `<div class="endmark" data-in="0">${CHECK}</div><span class="cf c1" data-in="0.3"></span><span class="cf c2" data-in="0.4"></span><span class="cf c3" data-in="0.5"></span><span class="cf c4" data-in="0.35"></span><span class="cf c5" data-in="0.45"></span>`
    : `<div class="steprow" data-in="0"><span class="logo sm">${icon("c" + id)}</span>${n ? `<span class="dots">${[1, 2, 3, 4].map((k) => `<i${k == n ? ' class="on"' : ""}></i>`).join("")}</span>` : ""}</div>${n ? `<div class="ghost">${n}</div>` : ""}`;
  return `<section class="scene card" id="s-${id}"><div class="glass">${mark}<div class="kicker" data-in="0.08">${kicker}</div><h1 data-in="0.16"><span class="hl">${h1}</span></h1><p class="big" data-in="0.28">${sub}</p>${extra}</div></section>`;
};

// The WebCake consent page (builderx_spa McpStorefront.vue / McpConnect.vue), logged out → logged in.
const consent = (p, loggedIn) => `<div class="wc-page"><div class="wc-card" id="${p}-card">
  <div class="wc-logo"><svg viewBox="0 0 24 24"><path d="M13 2 4.5 12.5h6L11 22l8.5-10.5h-6L13 2Z"/></svg></div>
  <h2>${P.consent.title}</h2><p class="wc-desc">${P.consent.desc}</p>
  <div class="stack">${loggedIn ? "" : `<div data-off="${p}.wl"><span class="wc-btn" id="${p}-wlogin">Đăng nhập</span></div>`}
    <div ${loggedIn ? "" : `data-on="${p}.wl"`}><ul class="wc-scopes">${P.consent.scopes.map((s) => `<li>✓ ${s}</li>`).join("")}</ul><span class="wc-btn" id="${p}-wconnect">Kết nối</span></div></div>
  <p class="wc-hint">${P.consent.hint}</p></div></div>`;
const popup = (p, loggedIn, cls = "") => `<div class="pop ${cls}" data-on="${p}.pop" data-off="${p}.done">${browser(p + "-pw", "left:0;top:0;width:640px;height:440px", "WebCake", `webcake.io/${P.consent.path}?redirect_uri=…`, consent(p, loggedIn))}</div>`;
const sidebarChats = (titles) => `<div class="sec">Gần đây</div>${titles.map((t) => `<div class="it chat">${t}</div>`).join("")}`;
const answer = `<p>Website của bạn đang có ${P.pages.length} trang:</p><ul>${P.pages.map((x) => `<li>${x}</li>`).join("")}</ul>`;

const BOX = "left:0;top:0;width:1280px;height:720px";
// Real recorded frames (captured in a real Chrome, personal data masked; --real <dir>, default WORK/real).
// One <img> per state, toggled by flags like the mock UI; .hot = invisible click targets in image pixels,
// .wipe = the filled frame revealed left→right over a field (typing), .blur = hides another connector's name.
const REAL = resolve(opt("real", join(WORK, "real")));
const LANDING = pkg === "webcake-landing-mcp";
const RBOX = "left:0;top:0;width:1280px;height:720px";
const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;
const at4 = ([x, y, w, h], W, H) => `left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)}`;
const src = (f) => pathToFileURL(join(REAL, `${f}.png`)).href;
const shot = (f, [W, H], bg, on, off, inner = "") => `<div class="sfull" style="background:${bg}"${on ? ` data-on="${on}"` : ""}${off ? ` data-off="${off}"` : ""}><div class="shot" style="aspect-ratio:${W}/${H}"><img src="${src(f)}">${inner}</div></div>`;
const hot = (id, box, W, H) => `<i class="hot" id="${id}" style="${at4(box, W, H)}"></i>`;
const wipe = (id, f, [x, y, w, h], W, H) => `<img class="wipe" id="${id}" src="${src(f)}" data-box="${[x / W, y / H, (x + w) / W, (y + h) / H].map((v) => (v * 100).toFixed(3)).join(",")}">`;
const blur = (box, W, H) => `<i class="blur" style="${at4(box, W, H)}"></i>`;
const stackSpans = (items) => `<span class="stack">${items.map(([txt, on, off]) => `<span${on ? ` data-on="${on}"` : ""}${off ? ` data-off="${off}"` : ""}>${txt}</span>`).join("")}</span>`;
const S1 = [1280, 677], S2 = [1423, 753], S3 = [1512, 805];
const WEBURL = `webcake.io/${P.consent.path}?redirect_uri=…`;
const pw = await import("playwright-core").catch(() => import(process.env.PLAYWRIGHT_CORE || join(ROOT, "../webcake_cms_mcp/node_modules/playwright-core/index.mjs")));
const browserApp = await pw.chromium.launch({ channel: "chrome" });

// The opening "copy the link" beat shows the REAL guide page: dist/web-guide.js served locally (with
// /guide/* assets), captured before and after pressing its own copy button. Run `npm run build` first.
const GPS = [1280, 600];
const GP = await (async () => {
  const { guideHtml } = await import(pathToFileURL(join(ROOT, "dist/web-guide.js")).href);
  const { serveGuideAsset } = await import(pathToFileURL(join(ROOT, "dist/guide-video.js")).href);
  const html = guideHtml(new URL(P.link).origin, "vi");
  const http = await import("node:http");
  const srv = http.createServer((q, r) => { if (!serveGuideAsset(q, r, (q.url || "").split("?")[0])) { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(html); } }).listen(0, "127.0.0.1");
  await once(srv, "listening");
  const ctx = await browserApp.newContext({ viewport: { width: GPS[0], height: GPS[1] }, deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"], reducedMotion: "reduce" });
  const pg = await ctx.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.evaluate(() => document.fonts.ready);
  const rect = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
  await pg.evaluate(() => {
    const vis = (e) => e && e.getClientRects().length > 0;
    const box = [...document.querySelectorAll(".urlbox, pre.url")].find(vis);
    const li = box.closest("li") || box.parentElement;
    const btn = [...li.querySelectorAll("button")].find((b) => vis(b) && /copy|chép/i.test(b.textContent + (b.getAttribute("aria-label") || "")));
    li.id = "__li"; btn.id = "__copy";
    window.scrollTo(0, li.getBoundingClientRect().top + scrollY - innerHeight * 0.3);
  });
  await pg.waitForTimeout(600);
  const at = await pg.evaluate(`(${rect})(document.getElementById("__copy"))`), li = await pg.evaluate(`(${rect})(document.getElementById("__li"))`);
  mkdirSync(REAL, { recursive: true });
  await pg.screenshot({ path: join(REAL, `gp0${LANDING ? "L" : ""}.png`) });
  await pg.click("#__copy"); await pg.waitForTimeout(400);
  await pg.screenshot({ path: join(REAL, `gp1${LANDING ? "L" : ""}.png`) });
  await ctx.close(); srv.close();
  return { btn: at, li };
})();
const SCENES_GUIDE = `
${card("title", "Hướng dẫn kết nối", `Kết nối<br><span class="hl">${esc(N)}</span><br>với trợ lý AI`, P.tag, `<p class="big strong" data-on="t.link">Chỉ cần một đường link — không cần mã gì cả.</p>`, { art: "chat", chips: ["Claude", "ChatGPT", "Gemini", "Claude Code"] })}
<section class="scene" id="s-guide">${browser("p-win", RBOX, `${esc(N)} MCP`, host, `
  ${shot(LANDING ? "gp0L" : "gp0", GPS, "#fff", "", "p.copied", hot("p-copy", GP.btn, ...GPS) + hot("p-linkbox", GP.li, ...GPS))}
  ${shot(LANDING ? "gp1L" : "gp1", GPS, "#fff", "p.copied", "")}`)}</section>
${card("card-claude", "Cách 1", "Claude", "Trên web claude.ai hoặc ứng dụng Claude trên máy tính")}
<section class="scene" id="s-claude">${browser("c-win", BOX, "Claude", "claude.ai/new", `
  <div class="cl">
    <div class="side warm"><div class="it strong">+ Đoạn chat mới</div><div class="it" id="c-new">✎ Đoạn chat</div><div class="it">▢ Dự án</div>
      ${sidebarChats(["Ý tưởng bài đăng cuối năm", "Mô tả sản phẩm áo len", "Kế hoạch khuyến mãi tháng 12", "Trả lời khách hỏi phí ship"])}<div class="grow"></div>
      <div class="user" id="c-user"><span class="avatar">MA</span><span><b>Minh Anh</b><small>minhanh@email.com</small></span></div></div>
    <div class="main">
      <div class="home" data-off="c.settings"><h1 class="serif">Chào buổi chiều, Minh Anh</h1><div class="composer"><span class="ph">Hôm nay mình giúp gì được bạn?</span><span class="cbar"><i>+</i><i>⚙</i><b>↑</b></span></div></div>
      <div class="layer" data-on="c.settings" data-off="c.chat"><h2 class="sttl">Settings (Cài đặt)</h2><div class="st">
        <div class="nav"><div>General</div><div>Profile</div><div>Privacy</div><div>Billing</div><div>Capabilities</div><div id="c-nav-conn" class="navc">Connectors</div></div>
        <div class="stack grow">
          <div data-off="c.conn"><div class="row2"><span>Giao diện</span><span class="sel">Sáng ▾</span></div><div class="row2"><span>Ngôn ngữ</span><span class="sel">Tiếng Việt ▾</span></div><div class="row2"><span>Gợi ý câu hỏi tiếp theo</span>${toggle(true)}</div></div>
          <div data-on="c.conn"><h3>Connectors</h3><p class="muted">Cho Claude dùng thêm ứng dụng và dịch vụ khác.</p>
            <div class="row2"><span class="ico">⌕</span><span class="grow">Tìm kiếm web<small>Có sẵn</small></span>${toggle(true)}</div>
            <div class="row2" id="c-row" data-on="c.added"><span class="ico">⛓</span><span class="grow">${esc(N)} <span class="tag">CUSTOM</span><small class="mono">${esc(P.link)}</small></span>
              <span class="stack" id="c-status"><span class="btn dark" id="c-connect" data-off="c.done">Connect</span><span class="okl" data-on="c.done">✓ Connected</span></span></div>
            <div style="margin-top:14px"><span class="btn ghost" id="c-add">+ Add custom connector</span></div></div>
        </div></div></div>
      <div class="layer chat" data-on="c.chat"><div class="msgs"><div data-on="c.sent"><div class="bubble">Liệt kê các trang của tôi</div>
        <div class="tool">▸ Đã dùng ${esc(N)}</div><div class="reply">${answer}</div></div></div>
        ${field("c-input", "Trả lời Claude…", "composer2")}</div>
      <div class="menu" data-on="c.menu" data-off="c.settings" style="left:12px;bottom:70px"><div class="muted small">minhanh@email.com</div><div id="c-msettings">⚙ Settings (Cài đặt)</div><div>Ngôn ngữ</div><div>Trợ giúp</div><div>Đăng xuất</div></div>
    </div>
    <div class="overlay" data-on="c.dialog" data-off="c.added"><div class="dialog" id="c-dialog"><h3>Add custom connector <span class="tag">BETA</span></h3><p class="muted small">Kết nối Claude với dịch vụ bên ngoài của bạn.</p>
      <div class="lbl">Name</div>${field("c-name", "Tên kết nối")}<div class="lbl">Remote MCP server URL</div>${field("c-url", "https://…")}
      <div class="muted small" style="margin-top:10px">Advanced settings ›</div><div class="rowb"><span class="btn ghost">Cancel</span><span class="btn dark" id="c-addbtn">Add</span></div></div></div>
  </div>`)}${popup("c", false)}</section>
${card("card-chatgpt", "Cách 2", "ChatGPT", "Chỉ trên web chatgpt.com (máy tính) — ứng dụng điện thoại chưa làm được bước này")}
<section class="scene" id="s-chatgpt">${browser("gx-win", RBOX,
  stackSpans([["Plugin | ChatGPT", "", "gx.web"], ["Webcake", "gx.web", "gx.list"], ["Plugin | ChatGPT", "gx.list", "gx.det"], [`${esc(N)} | ChatGPT Plugin`, "gx.det"]]),
  stackSpans([["chatgpt.com/plugins", "", "gx.web"], [WEBURL, "gx.web", "gx.list"], ["chatgpt.com/plugins", "gx.list", "gx.det"], ["chatgpt.com/plugins/plugin_…", "gx.det"]]), `
  ${shot("g01", S1, "#000", "", "gx.menu", hot("gx-them", [942, 60, 83, 36], ...S1) + hot("gx-v1", [560, 30, 500, 230], ...S1))}
  ${shot("g02c", S1, "#000", "gx.menu", "gx.dlg", hot("gx-add", [784, 186, 236, 32], ...S1) + hot("gx-v2", [560, 30, 500, 230], ...S1))}
  ${shot("g03", S2, "#000", "gx.dlg", "gx.tick", wipe("gw-name", LANDING ? "g04L" : "g04", [434, 160, 549, 39], ...S2) + wipe("gw-url", LANDING ? "g04L" : "g04", [434, 326, 549, 39], ...S2)
    + hot("gx-name", [434, 162, 549, 35], ...S2) + hot("gx-url", [434, 328, 549, 35], ...S2) + hot("gx-auth", [434, 403, 549, 36], ...S2) + hot("gx-tick", [445, 667, 28, 28], ...S2) + hot("gx-vf", [400, 120, 630, 340], ...S2) + hot("gx-vt", [400, 500, 630, 253], ...S2))}
  ${shot(LANDING ? "g05L" : "g05", S2, "#000", "gx.tick", "gx.card", hot("gx-create", [812, 709, 171, 36], ...S2) + hot("gx-vt2", [400, 500, 630, 253], ...S2))}
  ${shot("g06", S2, "#000", "gx.card", "gx.web", hot("gx-cont", [570, 440, 288, 44], ...S2) + hot("gx-vc", [500, 220, 430, 320], ...S2))}
  ${shot("g07g", S2, "#f4f8f6", "gx.web", "gx.list", hot("gx-kn", [537, 521, 354, 42], ...S2) + hot("gx-card", [505, 125, 418, 520], ...S2))}
  ${shot("g08", S2, "#000", "gx.list", "gx.det", blur([530, 595, 380, 62], ...S2) + blur([935, 595, 380, 62], ...S2) + hot("gx-entry", [538, 676, 360, 50], ...S2) + hot("gx-ve", [500, 520, 840, 233], ...S2))}
  ${shot("g09", S1, "#000", "gx.det", "", hot("gx-title", [276, 72, 290, 60], ...S1) + hot("gx-vd", [250, 40, 800, 330], ...S1))}`, "dark")}</section>
${card("card-gemini", "Cách 3", "Gemini", "gemini.google.com", `<div class="warn"><b>⚠ Lưu ý:</b> Google hiện chỉ mở mục “Connectors → + Custom” cho một số tài khoản.<div data-on="m.alt" style="margin-top:8px">Không thấy nút <b>“+ Custom”</b>? → Dùng <b>Claude</b> hoặc <b>ChatGPT</b>.</div></div>`)}
<section class="scene" id="s-gemini">${browser("mx-win", RBOX, "Google Gemini", stackSpans([["gemini.google.com/customize/connectors", "", "mx.dlg"], ["gemini.google.com/customize/connectors?mcp_url=…", "mx.dlg"]]), `
  ${shot("m01", S1, "#0f0f0f", "", "mx.dlg", blur([235, 500, 330, 60], ...S1) + hot("mx-custom", [814, 124, 101, 36], ...S1) + hot("mx-v1", [230, 90, 720, 330], ...S1))}
  ${shot("m02", S1, "#0a0a0a", "mx.dlg", "mx.con", wipe("mw-url", "m03", [391, 252, 502, 50], ...S1) + hot("mx-url", [391, 254, 502, 46], ...S1) + hot("mx-next", [830, 472, 72, 46], ...S1) + hot("mx-v2", [350, 140, 590, 410], ...S1))}
  ${shot("m04", S3, "#0a0a0a", "mx.con", "mx.tick", hot("mx-tick", [519, 679, 26, 26], ...S3) + hot("mx-vt", [480, 560, 560, 245], ...S3))}
  ${shot("m05", S3, "#0a0a0a", "mx.tick", "", hot("mx-connect", [924, 739, 86, 44], ...S3) + hot("mx-vt2", [480, 560, 560, 245], ...S3))}`, "dark")}</section>
${card("card-code", "Cách 4", "Claude Code", "Trong Terminal — một lệnh là xong")}
<section class="scene" id="s-code">${terminal("k-win", BOX, `<div class="stack tfill">
  <div data-off="k.tui" class="tscreen"><div class="ln"><span class="pr">~ %</span> <span class="field bare tcmd" id="k-cmd" data-ph=""></span></div>
    <div class="streamed" id="k-out1">${out([["", `Added HTTP MCP server ${P.slug} with URL: ${P.link} to local config`], ["", `File modified: ${HOME_DIR}/.claude.json [project: ${HOME_DIR}]`]])}</div>
    <div class="ln" data-on="k.p2"><span class="pr">~ %</span> <span class="field bare tcmd" id="k-cmd2" data-ph=""></span></div></div>
  <div data-on="k.tui" class="tscreen">
    <div class="tui-box"><span class="o">✻</span> Welcome to <b>Claude Code</b>!<br><span class="g">/help for help, /status for your current setup</span><br><span class="g">cwd: ${HOME_DIR}</span></div>
    <div class="tui-in">&gt; <span class="field bare tcmd" id="k-slash" data-ph=""></span></div>
    <div class="stack">
      <div data-on="k.menu" data-off="k.detail"><div class="ln b">Manage MCP servers</div><div class="ln g">1 server</div><div class="ln">&nbsp;</div><div class="ln hi" id="k-row">❯ ${P.slug} <span class="y">· △ needs authentication</span></div></div>
      <div data-on="k.detail"><div class="ln b">${P.slug} MCP Server</div><div class="ln">Status: <span class="y">△ needs authentication</span></div><div class="ln">URL: ${P.link}</div><div class="ln">&nbsp;</div>
        <div class="ln hi" id="k-auth">❯ 1. Authenticate</div><div class="ln">&nbsp;&nbsp;2. Disable</div>
        <div class="ln g" data-on="k.pop" data-off="k.done">Authenticating with ${P.slug}… A browser window will open.</div>
        <div class="ln k" id="k-ok" data-on="k.done">✓ Authentication successful. Connected to ${P.slug}.</div></div></div></div>
  </div>`)}${popup("k", true, "pr2")}</section>
${card("end", "Xong rồi!", "Giờ chỉ việc trò chuyện", "Câu đầu tiên nên hỏi trợ lý:", `<div data-on="e.q"><span class="quote">“Liệt kê các trang của tôi”</span></div><p class="tip" data-on="e.tip">Trợ lý xin phép dùng công cụ WebCake? → Bấm <b>“Cho phép” (Allow)</b>.</p>`)}`;

const SCENES_NPX = `
${card("title", "Hướng dẫn cài đặt", `Cài bằng<br><span class="hl">một lệnh</span>`, "Một lệnh trong Terminal — tự kết nối, tự cài vào trợ lý AI của bạn.", `<p class="big strong" data-on="t.node">Cần máy tính đã cài Node.js.</p>`, { art: "term", chips: ["Claude", "Cursor", "VS Code", "Windsurf"] })}
<section class="scene" id="s-mac">
  <div class="spot" data-on="n.spot" data-off="n.term"><div class="spot-in"><span class="sg">⌕</span>${field("n-spot", "Tìm kiếm Spotlight", "bare spotf")}</div>
    <div class="spot-res" data-on="n.spotres"><span class="tico">&gt;_</span><b>Terminal</b><span class="muted">Ứng dụng</span></div></div>
  <div data-on="n.term">${terminal("n-win", "left:0;top:0;width:1280px;height:720px", `<div class="tscreen tfill">
    <div class="ln g">Last login: Sat Dec 20 09:12:44 on ttys001</div>
    <div class="ln"><span class="pr">~ %</span> <span class="field bare tcmd" id="n-cmd" data-ph=""></span></div>
    <div class="streamed" id="n-out1">${out(P.out1)}</div><div class="streamed" id="n-out2">${out(P.out2.slice(0, 4))}<div id="n-cfg">${out(P.out2.slice(4, 13))}</div>${out(P.out2.slice(13))}</div>
    <div class="ln" data-on="n.end"><span class="pr">~ %</span> <span class="caretb"></span></div></div>`)}</div>
  <div class="pop pr3" data-on="n.browser" data-off="n.closed">${browser("n-pw", "left:0;top:0;width:680px;height:470px", "WebCake", `webcake.io/${P.consent.path}?redirect_uri=http%3A%2F%2F127.0.0.1…`, `<div class="stack tfill"><div data-off="n.ok">${consent("n", false)}</div>
    <div data-on="n.ok" class="ok-page"><div class="ok-card" id="n-okcard"><div class="ok-badge">✓</div><h2>${P.success[0]}</h2><p>${P.success[1]}</p><div class="ok-hint">👉 Return to your <code>terminal</code> to continue</div></div></div></div>`)}</div>
</section>
<section class="scene" id="s-desk">${appwin("d-win", BOX, "Claude", `<div class="cl">
    <div class="side warm"><div class="it strong">+ Đoạn chat mới</div><div class="it">✎ Đoạn chat</div>${sidebarChats(["Ý tưởng bài đăng cuối năm", "Mô tả sản phẩm áo len"])}<div class="grow"></div>
      <div class="user"><span class="avatar">MA</span><span><b>Minh Anh</b></span></div></div>
    <div class="main"><div class="home" id="d-home"><h1 class="serif">Chào buổi chiều, Minh Anh</h1><div class="composer"><span class="ph">Hôm nay mình giúp gì được bạn?</span><span class="cbar"><i>+</i><i id="d-tools">⚙ Công cụ</i><b>↑</b></span></div></div>
      <div class="menu wide" id="d-pop" data-on="d.tools" style="left:290px;top:250px"><div class="row2"><span class="grow">Tìm kiếm web</span>${toggle(true)}</div><div class="row2" id="d-row"><span class="grow"><b>${P.slug}</b><small>Máy chủ MCP trên máy bạn</small></span>${toggle(true)}</div></div></div></div>`)}</section>
<section class="scene" id="s-cursor">${appwin("u-win", BOX, "Cursor Settings", `<div class="cl dark">
    <div class="side darkside"><div class="it">General</div><div class="it">Models</div><div class="it cur">MCP &amp; Tools</div><div class="it">Rules</div><div class="it">Beta</div></div>
    <div class="main"><div id="u-box" style="max-width:620px"><h2>MCP &amp; Tools</h2><p class="muted">Máy chủ MCP đã cài trên máy này.</p>
      <div class="row2" id="u-row"><span class="dot"></span><span class="grow"><b>${P.slug}</b><small>npx -y ${pkg}</small></span><span class="okl">Đã bật</span>${toggle(true)}</div>
      <div class="row2"><span class="grow muted">+ Thêm máy chủ MCP</span></div></div></div></div>`, "darkapp")}</section>
${card("end", "Xong rồi!", "Giờ chỉ việc trò chuyện", "Câu đầu tiên nên hỏi trợ lý:", `<div data-on="e.q"><span class="quote">“Liệt kê các trang của tôi”</span></div><p class="tip" data-on="e.tip">Trợ lý xin phép dùng công cụ WebCake? → Bấm <b>“Cho phép” (Allow)</b>.</p>`)}`;

// ---------- the two scripts: one beat = one spoken line + what happens on screen ----------
// cap = what the voice says and the subtitle shows; act = the on-screen action line.
// ---------- a real screen recording dropped in for the Claude steps (--claude-clip <video> [--claude-spec <json>]) ----------
// The spec (default: the video's path with .json) is in the recording's pixels after `crop`, times in its seconds:
// { "crop": [x,y,w,h], "masks": [{ "box": [x,y,w,h], "from": 0, "to": 9e9 }],
//   "beats": [{ "from": 0, "to": 4.5, "badge": "Claude · Bước 1/5", "act": "…", "cap": "…", "en": "…",
//               "clicks": [{ "t": 2.1, "x": 140, "y": 980 }], "zoom": 1.6 }] }
// A beat with "variant": "storefront" | "landing" is used only in that package's video (the add-link step recorded per link).
// "view": [x,y,w,h] = the box the camera fits into the frame for that beat ("zoom" = its max, default 2.6);
// "speed": 5 plays that segment 5× (slow typing); "focus": [x,y] zooms there without a click ([x,y,w,h]: and rings that box); "{link}" in act/cap/en = this package's link.
// Masks are blurred into the frames (ffmpeg), clicks get the ring + ripple (the recording shows its own cursor),
// each beat plays its segment from its start and holds the last frame while the narration runs on.
let CLIP = null;
if (opt("claude-clip")) {
  const video = resolve(opt("claude-clip")), spec = JSON.parse(readFileSync(resolve(opt("claude-spec", video.replace(/\.[^.]+$/, ".json"))), "utf8"));
  const probe = execFileSync(FFMPEG.replace(/ffmpeg$/, "ffprobe"), ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", video]).toString().trim().split(",").map(Number);
  const [cx, cy, W, H] = spec.crop || [0, 0, ...probe], OW = Math.min(2400, W - (W % 2));
  const dir = join(WORK, "claude-clip-" + createHash("sha1").update(video + readFileSync(video).length + JSON.stringify([spec.crop, spec.masks])).digest("hex").slice(0, 10));
  if (!existsSync(join(dir, "done"))) {
    mkdirSync(dir, { recursive: true });
    let g = `[0:v]crop=${W}:${H}:${cx}:${cy}[v0]`, k = 0;
    for (const m of spec.masks || []) {
      const [x, y, w, h] = m.box.map(Math.round);
      g += `;[v${k}]split[a${k}][b${k}];[b${k}]crop=${w}:${h}:${x}:${y},boxblur=${Math.min(24, Math.floor(Math.min(w, h) / 4) - 1)}:3[m${k}];[a${k}][m${k}]overlay=${x}:${y}:enable='between(t,${m.from ?? 0},${m.to ?? 9e9})'[v${k + 1}]`;
      k++;
    }
    g += `;[v${k}]fps=${FPS},scale=${OW}:-2[out]`;
    execFileSync(FFMPEG, ["-y", "-v", "error", "-i", video, "-filter_complex", g, "-map", "[out]", "-q:v", "3", join(dir, "%05d.jpg")]);
    writeFileSync(join(dir, "done"), "");
  }
  const s = Math.min(1280 / W, 720 / H), bw = Math.round(W * s), bh = Math.round(H * s);
  const hots = spec.beats.flatMap((b, i) => [...(b.clicks || []).map((c, n) => `<i class="hot" id="cc-${i}-${n}" style="${at4([c.x - 22, c.y - 22, 44, 44], W, H)}"></i>`),
    ...(b.focus ? [`<i class="hot" id="cc-${i}-f" style="${at4(b.focus[2] ? b.focus : [b.focus[0] - 30, b.focus[1] - 30, 60, 60], W, H)}"></i>`] : []),
    ...(b.view ? [`<i class="hot" id="cc-${i}-v" style="${at4(b.view, W, H)}"></i>`] : [])]).join("");
  const link = P.link.replace(/^https?:\/\//, ""), sub = (x) => x && x.replaceAll("{link}", link);
  CLIP = {
    dir, n: readdirSync(dir).filter((f) => f.endsWith(".jpg")).length,
    scene: `<section class="scene" id="s-claudeclip" data-real><div class="mwin" id="cc-win" style="left:0;top:0;width:1280px;height:720px;background:#000"><div id="cc-box" data-bound style="position:absolute;left:${Math.round((1280 - bw) / 2)}px;top:${720 - bh}px;width:${bw}px;height:${bh}px">
      <img id="cc-img" style="position:absolute;inset:0;width:100%;height:100%" src="${pathToFileURL(join(dir, "00001.jpg")).href}">${hots}</div></div></section>`,
    beats: spec.beats.map((b, i) => (b.variant && b.variant !== (LANDING ? "landing" : "storefront") ? null : { scene: "claudeclip", badge: b.badge, act: sub(b.act), cap: sub(b.cap), en: sub(b.en), clip: [b.from, b.to, b.speed || 1], hold: b.hold,
      do: [...(b.clicks || []).map((c, n) => ({ at: (c.t - b.from) / (b.speed || 1), ring: `#cc-${i}-${n}`, click: `#cc-${i}-${n}` })),
        ...(b.focus?.[2] ? [{ at: 0.4, ring: `#cc-${i}-f`, stay: true }] : [])],
      ...(b.view ? { cam: [`#cc-${i}-v`, b.zoom || 2.6] } : b.zoom && (b.focus || b.clicks?.length) ? { cam: [b.focus ? `#cc-${i}-f` : `#cc-${i}-0`, b.zoom] } : {}) })).filter(Boolean),
  };
}

const VIDEOS = {
  guide: { file: "install-guide", title: "Kết nối bằng đường link", scenes: SCENES_GUIDE, beats: [
    { ch: "Mở đầu", scene: "title", badge: "Mở đầu", act: "Kết nối WebCake với trợ lý AI", cap: "Chào bạn nha! Hôm nay mình chỉ bạn nối WebCake với trợ lý AI.", en: "Hi there! Today I'll show you how to connect WebCake to your AI assistant." },
    { scene: "title", act: "Chỉ cần một đường link", cap: "Chỉ cần một đường link thôi, không cần mã gì hết.", en: "All you need is one link. No codes at all.", do: [{ set: "t.link", f: 0 }] },
    { scene: "guide", badge: "Chuẩn bị", act: "Bấm nút copy cạnh đường link", cap: "Đầu tiên, bạn bấm nút copy cạnh đường link này nha.", en: "First, press the copy button next to this link.",
      do: [{ click: "#p-copy", set: "p.copied", f: 0.7 }], cam: ["#p-linkbox", 1.35], hold: 0.5 },
    { ch: "Claude", scene: "card-claude", badge: "Claude", act: "Web claude.ai hoặc ứng dụng máy tính", cap: "Cách thứ nhất là Claude. Trên web hay ứng dụng máy tính đều giống nhau.", en: "Option one is Claude. The web and the desktop app work the same way." },
    { scene: "claude", badge: "Claude · Bước 1/5", act: "Bấm vào tên bạn (góc dưới bên trái)", cap: "Bạn bấm vào tên mình ở góc dưới bên trái.", en: "Click your name in the bottom left corner.",
      do: [{ click: "#c-user", set: "c.menu" }], cam: ["#c-user", 1.3, 0.25] },
    { scene: "claude", act: "Chọn “Settings” (Cài đặt)", cap: "Rồi chọn Cài đặt.", en: "Then choose Settings.", do: [{ click: "#c-msettings", set: "c.settings" }], cam: ["#c-msettings", 1.3, 0.25] },
    { scene: "claude", badge: "Claude · Bước 2/5", act: "Chọn “Connectors”", cap: "Qua mục Kết nối nha.", en: "Go to Connectors.", do: [{ click: "#c-nav-conn", set: "c.conn" }] },
    { scene: "claude", act: "Bấm “Add custom connector”", cap: "Bấm Thêm kết nối tùy chỉnh.", en: "Press Add custom connector.", do: [{ click: "#c-add", set: "c.dialog" }], cam: ["#c-add", 1.25] },
    { scene: "claude", badge: "Claude · Bước 3/5", act: `Gõ tên: ${N}`, cap: "Đặt một cái tên cho dễ nhớ.", en: "Give it a name that is easy to remember.", do: [{ type: "#c-name", text: N, f: 0.1 }], cam: ["#c-dialog", 1.3] },
    { scene: "claude", act: "Dán đường link vào ô URL", cap: "Rồi dán đường link vào ô này.", en: "Then paste the link into this box.", do: [{ paste: "#c-url", text: P.link, f: 0.5 }], cam: ["#c-url", 1.45] },
    { scene: "claude", act: "Bấm “Add” (Thêm)", cap: "Bấm Thêm.", en: "Press Add.", do: [{ click: "#c-addbtn", set: "c.added" }], cam: ["#c-dialog", 1.3] },
    { scene: "claude", badge: "Claude · Bước 4/5", act: "Bấm “Connect” (Kết nối)", cap: "Giờ mình bấm Kết nối.", en: "Now press Connect.", do: [{ click: "#c-connect", set: "c.pop" }], cam: ["#c-row", 1.25] },
    { scene: "claude", act: "Đăng nhập WebCake (nếu được hỏi)", cap: "Trang WebCake mở ra. Nếu được hỏi, bạn đăng nhập trước nha.", en: "The WebCake page opens. If asked, sign in first.",
      do: [{ click: "#c-wlogin", set: "c.wl", f: 0.85 }], cam: ["#c-card", 1.7] },
    { scene: "claude", act: "Bấm “Kết nối”", cap: "Rồi bấm Kết nối.", en: "Then press Connect.", do: [{ click: "#c-wconnect", set: "c.done" }], cam: ["#c-card", 1.7] },
    { scene: "claude", badge: "Claude · Bước 5/5", act: "✓ Connected — đã kết nối", cap: "Vậy là xong rồi đó! Claude báo đã kết nối.", en: "And that's it! Claude shows it is connected.",
      do: [{ point: "#c-status", f: 0.1 }], cam: ["#c-status", 1.3] },
    { scene: "claude", act: "Hỏi: “Liệt kê các trang của tôi”", cap: "Giờ mở đoạn chat mới, hỏi thử: Liệt kê các trang của tôi.", en: "Now open a new chat and try: List my pages.", hold: 1.5,
      do: [{ click: "#c-new", set: "c.chat", f: 0.15 }, { type: "#c-input", text: "Liệt kê các trang của tôi", f: 0.5 }, { clear: "#c-input", set: "c.sent", f: 1.1 }] },

    { ch: "ChatGPT", scene: "card-chatgpt", badge: "ChatGPT", act: "Chỉ trên web, trên máy tính", cap: "Cách thứ hai là ChatGPT. Bạn dùng trên trình duyệt máy tính nha, ứng dụng điện thoại chưa làm được.", en: "Option two is ChatGPT. Use it in a computer browser; the phone app can't do this yet." },
    { scene: "chatgpt", badge: "ChatGPT · Bước 1/5", act: "chatgpt.com/plugins → bấm “Thêm”", cap: "Bạn mở trang Plugin của ChatGPT, rồi bấm nút Thêm ở góc trên.", en: "Open ChatGPT's Plugins page, then press the Add button at the top.",
      do: [{ click: "#gx-them", set: "gx.menu", f: 0.8 }], cam: ["#gx-v1", 2.2] },
    { scene: "chatgpt", act: "Chọn “Thêm server MCP tùy chỉnh”", cap: "Chọn Thêm server MCP tùy chỉnh.", en: "Choose Add custom MCP server.", do: [{ click: "#gx-add", set: "gx.dlg", f: 0.95 }], cam: ["#gx-v2", 2.2] },
    { scene: "chatgpt", badge: "ChatGPT · Bước 2/5", act: `Ô “Tên”: ${N}`, cap: "Ô Tên, bạn gõ một cái tên cho dễ nhớ.", en: "In the Name box, type a name that's easy to remember.",
      do: [{ click: "#gx-name", wipe: "#gw-name", d: 1.3, f: 0.4 }], cam: ["#gx-vf", 2.2] },
    { scene: "chatgpt", act: "Dán đường link vào ô “Kết nối”", cap: "Rồi dán đường link vào ô Kết nối.", en: "Then paste the link into the Connection box.", do: [{ click: "#gx-url", wipe: "#gw-url", d: 0.35, f: 0.5 }], cam: ["#gx-vf", 2.2] },
    { scene: "chatgpt", act: "“Xác thực”: để nguyên OAuth", cap: "Phần Xác thực thì để nguyên OAuth nha.", en: "Leave Authentication set to OAuth.", do: [{ point: "#gx-auth", f: 0.2 }], cam: ["#gx-vf", 2.2] },
    { scene: "chatgpt", badge: "ChatGPT · Bước 3/5", act: "Đánh dấu “Tôi hiểu và muốn tiếp tục”", cap: "Đánh dấu ô Tôi hiểu và muốn tiếp tục.", en: "Tick “I understand and want to continue”.", do: [{ click: "#gx-tick", set: "gx.tick", f: 0.7 }], cam: ["#gx-vt", 2.2] },
    { scene: "chatgpt", act: "Bấm “Tạo dưới dạng plugin”", cap: "Rồi bấm Tạo dưới dạng plugin.", en: "Then press Create as plugin.", do: [{ click: "#gx-create", set: "gx.card", f: 0.9 }], cam: ["#gx-vt2", 2.2] },
    { scene: "chatgpt", badge: "ChatGPT · Bước 4/5", act: "Bấm “Tiếp tục đến …”", cap: "Bấm Tiếp tục để mở trang WebCake.", en: "Press Continue to open the WebCake page.", do: [{ click: "#gx-cont", set: "gx.web", f: 0.9 }], cam: ["#gx-vc", 2.2] },
    { scene: "chatgpt", act: "Trang WebCake: bấm “Kết nối”", cap: "Trang WebCake hiện ra, bạn bấm Kết nối là được.", en: "The WebCake page appears. Just press Connect.", do: [{ click: "#gx-kn", set: "gx.list", f: 0.8 }], cam: ["#gx-card", 2.2] },
    { scene: "chatgpt", badge: "ChatGPT · Bước 5/5", act: "✓ Có trong mục “Cá nhân”", cap: "Xong! WebCake đã nằm trong mục Cá nhân rồi.", en: "Done! WebCake is now under Personal.", do: [{ point: "#gx-entry", f: 0.1 }], cam: ["#gx-ve", 2.2] },
    { scene: "chatgpt", act: "Bấm vào để xem plugin", cap: "Bấm vào là thấy trang của plugin, dùng được ngay.", en: "Click it to see the plugin's page. It's ready to use.", do: [{ click: "#gx-entry", set: "gx.det", f: 0.4 }], cam: ["#gx-vd", 2.2], hold: 0.4 },

    { ch: "Gemini", scene: "card-gemini", badge: "Gemini · Lưu ý", act: "Chỉ một số tài khoản có mục này", cap: "Cách thứ ba là Gemini. Mục này hiện mới có ở một số tài khoản thôi nha.", en: "Option three is Gemini. For now, only some accounts have this option." },
    { scene: "card-gemini", act: "Không thấy “+ Custom”? Dùng Claude hoặc ChatGPT", cap: "Nếu không thấy nút Custom, bạn dùng Claude hoặc ChatGPT nha.", en: "If you don't see the Custom button, use Claude or ChatGPT instead.", do: [{ set: "m.alt", f: 0 }], hold: 0.5 },
    { scene: "gemini", badge: "Gemini · Bước 1/3", act: "Customize → Connectors → “+ Custom”", cap: "Trong Gemini, bạn vào Customize, chọn Connectors, rồi bấm Custom.", en: "In Gemini, go to Customize, choose Connectors, then press Custom.",
      do: [{ click: "#mx-custom", set: "mx.dlg", f: 0.95 }], cam: ["#mx-v1", 2.2] },
    { scene: "gemini", badge: "Gemini · Bước 2/3", act: "Dán đường link vào ô “MCP Server URL”", cap: "Rồi bạn dán đường link vào.", en: "Paste the link.", do: [{ click: "#mx-url", wipe: "#mw-url", d: 0.35, f: 0.4 }], cam: ["#mx-v2", 2.2] },
    { scene: "gemini", act: "Bấm “Next”", cap: "Bấm Next.", en: "Press Next.", do: [{ click: "#mx-next", set: "mx.con", f: 0.9 }], cam: ["#mx-v2", 2.2] },
    { scene: "gemini", badge: "Gemini · Bước 3/3", act: "Đánh dấu ô đồng ý", cap: "Đánh dấu đồng ý với thông báo của Google.", en: "Tick the box to accept the notice from Google.", do: [{ click: "#mx-tick", set: "mx.tick", f: 0.75 }], cam: ["#mx-vt", 2.2] },
    { scene: "gemini", act: "Bấm “Connect” → cửa sổ WebCake: bấm “Kết nối”", cap: "Rồi bấm Connect. Cửa sổ WebCake hiện ra thì bấm Kết nối là xong.", en: "Then press Connect. When the WebCake window opens, press Connect there and you're done.",
      do: [{ click: "#mx-connect", f: 0.15 }], cam: ["#mx-vt2", 2.2], hold: 0.4 },

    { ch: "Claude Code", scene: "card-code", badge: "Claude Code", act: "Một lệnh trong Terminal", cap: "Còn nếu bạn dùng Claude Code trong Terminal, thì chỉ cần một lệnh thôi.", en: "If you use Claude Code in the Terminal, it takes just one command." },
    { scene: "code", badge: "Claude Code · Bước 1/4", act: `claude mcp add --transport http ${P.slug} …`, cap: "Bạn dán lệnh này vào, rồi nhấn Enter.", en: "Paste this command, then press Enter.",
      do: [{ paste: "#k-cmd", text: `claude mcp add --transport http ${P.slug} ${P.link}`, f: 0.3 }, { stream: "#k-out1", f: 1.0, dt: 0.25 }, { set: "k.p2", f: 1.2 }] },
    { scene: "code", badge: "Claude Code · Bước 2/4", act: "Gõ claude, rồi gõ /mcp", cap: "Mở Claude Code, rồi gõ gạch chéo MCP.", en: "Start Claude Code, then type slash MCP.",
      do: [{ type: "#k-cmd2", text: "claude", f: 0 }, { set: "k.tui", f: 0.45 }, { type: "#k-slash", text: "/mcp", f: 0.6 }, { set: "k.menu", f: 1.05 }] },
    { scene: "code", badge: "Claude Code · Bước 3/4", act: `Chọn ${P.slug} → “Authenticate”`, cap: "Chọn dòng WebCake, rồi chọn Xác thực.", en: "Pick the WebCake line, then choose Authenticate.",
      do: [{ ring: "#k-row", f: 0 }, { set: "k.detail", f: 0.5 }, { ring: "#k-auth", f: 0.55 }, { set: "k.pop", f: 1.15 }], cam: ["#k-auth", 1.3, 0, 0.1] },
    { scene: "code", badge: "Claude Code · Bước 4/4", act: "Trang WebCake: bấm “Kết nối”", cap: "Trình duyệt mở trang WebCake, bạn bấm Kết nối.", en: "The browser opens the WebCake page. Press Connect.", do: [{ click: "#k-wconnect", set: "k.done", f: 0.6 }], cam: ["#k-card", 1.7] },
    { scene: "code", act: "✓ Authentication successful", cap: "Quay lại Terminal là thấy đã kết nối rồi nha.", en: "Back in the Terminal, you'll see it's connected.", do: [{ ring: "#k-ok", f: 0.1 }], cam: ["#k-ok", 1.35, 0, 0.1], hold: 0.4 },

    { ch: "Xong rồi", scene: "end", badge: "Xong rồi", act: "Câu đầu tiên nên hỏi", cap: "Xong rồi đó! Giờ bạn hỏi thử trợ lý: Liệt kê các trang của tôi.", en: "All done! Now try asking your assistant: List my pages.", do: [{ set: "e.q", f: 0.3 }] },
    { scene: "end", act: "Trợ lý xin phép? Bấm “Cho phép”", cap: "Trợ lý xin phép dùng công cụ thì bạn bấm Cho phép nha. Chúc bạn làm việc vui!", en: "If the assistant asks to use the tools, press Allow. Have fun!", do: [{ set: "e.tip", f: 0 }], hold: 0.8 },
  ] },
  npx: { file: "install-npx", title: "Cài bằng một lệnh (npx)", scenes: SCENES_NPX, beats: [
    { ch: "Mở đầu", scene: "title", badge: "Mở đầu", act: "Cài bằng một lệnh (npx)", cap: "Chào bạn nha! Giờ mình cài WebCake bằng một lệnh duy nhất.", en: "Hi there! Let's install WebCake with a single command." },
    { scene: "title", act: "Cần máy tính đã cài Node.js", cap: "Cách này dành cho máy tính đã cài Node.js nha.", en: "This way is for computers that already have Node.js.", do: [{ set: "t.node", f: 0 }] },
    { ch: "Chạy lệnh", scene: "mac", badge: "Bước 1/4", act: "Mở ứng dụng Terminal", cap: "Đầu tiên, bạn mở ứng dụng Terminal.", en: "First, open the Terminal app.",
      do: [{ set: "n.spot", f: 0 }, { type: "#n-spot", text: "Terminal", f: 0.12 }, { set: "n.spotres", f: 0.55 }, { set: "n.term", f: 1.05 }] },
    { scene: "mac", badge: "Bước 2/4", act: `npx -y ${pkg} install`, cap: "Bạn dán lệnh này vào, rồi nhấn Enter.", en: "Paste this command, then press Enter.",
      do: [{ paste: "#n-cmd", text: `npx -y ${pkg} install`, f: 0.3 }, { stream: "#n-out1", f: 1.0, dt: 0.18 }], cam: ["#n-cmd", 1.35, 0, 0.05] },
    { scene: "mac", act: "Lệnh tự mở trình duyệt", cap: "Lệnh sẽ tự chạy, rồi mở trình duyệt cho bạn.", en: "The command runs and opens your browser for you.", do: [{ set: "n.browser", f: 0.6 }], cam: ["#n-pw", 1.6] },
    { ch: "Kết nối", scene: "mac", badge: "Bước 3/4", act: "Đăng nhập WebCake (nếu được hỏi)", cap: "Trang WebCake hiện ra. Nếu được hỏi, bạn đăng nhập trước nha.", en: "The WebCake page appears. If asked, sign in first.",
      do: [{ click: "#n-wlogin", set: "n.wl", f: 0.85 }], cam: ["#n-card", 1.7] },
    { scene: "mac", act: "Bấm “Kết nối”", cap: "Rồi bấm Kết nối.", en: "Then press Connect.", do: [{ click: "#n-wconnect", set: "n.ok" }], cam: ["#n-card", 1.7] },
    { scene: "mac", act: `✓ ${P.success[0]}`, cap: "Trang báo đã kết nối. Bạn đóng thẻ này được rồi.", en: "The page says you're connected. You can close this tab.", do: [{ point: "#n-okcard", f: 0.2 }, { set: "n.closed", f: 1.05 }], cam: ["#n-okcard", 1.7] },
    { scene: "mac", badge: "Bước 4/4", act: "Terminal: các ứng dụng đã được cài", cap: "Quay lại Terminal, bạn thấy các ứng dụng đã được cài sẵn.", en: "Back in the Terminal, you can see the apps it set up.",
      do: [{ stream: "#n-out2", f: 0, dt: 0.09 }, { set: "n.end", f: 0.9 }], cam: ["#n-cfg", 1.25] },
    { scene: "mac", act: "Claude Desktop · Claude Code · Cursor", cap: "Ở đây là Claude Desktop, Claude Code và Cursor.", en: "Here: Claude Desktop, Claude Code and Cursor.", do: [{ ring: "#n-cfg", f: 0 }], cam: ["#n-cfg", 1.25] },
    { ch: "Kiểm tra", scene: "desk", badge: "Kiểm tra", act: "Tắt hẳn Claude rồi mở lại", cap: "Giờ bạn tắt hẳn Claude, rồi mở lại nha.", en: "Now quit Claude completely and open it again.", cam: ["#d-home .composer", 1.8] },
    { scene: "desk", act: "Bấm nút công cụ → thấy WebCake", cap: "Bấm nút công cụ trong ô chat, thấy WebCake là xong.", en: "Press the tools button in the chat box. If you see WebCake, you're done.",
      do: [{ click: "#d-tools", set: "d.tools", f: 0.35 }, { ring: "#d-row", f: 0.9 }], cam: ["#d-pop", 2.2] },
    { scene: "cursor", act: "Cursor: Settings → MCP", cap: "Dùng Cursor thì vào phần cài đặt MCP, thấy WebCake bật xanh là được.", en: "In Cursor, open the MCP settings; WebCake should be switched on.", do: [{ point: "#u-row", f: 0.4 }], cam: ["#u-box", 2] },
    { ch: "Xong rồi", scene: "end", badge: "Xong rồi", act: "Câu đầu tiên nên hỏi", cap: "Xong rồi đó! Giờ hỏi thử trợ lý: Liệt kê các trang của tôi.", en: "All done! Now try asking: List my pages.", do: [{ set: "e.q", f: 0.3 }] },
    { scene: "end", act: "Trợ lý xin phép? Bấm “Cho phép”", cap: "Trợ lý xin phép dùng công cụ thì bấm Cho phép nha. Chúc bạn làm việc vui!", en: "If the assistant asks to use the tools, press Allow. Have fun!", do: [{ set: "e.tip", f: 0 }], hold: 0.8 },
  ] },
};

// ---------- style + renderer (shared) ----------
const CSS = `*{box-sizing:border-box;margin:0;padding:0}
.sfull{position:absolute;inset:0;overflow:hidden}.shot{position:absolute;top:0;left:50%;transform:translateX(-50%);min-width:100%;min-height:100%}.shot>img{position:absolute;inset:0;width:100%;height:100%;display:block}
.hot{position:absolute;pointer-events:none}.wipe{clip-path:inset(0 100% 0 0)}.blur{position:absolute;border-radius:10px;backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px)}
body{width:1280px;height:720px;overflow:hidden;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;
  background:#0b0f19}
#head{position:absolute;left:0;right:0;top:0;height:92px;padding:18px 48px 0;display:flex;align-items:flex-start;gap:18px;z-index:5;background:linear-gradient(rgba(8,11,22,.9) 62%,rgba(8,11,22,0))}
#badge{flex:none;background:#FFD591;color:#0E1F18;font-weight:800;font-size:25px;padding:9px 18px;border-radius:13px}
#act{font-size:29px;font-weight:700;line-height:52px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.5)}
#foot{display:none;position:absolute;left:0;right:0;bottom:0;height:104px;background:linear-gradient(rgba(8,11,22,0),rgba(8,11,22,.55));z-index:4}
#view{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden}
#zoom{position:absolute;inset:0;transform-origin:0 0}
.scene{position:absolute;inset:0;opacity:0;visibility:hidden}
#brandbg{position:absolute;inset:0;opacity:0;overflow:hidden;background:linear-gradient(160deg,#0b3f31 0%,#07261e 52%,#04140f 100%)}
#brandbg .bl{position:absolute;border-radius:50%;filter:blur(70px)}#brandbg .b1{left:760px;top:-140px;width:640px;height:520px;background:rgba(63,187,87,.34)}
#brandbg .b2{left:-160px;top:430px;width:620px;height:420px;background:rgba(16,139,103,.45)}#brandbg .b3{left:470px;top:520px;width:420px;height:300px;background:rgba(255,213,145,.16)}
#brandbg .dg{position:absolute;inset:0;background:radial-gradient(rgba(255,255,255,.2) 1.3px,transparent 1.6px) 0 0/28px 28px;-webkit-mask-image:linear-gradient(115deg,#000 0%,rgba(0,0,0,.2) 55%,transparent 80%)}
.card{display:grid;place-items:center;text-align:center;padding-top:60px;color:#fff}
.glass{position:relative;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.18);border-radius:34px;padding:34px 64px 38px;box-shadow:0 30px 80px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18);max-width:1040px;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
.card h1{font-size:60px;font-weight:800;line-height:1.1;margin:10px 0 14px;letter-spacing:-.02em}
.card h1 .hl,.hero h1 .hl{background:linear-gradient(90deg,#6fe08a,#FFD591);-webkit-background-clip:text;background-clip:text;color:transparent}
.kicker{display:inline-block;font-size:21px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#FFD591;background:rgba(255,213,145,.12);border:1px solid rgba(255,213,145,.35);border-radius:999px;padding:6px 18px}
.big{font-size:28px;color:#dfeee8;line-height:1.38}.big.strong{font-weight:700;margin-top:16px;color:#fff}
.warn{margin:22px auto 0;border:2px solid rgba(255,213,145,.7);border-radius:18px;padding:16px 24px;font-size:25px;line-height:1.38;text-align:left;background:rgba(255,213,145,.1)}.warn b{color:#FFD591}
.quote{margin-top:20px;display:inline-block;background:#fff;color:#0b3d31;border-radius:22px 22px 22px 6px;padding:16px 34px;font-size:38px;font-weight:800;box-shadow:0 14px 40px rgba(0,0,0,.35),0 0 0 6px rgba(255,213,145,.25)}
.tip{margin-top:20px;font-size:26px;color:#dfeee8}.tip b{color:#FFD591}
.logo{display:inline-block;width:52px;height:52px;border-radius:15px;box-shadow:0 8px 24px rgba(16,139,103,.5),0 0 0 1px rgba(255,255,255,.25)}.logo svg{width:100%;height:100%;display:block}.logo.sm{width:44px;height:44px;border-radius:13px}
.steprow{display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:14px}.dots{display:flex;gap:8px}.dots i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.28)}.dots i.on{width:30px;border-radius:6px;background:#FFD591}
.ghost{position:absolute;right:34px;top:-22px;font-size:230px;font-weight:900;line-height:1;color:transparent;-webkit-text-stroke:2px rgba(255,213,145,.22);pointer-events:none}
.endmark{width:84px;height:84px;margin:0 auto 14px;border-radius:50%;background:linear-gradient(160deg,#3FBB57,#108B67);display:grid;place-items:center;color:#fff;box-shadow:0 0 0 10px rgba(63,187,87,.18),0 0 0 22px rgba(63,187,87,.08),0 14px 40px rgba(16,139,103,.55)}.endmark svg{width:46px;height:46px}
.cf{position:absolute;border-radius:50%}.c1{left:-26px;top:30px;width:22px;height:22px;background:#FFD591}.c2{right:-30px;top:70px;width:16px;height:16px;background:#3FBB57}.c3{left:60px;bottom:-24px;width:14px;height:14px;background:#6fe08a}.c4{right:90px;top:-26px;width:12px;height:12px;background:#FFD591}.c5{right:-18px;bottom:40px;width:24px;height:24px;background:rgba(255,213,145,.5)}
.hero{display:block;padding:0;text-align:left}.hcol{position:absolute;left:80px;top:100px;width:630px}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:22px}.bn{font-size:26px;font-weight:700;color:#fff}.bn b{color:#FFD591;font-weight:800}
.hero h1{font-size:58px;margin:14px 0 12px}.hero .big{font-size:23px;max-width:600px}
.hero .kicker{font-size:18px;padding:5px 16px}
.chips{display:flex;flex-wrap:wrap;gap:9px;margin-top:22px}.chip{display:inline-flex;align-items:center;gap:8px;font-size:20px;font-weight:600;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 16px 7px 12px}.chip i{width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,#3FBB57,#FFD591)}
.hero .big.strong{margin-top:20px;font-size:24px;color:#FFD591}
.art{position:absolute;left:712px;top:140px;width:520px;height:420px}
.chatp{position:absolute;left:0;top:30px;width:236px;height:350px;border-radius:26px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 60px rgba(0,0,0,.35);padding:16px}
.ch-h{display:flex;align-items:center;gap:9px;margin-bottom:16px}.ch-h i{width:11px;height:11px;border-radius:50%;background:#fff}.ch-h b{width:70px;height:8px;border-radius:4px;background:rgba(255,255,255,.5)}
.bub{border-radius:16px;padding:12px 14px;margin-bottom:12px;font-size:15.5px;line-height:1.35;font-weight:600}.bub.me{background:#fff;color:#0b3d31;margin-left:22px;border-bottom-right-radius:5px;position:absolute;left:16px;right:16px;top:50px}
.bub.ai{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-bottom-left-radius:5px;margin-right:30px;position:absolute;left:16px;right:16px;top:150px}
.bub.ai b{display:block;height:8px;width:100%;border-radius:4px;background:rgba(255,255,255,.7);margin-bottom:9px}.bub.ai b.s{width:62%}.tdots{display:flex;gap:5px}.tdots i{width:7px;height:7px;border-radius:50%;background:#FFD591}
.ch-in{position:absolute;left:14px;right:14px;bottom:14px;height:42px;border-radius:21px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;padding:0 6px 0 16px;font-size:14px;color:rgba(255,255,255,.7)}.ch-in span{flex:1}.ch-in em{font-style:normal;width:30px;height:30px;border-radius:50%;background:#FFD591;color:#0b3d31;font-weight:900;display:grid;place-items:center}
.arrow{position:absolute;left:226px;top:150px;width:70px;height:50px}
.pagep{position:absolute;left:290px;top:0;width:230px;height:380px;border-radius:18px;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.45);padding:12px 14px;overflow:hidden}
.pg-h{display:flex;gap:6px;margin-bottom:12px}.pg-h i{width:9px;height:9px;border-radius:50%;background:#d6e6df}.pg-h i:first-child{background:#FFD591}.pg-h i:nth-child(2){background:#3FBB57}
.pg-hero{height:132px;border-radius:12px;background:linear-gradient(150deg,#3FBB57,#108B67);padding:18px 16px}.pg-hero b{display:block;height:10px;width:78%;border-radius:5px;background:#fff;margin-bottom:9px}.pg-hero b.s{width:52%;opacity:.7;height:8px}.pg-hero span{display:block;margin-top:14px;width:84px;height:26px;border-radius:13px;background:#FFD591}
.pg-row{display:flex;gap:10px;margin-top:12px}.pg-row div{flex:1;height:84px;border-radius:10px;background:#e8f4ee;padding:12px 10px}.pg-row b{display:block;height:7px;border-radius:4px;background:#3FBB57;width:60%;margin-bottom:8px}.pg-row b.s{background:#b9d8cb;width:90%}
.pg-ln{height:9px;border-radius:5px;background:#dcebe4;margin-top:12px}.pg-ln.s{width:60%}
.pdot{position:absolute;left:496px;top:362px;width:26px;height:26px;border-radius:50%;background:#FFD591;box-shadow:0 0 30px rgba(255,213,145,.6)}
.termp{position:absolute;left:10px;top:40px;width:500px;height:290px;border-radius:16px;background:#0a1512;border:1px solid rgba(255,255,255,.2);box-shadow:0 30px 70px rgba(0,0,0,.5),0 0 0 8px rgba(255,255,255,.05);overflow:hidden}
.tp-h{height:38px;background:#16241f;display:flex;align-items:center;padding:0 14px;position:relative}.tp-h em{position:absolute;left:0;right:0;text-align:center;font-style:normal;font-size:13px;color:#9fb8ae}
.tp-b{padding:20px 20px;font:600 17px/1.5 ui-monospace,Menlo,monospace;color:#e6f2ec}.tl{margin-bottom:12px;white-space:nowrap}.tl .pr{color:#6fe08a}.tl.ok u{text-decoration:none;color:#3FBB57;font-weight:900;margin-right:6px}
.mwin[style*="width:1280px"]{border-radius:0;box-shadow:none}
.mwin{position:absolute;border-radius:12px;overflow:hidden;background:#fff;color:#1d1d1f;box-shadow:0 0 0 .5px rgba(0,0,0,.35),0 30px 70px rgba(0,0,0,.45),0 8px 20px rgba(0,0,0,.25)}
.lights{display:inline-flex;gap:8px;margin-right:10px}.lights i{width:12px;height:12px;border-radius:50%;display:block}.lights .r{background:#ff5f57}.lights .y{background:#febc2e}.lights .g{background:#28c840}
.tabstrip{height:40px;background:#dee1e6;display:flex;align-items:flex-end;padding:0 10px 0 14px;gap:4px}.tabstrip .lights{align-self:center}
.tab{height:32px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:9px 9px 0 0;font-size:14px;color:#3c4043;min-width:190px}.tab.on{background:#fff}
.tab .fav{width:14px;height:14px;border-radius:4px;background:#9aa0a6}.tab .tt{flex:1;white-space:nowrap}.tab .tx{color:#5f6368}.tabplus{align-self:center;color:#5f6368;font-size:18px;padding:0 8px}
.toolbar{height:42px;display:flex;align-items:center;gap:10px;padding:0 12px;border-bottom:1px solid #dadce0}.navb{color:#5f6368;font-size:20px;width:22px;text-align:center}.navb.dim{color:#bdc1c6}
.url{flex:1;height:32px;border-radius:16px;background:#f1f3f4;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:15px;color:#202124;white-space:nowrap;overflow:hidden}
.lock{width:14px;height:14px;flex:none;fill:#5f6368;stroke:#5f6368;stroke-width:1.4}
.avatar{width:34px;height:34px;border-radius:50%;background:#5b5bd6;color:#fff;font-weight:700;font-size:13px;display:grid;place-items:center;flex:none}.avatar.sm{width:26px;height:26px;font-size:10px}
.browser .page{position:absolute;top:82px;left:0;right:0;bottom:0;background:#fff}
.app .page{position:absolute;top:30px;left:0;right:0;bottom:0}
.titlebar{height:30px;display:flex;align-items:center;padding:0 12px;background:#ececec;border-bottom:1px solid #d4d4d4;font-size:13px;color:#4a4a4a}.titlebar .ttl{position:absolute;left:0;right:0;text-align:center;font-weight:600;pointer-events:none}
.titlebar.dark{background:#38383a;border-bottom:1px solid #1f1f1f;color:#c8c8c8}
.darkapp{background:#1e1e1e;color:#e6e6e6}.darkapp .titlebar{background:#2a2a2a;border-bottom-color:#111;color:#bbb}
.term{background:#1e1e1e}.tbody{position:absolute;top:30px;left:0;right:0;bottom:0;padding:12px 16px;font:14.5px/1.5 "SF Mono",Menlo,monospace;color:#e5e5e5;overflow:hidden}
.tfill{position:absolute;inset:0}.tscreen{padding:70px 32px 16px;overflow:hidden;position:absolute;inset:0}
.term .ln,.tbody .ln{white-space:pre-wrap;word-break:break-all;min-height:30px;font:20px/1.5 "SF Mono",Menlo,monospace}
.ln .c,.ln.c{color:#5fd7ff}.ln .k,.ln.k{color:#5af78e}.ln .y,.ln.y{color:#f3f99d}.ln .m,.ln.m{color:#ff6ac1;font-weight:700}.ln .g,.ln.g{color:#9a9a9a}.ln.b,.ln .b{font-weight:700}.ln.cb{color:#5fd7ff;font-weight:700}
.ln.hi{color:#fff;background:rgba(255,255,255,.1);padding-right:14px}.term .ln{width:auto}.streamed,#n-cfg{width:auto}.pr{color:#7ec7ff}
.tui-box{border:1px solid #d97757;border-radius:6px;padding:8px 14px;margin:6px 0 10px;width:760px;line-height:1.55;font-size:20px}.tui-in{font-size:20px}.tui-box .o{color:#d97757}.tui-box .g{color:#9a9a9a}
.tui-in{border:1px solid #666;border-radius:6px;padding:6px 12px;margin-bottom:10px}
.field{border:1.5px solid #c7c7cc;border-radius:9px;height:40px;display:flex;align-items:center;padding:0 12px;font-size:15px;color:#1d1d1f;white-space:nowrap;overflow:hidden;background:#fff}
.field.bare{border:0;height:auto;padding:0;background:transparent;display:inline;color:inherit;font:inherit}
.ph{color:#6e6e73}.caret{display:inline-block;width:2px;height:1.1em;background:currentColor;margin-left:1px;vertical-align:-2px}.tcmd .caret,.caretb{display:inline-block;width:9px;height:18px;background:#e5e5e5;vertical-align:-3px}
.cl{position:absolute;inset:0;display:flex}.cl.dark{background:#1e1e1e;color:#e6e6e6}
.side{width:250px;flex:none;padding:14px 12px;display:flex;flex-direction:column;gap:2px;font-size:14.5px;border-right:1px solid #e5e5e5}.side.warm{background:#f7f6f2}.side.gray{background:#f9f9f9}.side.darkside{background:#181818;border-color:#2c2c2c;color:#ccc}
.side .it{padding:7px 10px;border-radius:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.side .it.cur{background:#e8e8ea;font-weight:600}.darkside .it.cur{background:#2c2c2c;color:#fff}
.side .it.chat{color:#3a3a3c}.side .sec{font-size:12.5px;color:#6e6e73;margin:12px 10px 4px;font-weight:600}.strong{font-weight:600}
.user{display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;font-size:14px}.user small{display:block;color:#6e6e73;font-size:12px}
.grow{flex:1}.main{flex:1;position:relative;padding:22px 30px;overflow:hidden}
.home{display:flex;flex-direction:column;align-items:center;padding-top:70px}
.serif{font-family:ui-serif,Georgia,"Times New Roman",serif;font-weight:400;font-size:34px;color:#2b2b2b}.greet{font-size:34px;font-weight:500;color:#3c4043;margin:60px 0 26px;text-align:center}
.composer{margin-top:26px;width:640px;border:1px solid #d9d9de;border-radius:18px;padding:16px 16px 12px;font-size:16px;box-shadow:0 2px 10px rgba(0,0,0,.05);background:#fff}
.composer .cbar{display:flex;gap:10px;margin-top:22px;color:#555}.cbar i{font-style:normal;border:1px solid #d9d9de;border-radius:9px;padding:2px 10px;font-size:14px}.cbar b{margin-left:auto;background:#c96442;color:#fff;border-radius:9px;padding:2px 10px}
.layer{position:absolute;inset:0;background:#fff;padding:22px 30px}.sttl{font-size:24px;margin-bottom:12px}
.st{display:flex;gap:26px}.nav{width:170px;flex:none;display:flex;flex-direction:column;gap:2px;font-size:15px}.nav div{padding:8px 10px;border-radius:8px}.nav .navc{font-weight:600;background:#f0efea}
.row2{display:flex;align-items:center;gap:14px;padding:12px 4px;border-bottom:1px solid #ececec;font-size:15px}.row2 small{display:block;font-size:12.5px;color:#6e6e73;margin-top:2px}
.row2 .ico,.pc .ico{width:34px;height:34px;border-radius:9px;background:#f0f0f2;display:grid;place-items:center;flex:none;color:#555}
.sel{border:1px solid #d1d1d6;border-radius:8px;padding:5px 10px;font-size:14px;margin-left:auto}
.tog{margin-left:auto;width:38px;height:22px;border-radius:11px;background:#d1d1d6;position:relative;flex:none}.tog i{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3)}.tog.on{background:#34c759}.tog.on i{left:18px}
.tag{font-size:11px;font-weight:700;border:1px solid #c7c7cc;border-radius:6px;padding:1px 6px;margin-left:6px;color:#555;vertical-align:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:600;font-size:14.5px;padding:8px 16px;border-radius:10px;white-space:nowrap}
.btn.dark{background:#1d1d1f;color:#fff}.btn.ghost{background:#fff;color:#1d1d1f;border:1px solid #c7c7cc}.btn.plus{position:absolute;right:30px;top:22px;width:40px;height:40px;font-size:22px;padding:0}.btn.plus.wide{width:auto;padding:0 16px;font-size:15px}
.okl{font-weight:700;color:#1a7f37;font-size:14.5px;white-space:nowrap}.cl.dark .okl{color:#5af78e}
.muted{color:#6e6e73;font-size:14.5px;margin-top:4px}.small{font-size:13px}.mono{font-family:"SF Mono",Menlo,monospace;font-size:.92em}
h2{font-size:24px;font-weight:700}h3{font-size:19px;font-weight:700;margin-bottom:4px}
.overlay{position:absolute;inset:0;background:rgba(0,0,0,.38);display:grid;place-items:center}
.dialog{width:520px;background:#fff;border-radius:16px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,.35)}.lbl{font-size:13.5px;font-weight:600;margin:12px 0 6px}
.rowb{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}.stack{display:grid}.stack>*{grid-area:1/1}
.menu{position:absolute;background:#fff;border:1px solid #d9d9de;border-radius:12px;padding:6px;font-size:14.5px;box-shadow:0 12px 32px rgba(0,0,0,.18);min-width:230px;color:#1d1d1f}.menu>div{padding:8px 10px;border-radius:7px}.menu.wide{width:380px}
.msgs{position:absolute;left:30px;right:30px;top:20px;bottom:90px;overflow:hidden}.bubble{margin-left:auto;width:max-content;background:#f0eee6;border-radius:14px;padding:9px 14px;font-size:15.5px}
.tool{margin-top:16px;font-size:13px;color:#6e6e73;border:1px solid #e0e0e0;border-radius:8px;padding:4px 10px;width:max-content}.reply{font-size:15.5px;line-height:1.55;margin-top:8px}.reply ul{margin:4px 0 0 22px}
.composer2{position:absolute;left:30px;right:30px;bottom:18px;height:52px;border-radius:16px}
.newtab{position:absolute;inset:0;display:grid;place-items:center}.nt-search{width:520px;height:46px;border-radius:23px;background:#f1f3f4;display:flex;align-items:center;padding:0 22px;color:#5f6368;font-size:15px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}.pc{border:1px solid #e5e5ea;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px;font-size:15px}.pc small{font-size:12.5px;color:#6e6e73}
.notice{border:1px solid #c7c7cc;border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.45;margin-top:8px}.tick{display:flex;align-items:center;gap:10px;font-size:15px;margin-top:14px;width:max-content;padding:3px}
.box{width:22px;height:22px;border:2px solid #1d1d1f;border-radius:5px;display:grid;place-items:center;font-weight:900;font-size:15px}
.cli{margin-top:14px;border:1px dashed #8e8e93;border-radius:10px;padding:8px 12px;font-size:13px;line-height:1.5;color:#3a3a3c;white-space:nowrap}
.pop{position:absolute;left:330px;top:120px;width:640px;height:440px}.pop.pr2{left:420px;top:110px}.pop.pr3{left:300px;top:112px;width:680px;height:470px}
.wc-page{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 20% 0%,#e7f7f3 0%,transparent 45%),radial-gradient(circle at 100% 100%,#e7f7f3 0%,transparent 40%),#f7f8f7}
.wc-card{width:400px;background:#fff;border:1px solid #f1f1f1;border-radius:16px;padding:24px 26px 18px;box-shadow:0 12px 40px rgba(16,139,103,.12),0 2px 8px rgba(0,0,0,.04);text-align:center}
.wc-logo{width:46px;height:46px;margin:0 auto 10px;border-radius:13px;background:#e7f7f3;display:grid;place-items:center}.wc-logo svg{width:24px;height:24px;fill:#14a547}
.wc-card h2{font-size:18px;margin-bottom:6px}.wc-desc{font-size:13.5px;color:#4a4a4a;line-height:1.5}.wc-scopes{list-style:none;text-align:left;background:#f7f8f7;border-radius:12px;padding:8px 12px;margin:12px 0;font-size:13px;line-height:1.7}
.wc-btn{display:flex;justify-content:center;margin-top:12px;background:#13823b;color:#fff;font-weight:700;font-size:15px;border-radius:10px;padding:10px}.wc-hint{font-size:11.5px;color:#6e6e73;margin-top:12px;line-height:1.45}
.ok-page{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(135deg,#e7f6f0,#eafaf4)}.ok-card{background:#fff;border-radius:20px;padding:30px 30px;width:400px;text-align:center;box-shadow:0 20px 60px rgba(16,139,103,.2);color:#0f2e23}
.ok-badge{width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:linear-gradient(135deg,#13a87b,#108B67);color:#fff;font-size:34px;font-weight:900;display:grid;place-items:center}
.ok-card h2{font-size:21px;margin-bottom:8px}.ok-card p{font-size:14.5px;color:#4b6a5f;line-height:1.55}.ok-hint{margin-top:16px;display:inline-block;padding:8px 14px;border-radius:10px;background:#f0f7f4;font-size:13px;color:#3d5b50}.ok-hint code{color:#108B67;font-weight:600}
.spot{position:absolute;left:340px;top:170px;width:600px;background:rgba(246,246,248,.96);border-radius:16px;box-shadow:0 30px 70px rgba(0,0,0,.45);color:#1d1d1f;overflow:hidden}
.spot-in{display:flex;align-items:center;gap:12px;padding:14px 18px;font-size:24px}.sg{color:#6e6e73}.spotf{font-size:24px}
.spot-res{display:flex;align-items:center;gap:12px;padding:10px 18px;background:#0a64d8;color:#fff;font-size:17px}.spot-res .muted{color:#dbe8ff;margin:0 0 0 auto}.tico{width:30px;height:30px;border-radius:7px;background:#2b2b2b;color:#e5e5e5;font:12px Menlo,monospace;display:grid;place-items:center}
.dot{width:10px;height:10px;border-radius:50%;background:#30d158;flex:none}.cl.dark .row2{border-color:#2c2c2c}.cl.dark .muted,.cl.dark .row2 small{color:#9a9a9a}
#ring{position:absolute;border:4px solid #FFD60A;border-radius:12px;box-shadow:0 0 0 2px #000,inset 0 0 0 2px #000;pointer-events:none;z-index:3}
#ripple{position:absolute;border:4px solid #FFD60A;border-radius:50%;box-shadow:0 0 0 2px #000;z-index:3}
#cursor{position:absolute;width:28px;height:28px;margin:-2px 0 0 -6px;z-index:4;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}`;

const RENDER = `
const $=(s)=>document.querySelector(s),zoomEl=$('#zoom'),ring=$('#ring'),rip=$('#ripple'),cur=$('#cursor'),view=$('#view');
const rect=(s)=>{const vr=view.getBoundingClientRect(),r=$(s).getBoundingClientRect();return{x:r.left-vr.left,y:r.top-vr.top,w:r.width,h:r.height,cx:r.left-vr.left+r.width/2,cy:r.top-vr.top+r.height/2}};
const toggles=[...document.querySelectorAll('[data-on],[data-off]')].map(el=>({el,on:(el.dataset.on||'').split(' ').filter(Boolean),off:(el.dataset.off||'').split(' ').filter(Boolean)}));
const brand=$('#brandbg'),bl=[...brand.querySelectorAll('.bl')],headEl=$('#head'),footEl=$('#foot'),ins=[...document.querySelectorAll('[data-in]')].map(el=>({el,k:el.closest('.scene').id.slice(2),d:+el.dataset.in})),typs=[...document.querySelectorAll('[data-type]')].map(el=>({el,k:el.closest('.scene').id.slice(2),d:+el.dataset.d,s:el.dataset.type}));
const scenes={};document.querySelectorAll('.scene').forEach(s=>scenes[s.id.slice(2)]=s);
const fields={};TEXTS.forEach(x=>(fields[x.sel]||(fields[x.sel]=[])).push(x));
const streams=STREAMS.map(s=>({...s,lines:[...document.querySelectorAll(s.sel+' .ln')]}));
document.querySelectorAll('.streamed .ln').forEach(l=>l.style.display='none');
const cl=(x)=>Math.max(0,Math.min(1,x)),ease=(x)=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2),lerp=(a,b,p)=>a+(b-a)*p;
const ramp=(t,f,d=.3)=>FLAGS[f]===undefined?0:cl((t-FLAGS[f])/d);
const HOME={cx:1010,cy:540},HEAD=92,CY=HEAD+(720-HEAD)/2;
window.render=function(t){
  const sig=[];let i=0;while(i<BEATS.length-1&&BEATS[i+1].t0<=t)i++;
  const b=BEATS[i];let j=i;while(j>0&&BEATS[j-1].scene===b.scene)j--;
  const sp=cl((t-BEATS[j].t0)/.45),prev=j>0?BEATS[j-1].scene:null,lt=t-BEATS[j].t0;let bo=0;
  for(const k in scenes){const o=k===b.scene?(j===0?1:sp):k===prev?1-sp:0;scenes[k].style.opacity=o;scenes[k].style.visibility=o>0?'visible':'hidden';sig.push(o.toFixed(3));if(scenes[k].classList.contains('card'))bo=Math.max(bo,o)}
  brand.style.opacity=bo;const mix=(a,c)=>Math.round(a+(c-a)*bo),hc=mix(8,4)+','+mix(11,20)+','+mix(22,15);
  headEl.style.background='linear-gradient(rgba('+hc+',.9) 62%,rgba('+hc+',0))';footEl.style.background='linear-gradient(rgba('+hc+',0),rgba('+hc+',.55))';
  const tO=scenes.title?+scenes.title.style.opacity:0;headEl.style.opacity=1-tO;sig.push(tO.toFixed(3)); // the title card is the poster: no caption bar over it
  if(bo>0){bl.forEach((e,n)=>e.style.transform='translate('+Math.sin(t*.35+n*2)*28+'px,'+Math.cos(t*.3+n)*20+'px)');sig.push(Math.round(t*30))}
  for(const g of ins){const p=g.k===b.scene?ease((lt-g.d)/.45):g.k===prev?1:0;g.el.style.opacity=p;g.el.style.transform=p<1?'translateY('+(1-p)*22+'px)':'';sig.push(p.toFixed(3))}
  for(const g of typs){const n=g.k===b.scene?Math.max(0,Math.min(g.s.length,Math.floor((lt-g.d)*50))):g.k===prev?g.s.length:0;g.el.textContent=g.s.slice(0,n);sig.push(n)}
  if(b.clip){const f=Math.max(1,Math.min(CLIPN,1+Math.round((b.clip[0]+Math.min((t-b.t0)*b.clip[2],b.clip[1]-b.clip[0]))*30))),u=CLIPDIR+'/'+String(f).padStart(5,'0')+'.jpg',im=$('#cc-img');if(im.src!==u)im.src=u;sig.push(f)}
  if($('#badge').textContent!==b.badge)$('#badge').textContent=b.badge;
  if($('#act').textContent!==b.act)$('#act').textContent=b.act;sig.push(i);
  for(const g of toggles){let o=1;for(const f of g.on)o*=ramp(t,f);for(const f of g.off)o*=1-ramp(t,f);g.el.style.opacity=o;g.el.style.visibility=o>0?'visible':'hidden';sig.push(o.toFixed(3))}
  for(const s in fields){const el=$(s);const x=fields[s].filter(e=>e.a<=t).pop();let h='';
    if(!x||x.mode==='clear')h=el.dataset.ph?'<span class="ph">'+el.dataset.ph+'</span>':'';
    else{const n=x.mode==='paste'?x.text.length:Math.min(x.text.length,Math.floor((t-x.a)*14));const typing=t<x.a+(x.mode==='paste'?0:x.text.length/14)+.7;
      h=x.text.slice(0,n).replace(/&/g,'&amp;').replace(/</g,'&lt;')+(typing?'<span class="caret"></span>':'');
      el.style.background=x.mode==='paste'&&t-x.a<.8&&!el.classList.contains('bare')?'#fff3b0':'';sig.push(n,typing,t-x.a<.8)}
    if(el.innerHTML!==h)el.innerHTML=h}
  for(const s of streams){const n=t<s.a?0:Math.min(s.lines.length,1+Math.floor((t-s.a)/s.dt));s.lines.forEach((l,k)=>{const d=k<n?'':'none';if(l.style.display!==d)l.style.display=d});sig.push(n)}
  document.querySelectorAll('.tscreen').forEach(el=>{el.scrollTop=el.scrollHeight});
  for(const w of WIPES){const el=$(w.sel),[x0,y0,x1,y1]=el.dataset.box.split(',').map(Number),q=cl((t-w.a)/w.d);el.style.clipPath='inset('+y0+'% '+(100-(x0+(x1-x0)*q))+'% '+(100-y1)+'% '+x0+'%)';sig.push(q.toFixed(3))}
  zoomEl.style.transform='none';
  // cam = [box, max zoom, dx, dy]: the whole box is scaled to fit the frame below the caption bar (up to max zoom) and centred there
  const camOf=(bb)=>{if(!bb||!bb.cam)return null;const r=rect(bb.cam[0]),kk=Math.max(1,Math.min(bb.cam[1],1232/r.w,(720-HEAD-28)/r.h));return{k:kk,x:r.cx+(bb.cam[2]||0)*1280,y:r.cy+(bb.cam[3]||0)*720}};
  const c1=camOf(b),c0=i>0&&BEATS[i-1].scene===b.scene?camOf(BEATS[i-1]):null,zp=ease((t-b.t0)/.9);
  const A=c0||{k:1,...(c1||{x:640,y:360})},Bz=c1||{k:1,x:A.x,y:A.y},Az=c0?A:{...A,x:Bz.x,y:Bz.y};
  const k=lerp(Az.k,Bz.k,zp);let fx=lerp(Az.x,Bz.x,zp),fy=lerp(Az.y,Bz.y,zp);
  // zoomed in, keep the scene's bound box (the recording, else the main window) filling the frame; its top may sit under the caption bar
  const mw=scenes[b.scene].querySelector('[data-bound]')||scenes[b.scene].querySelector('.mwin'),W=mw?rect('#'+mw.id):{x:0,y:0,w:1280,h:720};
  const fit=(f,lo,hi)=>lo<=hi?Math.min(hi,Math.max(lo,f)):(lo+hi)/2,zk=cl((k-1)/.15);
  const tx=k<=1.001?0:zk*fit(640-fx*k,1280-(W.x+W.w)*k,-W.x*k),ty=k<=1.001?0:zk*fit(CY-fy*k,720-(W.y+W.h)*k,HEAD-W.y*k);
  sig.push(k.toFixed(4),tx.toFixed(1),ty.toFixed(1));
  const isApp=!!scenes[b.scene].querySelector('.mwin')&&!scenes[b.scene].hasAttribute('data-real');
  let m=null;for(const x of MOVES)if(x.a<=t)m=x;let p=HOME;
  if(m&&m.scene===b.scene){const to=rect(m.sel),pm=MOVES[MOVES.indexOf(m)-1],from=pm&&pm.scene===m.scene&&document.querySelector(pm.sel).offsetParent?rect(pm.sel):HOME,q=ease((t-m.a)/(m.b-m.a));p={cx:lerp(from.cx,to.cx,q),cy:lerp(from.cy,to.cy,q)}}
  const c=CLICKS.find(c=>t>=c.t&&t-c.t<.6),press=CLICKS.some(c=>t>=c.t-.05&&t-c.t<.12);
  cur.style.left=p.cx+'px';cur.style.top=p.cy+'px';cur.style.transform=press?'scale(.85)':'';cur.style.opacity=isApp?(j===i?sp:1):0;
  sig.push(p.cx.toFixed(1),p.cy.toFixed(1),press,isApp);
  if(c){const q=(t-c.t)/.6,r=12+36*q,o=rect(c.sel);Object.assign(rip.style,{left:o.cx-r+'px',top:o.cy-r+'px',width:2*r+'px',height:2*r+'px',opacity:1-q});sig.push(q.toFixed(3))}else rip.style.opacity=0;
  const rg=RINGS.find(r=>t>=r.a&&t<r.b);
  if(rg){const o=rect(rg.sel),a=Math.min(cl((t-rg.a)/.25),cl((rg.b-t)/.25));Object.assign(ring.style,{left:o.x-4+'px',top:o.y-4+'px',width:o.w+8+'px',height:o.h+8+'px',opacity:a});sig.push(rg.sel,a.toFixed(3),o.y.toFixed(1))}else ring.style.opacity=0;
  zoomEl.style.transform='translate('+tx+'px,'+ty+'px) scale('+k+')';
  return sig.join('|');
};`;

// ---------- build one video ----------
const ts = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
const wrap = (s) => { if (s.length <= 50) return s; const m = s.length / 2; let k = -1; for (let i = 0; i < s.length; i++) if (s[i] === " " && (k < 0 || Math.abs(i - m) < Math.abs(k - m))) k = i; return s.slice(0, k) + "\n" + s.slice(k + 1); };
const report = [];
if (CLIP) {
  const V = VIDEOS.guide, first = V.beats.findIndex((b) => b.scene === "claude");
  V.beats.splice(first, V.beats.filter((b) => b.scene === "claude").length, ...CLIP.beats);
  V.scenes += CLIP.scene;
}
for (const [key, V] of Object.entries(VIDEOS)) {
  if (opt("only") && opt("only") !== key) continue;
  let t = 0, chapter = "", badge = "";
  const beats = [];
  for (const b of V.beats) {
    const pcm = await clip(b.cap), d = pcm.length / 2 / SR;
    const dur = Math.max(LEAD + d + TAIL, MIN_BEAT, b.clip ? (b.clip[1] - b.clip[0]) / b.clip[2] : 0) + (b.hold || 0);
    beats.push({ ...b, ch: (chapter = b.ch || chapter), badge: (badge = b.badge || badge), t0: t, d, dur, pcm });
    t += dur;
  }
  const T = t + 0.4;
  const FLAGS = {}, MOVES = [], CLICKS = [], RINGS = [], TEXTS = [], STREAMS = [], WIPES = [];
  const KEYBOARD = /^#(k-|n-cmd|n-spot)/; // typed in a terminal / Spotlight: no mouse, just the ring
  for (const b of beats) for (const a of b.do || []) {
    if (a.at !== undefined) { const at = b.t0 + a.at; RINGS.push(a.stay ? { a: at, b: b.t0 + b.dur, sel: a.ring } : { a: Math.max(b.t0, at - 0.7), b: at + 0.5, sel: a.ring }); if (a.click) CLICKS.push({ t: at, sel: a.click }); continue; }
    const sel = a.click || a.point || a.type || a.paste;
    const mouse = sel && !KEYBOARD.test(sel);
    const at = b.t0 + Math.max(LEAD + (a.f ?? 0.6) * b.d, mouse ? 1.1 : 0);
    if (mouse) {
      MOVES.push({ a: at - 1.0, b: at - 0.1, sel, scene: b.scene });
      RINGS.push({ a: at - 1.0, b: a.click ? at + 0.4 : b.t0 + b.dur, sel });
      if (!a.point) CLICKS.push({ t: at, sel });
    } else if (sel) RINGS.push({ a: at, b: b.t0 + b.dur, sel });
    if (a.ring) RINGS.push({ a: at, b: b.t0 + b.dur, sel: a.ring });
    if (a.type || a.paste) TEXTS.push({ sel, text: a.text, a: at + 0.25, mode: a.type ? "type" : "paste" });
    if (a.clear) TEXTS.push({ sel: a.clear, text: "", a: at, mode: "clear" });
    if (a.stream) STREAMS.push({ sel: a.stream, a: at, dt: a.dt || 0.15 });
    if (a.wipe) WIPES.push({ sel: a.wipe, a: at + 0.25, d: a.d || 1 });
    if (a.set) FLAGS[a.set] = sel ? at + 0.15 : at;
  }
  RINGS.sort((x, y) => x.a - y.a).forEach((r, i, all) => { if (all[i + 1]) r.b = Math.min(r.b, all[i + 1].a); });
  const BEATS = beats.map(({ scene, badge, act, t0, dur, cam, clip }) => ({ scene, badge, act, t0, dur, cam, clip }));
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><style>${CSS}</style><body>
<div id="brandbg"><i class="bl b1"></i><i class="bl b2"></i><i class="bl b3"></i><div class="dg"></div></div>
<div id="head"><span id="badge"></span><span id="act"></span></div>
<div id="view"><div id="zoom">${V.scenes}
<div id="ring"></div><div id="ripple"></div>
<svg id="cursor" viewBox="0 0 24 24"><path d="M4 2.5 L4 19.5 L8.4 15.3 L11.3 21.8 L14.2 20.5 L11.4 14.2 L17.6 14.2 Z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
</div></div><div id="foot"></div>
<script>const CLIPDIR=${JSON.stringify(CLIP ? pathToFileURL(CLIP.dir).href : "")},CLIPN=${CLIP ? CLIP.n : 0};const BEATS=${JSON.stringify(BEATS)},FLAGS=${JSON.stringify(FLAGS)},MOVES=${JSON.stringify(MOVES)},CLICKS=${JSON.stringify(CLICKS)},RINGS=${JSON.stringify(RINGS)},TEXTS=${JSON.stringify(TEXTS)},STREAMS=${JSON.stringify(STREAMS)},WIPES=${JSON.stringify(WIPES)};${RENDER}</script></body></html>`;
  writeFileSync(join(WORK, `${key}.html`), html);

  // subtitles + chapters
  const cues = (k) => "WEBVTT\n\n" + beats.map((b, i) => `${i + 1}\n${ts(b.t0 + LEAD)} --> ${ts(Math.min(b.t0 + LEAD + b.d + 0.3, b.t0 + b.dur))}\n${wrap(b[k])}\n`).join("\n");
  writeFileSync(join(OUT, `${V.file}.vi.vtt`), cues("cap"));
  writeFileSync(join(OUT, `${V.file}.en.vtt`), cues("en"));
  const chs = beats.filter((b, i) => i === 0 || b.ch !== beats[i - 1].ch);
  writeFileSync(join(OUT, `${V.file}.chapters.vi.vtt`), "WEBVTT\n\n" + chs.map((b, i) => `${i + 1}\n${ts(i ? b.t0 : 0)} --> ${ts(chs[i + 1]?.t0 ?? T)}\n${b.ch}\n`).join("\n"));

  // narration track on the same clock
  const pcm = Buffer.alloc(Math.ceil(T * SR) * 2);
  for (const b of beats) b.pcm.copy(pcm, Math.round((b.t0 + LEAD) * SR) * 2);
  const hdr = Buffer.alloc(44);
  hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write("WAVEfmt ", 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
  hdr.write("data", 36); hdr.writeUInt32LE(pcm.length, 40);
  writeFileSync(join(WORK, `${key}.wav`), Buffer.concat([hdr, pcm]));

  const page = await browserApp.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +opt("scale", "1.5") }); // 1.5 → 1920×1080 frames: screen text stays legible
  await page.goto("file://" + join(WORK, `${key}.html`));
  await page.evaluate(() => document.fonts.ready);
  const settle = () => page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => i.decode().catch(() => {}))));
  const shot = async (tt, type = "png") => { await page.evaluate((x) => window.render(x), tt); await settle(); return page.screenshot({ type, ...(type === "jpeg" && { quality: 88 }) }); };
  writeFileSync(join(OUT, `${V.file}.jpg`), await shot(1.4, "jpeg"));
  if (args.includes("--stills")) {
    const dir = join(WORK, `stills-${key}`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    for (const [i, b] of beats.entries()) {
      writeFileSync(join(dir, `${String(i + 1).padStart(2, "0")}a.png`), await shot(b.t0 + Math.min(b.dur - 0.1, LEAD + 0.7 * b.d + 0.4)));
      writeFileSync(join(dir, `${String(i + 1).padStart(2, "0")}b.png`), await shot(b.t0 + b.dur - 0.1));
    }
  } else {
    const mp4 = join(OUT, `${V.file}.mp4`);
    const ff = spawn(FFMPEG, ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-i", join(WORK, `${key}.wav`),
      "-c:v", "libx264", "-preset", "slow", "-crf", opt("crf", "20"), "-tune", "animation", "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", String(FPS * 2),
      "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "96k", "-ac", "1",
      "-t", T.toFixed(3), "-movflags", "+faststart", mp4 + ".tmp.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
    let last = "", buf;
    for (let f = 0, n = Math.ceil(T * FPS); f < n; f++) {
      const sig = await page.evaluate((x) => window.render(x), f / FPS);
      if (sig !== last || !buf) { await settle(); buf = await page.screenshot({ type: "png" }); last = sig; }
      if (!ff.stdin.write(buf)) await once(ff.stdin, "drain");
      if (f % 300 === 0) process.stdout.write(`\r${key} frame ${f}/${n}`);
    }
    ff.stdin.end();
    const [code] = await once(ff, "close");
    if (code) throw new Error("ffmpeg failed: " + code);
    renameSync(mp4 + ".tmp.mp4", mp4);
  }
  await page.close();
  report.push(`\n${N} · ${V.file}: ${T.toFixed(1)} s, ${beats.length} beats\n` + beats.map((b, i) => `${String(i + 1).padStart(2)} ${b.t0.toFixed(1).padStart(6)}s  ${b.badge.padEnd(24)} ${b.cap}`).join("\n"));
}
await browserApp.close();
console.log(report.join("\n"));
console.log(`\nvoice: ${USE_11 ? `ElevenLabs ${VOICE} (${MODEL})` : "macOS say -v Linh (placeholder)"}; ElevenLabs characters spent this run: ${charsSpent}`);
