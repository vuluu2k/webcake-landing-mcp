# <img src="docs/assets/webcake-icon.svg" alt="Webcake" width="26" height="26" align="absmiddle"> WebCake Landing MCP

**English** · [Tiếng Việt](./README.vi.md)

[![npm version](https://img.shields.io/npm/v/webcake-landing-mcp?color=cb3837&logo=npm)](https://www.npmjs.com/package/webcake-landing-mcp)
[![npm downloads](https://img.shields.io/npm/dm/webcake-landing-mcp?color=cb3837&logo=npm)](https://www.npmjs.com/package/webcake-landing-mcp)
[![GitHub stars](https://img.shields.io/github/stars/vuluu2k/webcake-landing-mcp?style=social)](https://github.com/vuluu2k/webcake-landing-mcp/stargazers)
[![MCP](https://img.shields.io/badge/Model_Context_Protocol-server-6E56CF)](https://modelcontextprotocol.io)

> **Describe a landing page in plain words — your AI builds it, checks it, and ships it straight to WebCake.**

> ⭐ **If this saves you an afternoon of dragging boxes, [give it a star](https://github.com/vuluu2k/webcake-landing-mcp) — it's a one-dev project and every star keeps it alive.**

> *"Build a landing page for my coffee shop — a hero with a sign-up button, a 3-feature section, and a lead form. Save it to my workspace."*

…and a real, **editable** WebCake page appears in your account. No dragging boxes, no learning the schema, no hand-writing JSON.

---

## 🧩 How it works

This server is the **bridge** between your AI assistant and WebCake. The AI never *guesses* what a WebCake
page looks like — it asks this MCP, which knows the entire element model, validates the result, and saves it for you.

```text
   You              AI assistant            webcake-landing MCP            WebCake
  ┌──────┐  prompt  ┌────────────┐  tools  ┌──────────────────────┐  API  ┌──────────┐
  │ idea │ ───────► │  Claude /  │ ──────► │ • knows the element  │ ────► │  a real  │
  │      │          │  Cursor /  │         │   model + AI hints   │       │ editable │
  │      │ ◄─────── │  Windsurf  │ ◄────── │ • builds + validates │ ◄──── │  page in │
  └──────┘ page URL └────────────┘ result  │ • saves to your acct │       │  WebCake │
                                           └──────────────────────┘       └──────────┘
```

1. **You ask** in plain language — goal, brand, sections, CTA, form fields.
2. **The AI learns the model** from the MCP: the element catalog, the absolute-positioning canvas, the event vocabulary — so it builds a *real* WebCake page, not a guess.
3. **It assembles + validates** the full `{ page, popup, settings, options }` JSON. `validate_page` catches off-canvas boxes, dangling CTAs, and missing form fields **before** anything is saved.
4. **It persists** to your WebCake account — dry-run preview first, then for real.
5. **You get an editor link** — open it, tweak, publish. The AI did the heavy lifting.

### Why it's reliable

| | |
|---|---|
| 📚 **Knows the real model** | Serves WebCake's actual element catalog (40+ types — hero, form, countdown, gallery, product list…), each with its exact `specials` and AI hints, drawn straight from the editor's renderers. |
| ✅ **Validates before saving** | Structural + semantic checks (unique ids, on-canvas layout, working CTAs, unique form fields) so the page isn't broken when it lands. |
| 🛡️ **Safe by default** | Every write is **dry-run first** (preview the request, token masked) — nothing touches your account until you confirm. |
| ✏️ **Edits surgically** | Ask for one change ("make the CTA green") and it edits *only* that element — every other id, coordinate, and block stays exactly as it was. |

> 💡 **Lead-gen, events, invitations, app promos** — or **selling COD/online**? It speaks WebCake's commerce model too (product lists, variations, cart).

---

## ✨ What you can build

One sentence to your AI → a finished, **editable** WebCake page. A taste of what people ship with it:

| | Just say… |
|---|---|
| 🧲 **Lead-gen landing** | *"A SaaS waitlist page — hero, 3 benefits, an email-capture form."* |
| 🛒 **COD / online store** | *"A one-product page for my skincare serum — gallery, price, variations, an order form with cart."* |
| 🎟️ **Event / webinar** | *"A registration page for Saturday's webinar — countdown, agenda, sign-up form."* |
| 💌 **Invitation** | *"A wedding invite — names, date, a map, an RSVP form."* |
| 📱 **App promo** | *"A page for my fitness app — phone mockups, feature list, App Store + Google Play buttons."* |
| ⚡ **Flash sale** | *"A flash-sale page — big countdown, discounted product grid, a sticky Buy button."* |
| 🔗 **Link-in-bio** | *"A link-in-bio for my creator profile — avatar, short bio, 5 link buttons, socials."* |
| 🎉 **Product launch** | *"A launch page for v2 — hero, what's-new list, an early-access form."* |

…then **"make the CTA green"** or **"add a 4th feature"** and it edits *only* that block — every other id and coordinate stays exactly where it was.

> 🤖 Works in **Claude Desktop, Claude Code, Cursor, Windsurf, Augment, Codex, Antigravity, Gemini CLI, Cline, Kiro, OpenCode**, or any MCP-capable client — and the **reference + generation tools need zero setup**, so you can try it before you even sign in.

---

## Under the hood

MCP (Model Context Protocol) server that teaches AI agents how to build a complete
**WebCake landing-page source JSON** from a requirement — and persist it to a WebCake backend.

It exposes the element catalog, per-element usage hints + `specials`, the full page JSON Schema,
valid element/page skeletons, a page validator, and tools to create or edit pages on the backend.
The AI agent produces the full `{ page, popup, settings, options, cartConfigs }` JSON; `create_page`
persists it and auto-publishes (build + `publish_html`) so the preview renders immediately (the edit
tools save source-only — re-publish via `publish_page` after edits).

| Method | Best for | Auth |
|--------|----------|------|
| **npx (local)** — runs on your machine | Personal daily use, full control | browser sign-in (`install` / `login`), or none (reference tools) |
| **Hosted URL** — use our live server, nothing to install | No Node.js, teams, the claude.ai dialog | the URL + **Connect** (browser sign-in) |

The **reference + generation tools** (`get_generation_guide`, `list_elements`, `validate_page`, …) and the **ingest tools** (`ingest_html`, `ingest_url` — turn an existing HTML or URL into a layout anchor so the AI can recreate or adapt it) work with **zero config**; only the **persistence tools** (`create_page`, `update_page`, `add_section`, `patch_page`, `publish_page`, `list_pages`, `find_pages`, `get_page`, `list_organizations`) need you to be signed in. Credentials resolve in order: **per-request header → env var → saved `auth.json`** (`login`).

---

## 🚀 Get connected

The server is live at **`https://mcp.toolvn.io.vn/mcp`**. Give your AI app that link, press **Connect**, and sign in to
WebCake in the browser — there is no token or password to copy anywhere. Pick your app:

### Claude on the web (claude.ai) or the Claude desktop app

1. Click **Plugins** in the left sidebar, then **Add** (top right) → **Add custom connector**.
2. Paste `https://mcp.toolvn.io.vn/mcp` into **Server URL** → **Continue**.
3. Type a **Name** (e.g. WebCake Landing); "Sign-in method" is already OAuth. Click **Add**.
4. The WebCake page opens → click **Connect** (sign in to WebCake first if asked). Claude shows "Connected to …" and
   WebCake appears under **Plugins → Your plugins**.

On a Team / Enterprise plan an owner adds the connector once; members then only press Connect.

### ChatGPT (on the web, chatgpt.com)

1. Go to **Plugins** → **Add** → **Add custom MCP server**.
2. Name it WebCake Landing, paste `https://mcp.toolvn.io.vn/mcp` as the connection URL, authentication **OAuth**.
3. Tick the "I understand and want to continue" box → **Create as plugin** → **Continue to WebCake …**.
4. On the WebCake page click **Connect**. WebCake Landing is listed under your personal plugins.

The phone app can't add custom servers; older ChatGPT versions keep this under Settings → Apps & Connectors → Advanced
(Developer mode).

### Claude Code

```bash
claude mcp add --transport http webcake-landing https://mcp.toolvn.io.vn/mcp
```

Then inside Claude Code type `/mcp`, pick **webcake-landing**, choose **Authenticate** → sign in in the browser → connected. (Or run `claude mcp login webcake-landing` in your shell.)

### Cursor, VS Code, Windsurf and other apps

Add the URL only — the app shows a **Connect** / **Needs login** button and opens the WebCake sign-in.

Cursor — `.cursor/mcp.json` (or `~/.cursor/mcp.json` for every project):

```json
{ "mcpServers": { "webcake-landing": { "url": "https://mcp.toolvn.io.vn/mcp" } } }
```

VS Code — `.vscode/mcp.json`:

```json
{ "servers": { "webcake-landing": { "type": "http", "url": "https://mcp.toolvn.io.vn/mcp" } } }
```

Windsurf — `~/.codeium/windsurf/mcp_config.json`:

```json
{ "mcpServers": { "webcake-landing": { "serverUrl": "https://mcp.toolvn.io.vn/mcp" } } }
```

Any other client: add a remote (Streamable HTTP) MCP server with that URL; clients that support MCP sign-in handle the
rest (the server answers `401` with OAuth protected-resource metadata).

**No Connect button?** Reload or fully restart the app · remove the server and add it again · sign in to webcake.io in
your browser first · check the URL ends in `/mcp` with nothing after it.

<details>
<summary><b>Advanced: run it locally with <code>npx</code></b> (needs Node.js 18+)</summary>

```bash
# Opens the browser — click Connect; every AI app found on this computer is configured (prod)
npx -y webcake-landing-mcp@latest install

# Developers only — step by step: environment, browser login, org, IDE(s)
npx -y webcake-landing-mcp@latest install --dev

# Remove the server from every IDE config
npx -y webcake-landing-mcp@latest uninstall
```

`install` asks nothing: it opens your browser so you can click *Connect*, then adds a `webcake-landing` entry to every AI
app it finds (`claude-desktop`, `claude-code`, `cursor`, `windsurf`, `augment` (VS Code), `codex`, `antigravity`,
`gemini`, `cline`, `kiro`, `opencode`). Your other servers are kept and each changed file is backed up as
`<file>.webcake-landing-backup`. No AI app found? It says so and exits with an error — install one, or name it with
`--ide`. Staging or local: `--dev`, or `--env staging` / `--env local`. All flags: `install --help`.

> **Troubleshooting (Claude Desktop):** compare the path(s) printed by `install` with **Settings → Developer → Edit Config**,
> and fully quit Claude Desktop (tray icon → Quit) before reopening.

Hand-written per-IDE config, shell-script installers or a cloned local build → **[docs/manual-install.md](docs/manual-install.md)**.

</details>

---

## ⚙️ Configuration

The quick version — only the **persistence tools** need any of this:

```bash
npx -y webcake-landing-mcp login    # opens the browser once to sign in (saved to ~/.webcake-landing-mcp/auth.json)
```

…or set `WEBCAKE_ENV` (`local` | `staging` | `prod` — fills in all base URLs).

For `publish_page` to actually put a page **live**, a build host is needed (it renders the
`app`/`app_css` that the live `publish_html` route requires):
- `prod` preset auto-configures `https://build.webcake.io` — no extra setup (the preset applies when the env resolves to `prod`: `WEBCAKE_ENV=prod`, `--env prod`, or `x-webcake-env: prod`).
- For staging/local, set `WEBCAKE_BUILD_BASE=<url>` on the server (per-request `x-webcake-*-base` headers are ignored over HTTP).
- Without it, `publish_page` falls back to a legacy source-only save with `rendered:false, live:false` + a warning — nothing goes live.
- A page is only **permanently** live with a `custom_domain`; without one the returned `/preview/<page_id>` link expires ~10 minutes after the publish.

Everything else — the full env-var table, environment presets, per-request headers for the hosted
server, and the `login` browser flow (+ backend contract) — lives in
**[docs/configuration.md](docs/configuration.md)**.

---

## 📚 Docs

| Guide | What's inside |
|-------|---------------|
| **[Connect your IDE / claude.ai](docs/connect-mcp.md)** | Step-by-step connection for every client (npx & hosted URL), troubleshooting table. |
| **[Configuration](docs/configuration.md)** | Env vars, `--env` presets, browser `login`, per-request headers. |
| **[Tools reference](docs/tools.md)** | All 23 tools in detail + the step-by-step workflow + model notes. |
| **[Usage examples](docs/usage-examples.md)** | Three end-to-end walkthroughs: build from a brief, surgical edit, inspect a type. |
| **[Manual / advanced install](docs/manual-install.md)** | Shell installers, cloned builds, hand-written per-IDE config. |
| **[Page-element schema](docs/page-element-schema.md)** | The full element-model reference (+ [every special/event](docs/element-specials-reference.md)). |

---

## 🧰 The tools at a glance

23 tools in five groups — full descriptions in **[docs/tools.md](docs/tools.md)**:

| Group | Tools | Needs |
|-------|-------|-------|
| **Reference** | `get_generation_guide` · `list_elements` · `get_element` · `get_page_schema` | nothing |
| **Generation** | `new_element` · `new_page_skeleton` · `validate_page` · `layout` (exact centering/row/grid/stack coordinates, both breakpoints) | nothing |
| **Media** | `search_images` (real Pexels stock photos) · `get_icon_svg` (Material Symbols / Font Awesome icon names → inline SVG via Iconify) · `upload_images` (re-host external images, data: URIs, or local file paths from the user's machine — files into your media collection when Webcake creds **and** an org are available; the org is required and must match the page's, so settle it up front — 1 org auto-selects, 2+ with none chosen returns `organization_required` + the list; no JWT → the public CDN) · `render_preview` (screenshot a page/URL so the model can see + compare it) · `review_clone` (score a clone against its source — text coverage, position, line wraps, font size/family, page height — and list the worst mismatches; needs Playwright) | nothing |
| **Ingest** | `ingest_html` · `ingest_url` (recreate an existing page) | nothing |
| **Persistence** | `list_organizations` · `create_page` · `list_pages` · `find_pages` · `get_page` · `update_page` · `add_section` · `patch_page` · `publish_page` | `WEBCAKE_API_BASE` + `WEBCAKE_JWT` |

Every write **defaults to `dry_run=true`** — it previews the exact request (token masked) and only
touches your account when you re-run with `dry_run=false`.

## Suggested prompt

> Build me a WebCake landing page for &lt;brand/offer&gt;. Use the webcake-landing MCP:
> call `get_generation_guide`, `new_page_skeleton`, then `get_element` for each element type you use,
> assemble the `{ page, popup, settings, options }` JSON, `validate_page` until zero errors,
> then `create_page` (dry-run first).

---

## ⭐ Like the idea? Drop a star

This is a solo, open-source project — every ⭐ genuinely keeps it moving and helps other builders discover it.

- ⭐ **[Star the repo](https://github.com/vuluu2k/webcake-landing-mcp)** — 2 seconds, huge motivation.
- 🐛 **[Open an issue](https://github.com/vuluu2k/webcake-landing-mcp/issues)** — a bug, a missing element type, or just an idea.
- 🔁 **Share it** with anyone still building landing pages box by box.

[![Star History Chart](https://api.star-history.com/svg?repos=vuluu2k/webcake-landing-mcp&type=Date)](https://star-history.com/#vuluu2k/webcake-landing-mcp&Date)

> Built with ❤️ for the WebCake community. Thanks for being here.
