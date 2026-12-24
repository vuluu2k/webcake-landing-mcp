# Changelog

**English** · [Tiếng Việt](./CHANGELOG.vi.md)

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.29.0] - 2026-12-24

### Added
- The server offers two MCP prompts, `create_landing_page` and `clone_landing_page`, that start the create or clone workflow from a short brief or a URL.
- `get_generation_guide` returns a `worked_example`, a small complete page with a hero section, an order form and a thank-you popup.
- `get_element` includes an example for `section`, `form`, `group`, `carousel`, `gallery`, `countdown`, `video`, `list-paragraph` and `line`.

### Changed
- The server instructions open with short routes for creating, cloning and editing a page, so clients that show only the start of the instructions still receive them.
- The guide from `get_generation_guide` tells the AI to copy a live page with `clone_page`, then `create_page` and `review_clone`, and explains how to fix the reported issues.
- Tool usage examples in `inputSchema.examples` show realistic calls instead of generic sample values.
- The descriptions of `clone_page`, `review_clone`, `ingest_html` and `get_page` are shorter.

### Fixed
- The install videos on the guide page zoom in on the area being used without cutting off its edges, with larger Terminal text.

## [1.28.1] - 2026-12-22

### Changed
- Both install videos on the guide page are sharper, at 1920×1080.
- The browser, app and Terminal windows in the install videos fill the whole frame, with no background showing around them.
- The Claude recording in the install video blurs only personal information, so the plugin list and the Webcake entry are clearly visible.

### Fixed
- The timeline dots in the guide page's "What's new" section sit centred on the line.

## [1.28.0] - 2026-12-21

### Added
- The guide page has a "How it works" section with a diagram of the You → AI → MCP → Webcake flow.

### Changed
- The install video fills its frame, and its subtitles are wider and centred.

## [1.27.0] - 2026-12-21

### Added
- The guide page has a "Useful features" section with illustrations and a "What's new" section, and its opening shows a title with a chat-to-page illustration plus "Install now" and "See features" buttons.

### Changed
- The guide page uses the Webcake brand colours taken from the logo, with smaller body text, and its sections now run features, install, what's new, then FAQ.
- The install video's copy-button scene uses screenshots of the real guide page before and after the click instead of a simulation.
- The social preview image (og.png) is redrawn in the new colours.

## [1.26.1] - 2026-12-21

### Changed
- The guide page ships with less unused text, CSS and icons left over from the 1.26.0 simplification, so it loads a little lighter.

## [1.26.0] - 2026-12-21

### Added
- The guide page offers two ways to connect as equal choices, "Connect with a link" and "Install with npx", and picking one also switches the install video (and the other way round). A 2×2 table sums up what the server does: building landing pages, copying an existing page, images and content, and checking and publishing, each with its tool names.

### Changed
- The guide page is much shorter: a one-line intro, the video and connect steps, the feature table, the FAQ and the footer. The 3D scene, the section menu and the long sections are gone, and the npx install is no longer hidden under "Advanced".

## [1.25.0] - 2026-12-21

### Added
- The guide page has two install videos behind tabs: "Connect with a link" shows real recordings of adding the connector in Claude, ChatGPT and Gemini plus Claude Code, and "Install with npx" walks through the one-line install. Each has Vietnamese and English captions, chapters and its own poster, with a natural ElevenLabs voice.

### Changed
- The guide page now has a calm, solid look: plain background, solid cards with a thin border, a solid menu bar and a smaller 3D illustration, with no frosted glass, glow or grid effects; text contrast stays at 7:1 or more.
- The Claude and ChatGPT steps follow the apps' current screens (Claude: Plugins → Add → Add custom connector → Server URL → Name → Add), and the button on the WebCake sign-in page is called "Connect" everywhere.

## [1.24.0] - 2026-12-21

### Added
- The guide page at `/` opens with a narrated install video (Vietnamese voice, captions in Vietnamese and English, chapters for Claude, ChatGPT and Gemini). It starts muted with captions shown under the picture, and a large "Turn on sound" button replays it with the voice; the files are served from `/guide/` with range requests so the video can be seeked.

### Changed
- Connecting no longer involves copying a token or a `?jwt=` link: the guide page and README now walk through picking your app (Claude web or desktop, ChatGPT, Gemini, Claude Code, Cursor, VS Code or another app), adding the connection link, pressing Connect and signing in to WebCake. The one-line `npx` install moved under an "Advanced" section.
- The guide page is easier to read: text contrast of at least 7:1, a clear focus ring, 44px touch targets, nothing shown by colour alone, and no 3D scene when the system asks for reduced motion.

## [1.23.0] - 2026-12-21

### Added
- `clone_page` now returns pictures of the source page next to its draft: a 512px-wide overview, then one picture per source section labelled with the summary's `SECTIONn`, so the model can read colours, images and spacing the measurement misses and compare the built page against them.

### Changed
- Before the section pictures are taken, the page's resize and media-query handlers are held, its layout is left to settle, scroll-reveal content and animations are shown at their final state, and floating layers (popups, cookie bars, chat buttons) are hidden, so sliders no longer appear blank and overlays no longer cover the pictures.
- `clone_page` adds a capture warning when images on the source page were still loading or failed, so a blank spot is not mistaken for empty design.

## [1.22.2] - 2026-12-18

### Changed
- Every MCP tool now publishes its sample call in `inputSchema.examples` instead of an `Example:` line appended to its description, so tool descriptions are shorter and the example sits where MCP trust scoring reads it.

## [1.22.1] - 2026-12-17

### Changed
- Every MCP tool description now ends with an `Example:` line showing a call with its required arguments, so agents see a valid invocation for each tool.
- Tool and parameter descriptions across the reference, generation, media, ingest, clone, persistence and API gateway tools (including `create_page`, `get_page`, `find_pages` and `list_pages`) are shorter, which cuts the tokens spent on the tool list.
- The server instructions now say the page is not done while `validate_page` warnings remain, instead of forbidding the agent from telling the user it is done.

### Fixed
- Fixed a known vulnerability (CVE) in the `css-what` dependency.

## [1.22.0] - 2026-12-10

### Added
- New `review_clone` tool scores how closely a clone matches its original source page at 1200px and 420px (text coverage, position, line wrapping, font size, font family, and page height, 0–100 per breakpoint) and lists the worst mismatches so they can be fixed with `patch_page`.

### Changed
- `clone_page` now measures a text element's position and line count from its actual rendered line boxes instead of its element box, so flex-centered or padded labels land where they visually sit and get the right amount of one-line slack.
- `clone_page` now detects the font size, weight, and family that most of an element's characters are actually rendered in (e.g. a heading built from sized `<span>`s) and uses that as the text block's own style, instead of the block element's own computed style.
- `clone_page` now preserves each inline text run's own font size (as `em`) and font family, in addition to color, weight, italic, and underline, so inline code or differently sized spans keep their look.
- `clone_page` now corrects for CSS transform scaling when measuring text, so text inside a scaled container (e.g. `transform: scale()`) is captured at its visually rendered size instead of its unscaled computed size.
- `clone_page` now compensates for the renderer's whole-pixel rounding of `font-size` by adjusting `line-height` and the text box width, so cloned lines wrap at the same words as the source; a fractional `letter-spacing` is now written to `specials.custom_css` in `em` units instead of being rounded away to zero.
- `clone_page` now keeps a muted, looping, autoplaying `<video>` in the source autoplaying in the clone, instead of requiring a click to play.

### Fixed
- Fixed a race condition in `clone_page`'s lazy Playwright loader where concurrent first calls could see a stale, not-yet-loaded module instead of waiting for the same in-flight import.

## [1.21.0] - 2026-12-10

### Added
- `clone_page` and `ingest_url`/`ingest_html` now preserve self-hosted fonts split into `unicode-range` subsets (e.g. next/font, Fontsource, and latin+vietnamese subset pairs), which `settings.fontGroups` cannot express: each used family's `@font-face` rules are kept verbatim and written as a single `<style data-wc-fonts>` block in `settings.bhet`, replacing any prior block on re-apply; the referenced font files are still re-hosted to the media collection on save.
- `clone_page` now also reads `@font-face` rules straight from the browser's own stylesheet objects (CSSOM), not just the page's static CSS, so fonts injected by JavaScript or CSS-in-JS (including next/font) are captured too.

## [1.20.2] - 2026-12-09

### Internal
- Renamed the internal `OAUTH_CALLBACK` constant to `CALLBACK_PATH` in the OAuth callback route so static analysis no longer misclassifies the cookie's `Path=` value as sensitive data; no behavior change.

## [1.20.1] - 2026-12-05

### Fixed
- The OAuth pending-authorization cookie set by `/authorize` and its matching server-side pending session now live for 30 minutes instead of 10, since logging into PancakeID and picking a workspace can take longer than that; a `/oauth/callback` request that arrives without that cookie (expired, or opened in a different browser) now redirects back to the connecting app's `redirect_uri` with `error=invalid_request` instead of showing a dead-end "This connection was not started in this browser" page, so the app can offer the user a way to reconnect.

## [1.20.0] - 2026-12-04

### Added
- The OAuth server now allow-lists `oauth-redirect.googleusercontent.com` (Google Assistant / Actions) as a redirect host, and additionally allows any `https://` redirect URI whose hostname is `pancake.vn` or a subdomain of it, so `/authorize` requests from these clients are no longer rejected as an unknown `redirect_uri`.

## [1.19.0] - 2026-12-04

### Added
- The OAuth server now allow-lists redirect hosts for Gemini web connector, Mistral Le Chat, Perplexity, Microsoft Copilot Studio, Postman, Gemini Enterprise/Agentspace, Microsoft 365 Copilot agents, Manus, Dify, n8n Cloud, Zapier, Make, Smithery, Raycast, and Poe, plus an exact-match allowance for the Cursor `cursor://anysphere.cursor-mcp/oauth/callback` custom-scheme callback and a dedicated TP Solar connector callback URL, so Dynamic Client Registration and `/authorize` requests from these clients are no longer rejected as an unknown `redirect_uri`.

### Fixed
- `install` now writes the Antigravity MCP server config to both `~/.gemini/config/mcp_config.json` (newer builds) and `~/.gemini/antigravity/mcp_config.json` (older builds), and `uninstall` removes it from both, instead of only the older path which newer Antigravity builds no longer read.

## [1.18.4] - 2026-12-02

### Fixed
- `render_preview` no longer accepts a per-request `x-render-screenshot-base` header to choose which screenshot proxy host this server calls, since a remote caller could use it to make the server send requests to an attacker-controlled host (SSRF); the proxy host is now only the operator's own `RENDER_SCREENSHOT_BASE` environment variable.
- `api_get`/`api_call` now reject a `path_params` value of `"."` or `".."`, since `encodeURIComponent` leaves those unchanged and the URL parser then resolves them onto a different, otherwise-denied route, bypassing the gateway's allow/deny list.
- `login`'s AppleScript helper that refocuses the terminal app now escapes a literal backslash before escaping quotes in the app name, instead of only escaping quotes, closing an AppleScript-injection gap for app names containing a backslash.

## [1.18.3] - 2026-12-01

### Fixed
- The OAuth `/authorize` consent page no longer trusts the `client_host`/`client_name` query parameters on its own login link to decide which app it displays, since those parameters are attacker-forgeable and could make the page show the wrong requesting app; it now calls a new `GET /oauth/client-info?state=…` endpoint that looks up the pending `/authorize` request's client by its server-held `state` and returns only that client's real host and name, without consuming the pending request.

## [1.18.2] - 2026-12-01

### Fixed
- `render_preview`'s self-hosted Playwright screenshot route now launches Chromium with its sandbox enabled by default, instead of always passing `--no-sandbox`, so a renderer exploit on a caller-chosen URL can no longer escape straight to the host process's user; a host that cannot provide the required unprivileged user namespace or seccomp profile can opt back out with `CHROMIUM_NO_SANDBOX=1`, which now also logs a startup warning, and a Chromium launch failure now logs its real cause (e.g. "No usable sandbox!") instead of only a generic 502.

## [1.18.1] - 2026-12-01

### Fixed
- OAuth authorization codes and access/refresh tokens issued by the remote HTTP server (`serve`) are now looked up by their sha256 hash in both the in-memory and Postgres stores, instead of the raw value, so a leaked database row can no longer be replayed as a live bearer token; the raw token itself is still returned to the client only once, at issuance.
- The wrapped Webcake credential (`ljwt`/`wsid`) behind each OAuth token is now AES-256-GCM encrypted at rest in Postgres when the new `WEBCAKE_TOKEN_KEY` environment variable (base64 of 32 bytes) is set; without it, credentials are still stored as plaintext and `serve` logs a one-time startup warning, existing plaintext rows are migrated to the encrypted format automatically in batches of 500 without invalidating sessions already in use, and `serve` now refuses to start if `WEBCAKE_TOKEN_KEY` is set but malformed.
- Revoking a dead Webcake JWT now also matches stored OAuth tokens by the credential's sha256 hash, since the stored `ljwt` is encrypted with a random IV per row and can no longer be compared directly.

## [1.18.0] - 2026-12-01

### Fixed
- The remote HTTP server (`serve`) now blocks `render_preview`, `ingest_url`, `clone_page`, and image/font re-hosting (`upload_images` and the automatic re-host on `create_page`/`update_page`/`add_section`) from reaching loopback, private, link-local, CGNAT, multicast, and cloud-metadata addresses — including through a redirect chain or an IPv6-mapped/translated address — instead of only checking the first hop; the stdio server still allows a `localhost` page the user explicitly passed in, but blocks the LAN for a public page's own redirects and subresources.
- The `/mcp` endpoint now rejects request bodies over 20 MB and the OAuth token/registration endpoints over 64 KB with an HTTP 413, and an oversized body now actually reaches the client as a 413 instead of resetting the connection (`EPIPE`/`ECONNRESET`).
- Redeeming a `refresh_token` now requires that it be presented with the same `client_id` it was issued to; a mismatched `client_id` gets `invalid_grant` and leaves the token valid (previously any `client_id` could redeem — and silently invalidate — another client's refresh token), and omitting `client_id` still works without weakening the original binding.
- The OAuth login callback now carries the token, session id and state through the URL `#fragment` instead of a `?query`, serving a small same-origin page that reads them and re-submits as a POST — keeping the credential out of server access logs, browser history and the `Referer` header; the previous `?token=&wsid=&state=` form is still accepted for compatibility, and the `/authorize` consent screen now shows the requesting app's host and name.
- A long-idle HTTP MCP session (30+ minutes) is now closed automatically, the server caps itself at 500 concurrent sessions and each credential at 20, and a new `initialize` call is checked once against the Webcake backend (closing the session with 401 if the JWT is rejected) before a session is created — so a flood of fake `initialize` calls can no longer evict real sessions or exhaust the process.
- `upload_images` and the automatic image/font re-hosting on save now accept a response with no `content-type` or `application/octet-stream` by sniffing the file's magic bytes, instead of skipping it; the file type is never guessed from the URL or `#hash` anymore.
- `render_preview`'s `width` and `band_height` parameters are now clamped to 320–1920 and 200–4000 respectively, instead of accepting any value.

## [1.17.1] - 2026-12-01

### Fixed
- The hosted remote-connector OAuth flow now rejects Dynamic Client Registration and `/authorize` requests whose `redirect_uri` is not a known MCP client callback (claude.ai, claude.com, chatgpt.com, platform.openai.com, vscode.dev, insiders.vscode.dev) or an `http://localhost`-style loopback URI, instead of accepting any absolute `http(s)` URL; extra hosts can be allow-listed via `WEBCAKE_OAUTH_REDIRECT_HOSTS`.
- The OAuth `/authorize` step now sets a short-lived cookie tying the pending request to the browser that started it, and `/oauth/callback` refuses to complete without that cookie, so a login link carrying someone else's `state` can no longer bind a victim's login to an attacker's client.
- The remote HTTP server no longer accepts `api_base`/`app_base`/`builder_base` query parameters or any `x-webcake-*-base` header from callers, closing a path for a remote caller to redirect backend calls to a host of their choosing; and `x-webcake-env: local` is now ignored unless the server process itself is running with `WEBCAKE_ENV=local`.
- An empty `x-webcake-jwt` header is now treated the same as a missing one when OAuth is enforced, instead of being accepted as a present credential.

### Internal
- Upgraded the `zod` dependency from 3 to 4 to patch GHSA-mrhx-c7xc-m3w5, and switched the storefront tool's schema generation to zod 4's built-in `z.toJSONSchema`, removing the `zod-to-json-schema` dependency.

## [1.17.0] - 2026-11-28

### Fixed
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now dismiss cookie/consent/newsletter banners, promo modals and chat widgets (clicking their accept/close control first, in Vietnamese and English) before measuring, instead of capturing them as part of the design.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now turn a fixed site header into the first section's native sticky instead of a floating overlay layer, as long as the page leaves room for it.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now look through a single wrapper `div` inside a tall `<main>` (e.g. `<main><div>…`) when splitting it into sections, and give a fully transparent section the background color of the wrapper it was split from instead of the page background; an empty band left over from a fixed header (a spacer) no longer becomes its own blank section.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now draw a badge or pill absolutely positioned over a link (e.g. a "BUY 1 GET 1" tag on a menu item) as its own box and text instead of merging it into the link's single text run.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now keep a form field that sits outside any `<form>` (e.g. a standalone search box) as a painted box with its placeholder text, instead of dropping it entirely.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now measure the children of a zero-size, non-clipping wrapper (e.g. an inline `<a>` around an absolutely positioned ticker item) instead of skipping them as hidden.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now keep a mobile layout's self-hosted `font-family` with its generic fallback (e.g. `'pangea', sans-serif`) instead of dropping to the browser's serif default while the font is still loading.
- `clone_page` and `ingest_html`/`ingest_url` with `intent:'clone'` now hide the elements a mobile layout actually removes (e.g. a desktop nav collapsed into a burger menu) whenever the same section band is present on mobile, instead of only when most of the section's elements matched; a desktop header that previously matched too little is no longer left scaled down and crowded on mobile.

## [1.16.2] - 2026-11-28

### Fixed
- `login` and the OAuth connect flow now also capture the landing session id (`wsid`, the SPA's `lwsid` cookie) alongside the JWT and persistence calls send it to the backend as an `x-session-id` header (sourced from the saved login, the `WEBCAKE_SESSION_ID` env var, or the `x-webcake-session-id` request header); the backend's `/users/@me` route requires this header and previously failed without it.

## [1.16.1] - 2026-11-25

### Fixed
- `validate_page`'s text height estimate now matches the renderer's actual `line-height: 1.5` default (previously assumed 1.4), so a `text-block` with no `styles.lineHeight` no longer gets flagged as under-sized by about 7% and overlapped by the element below it; the badge/pill height formula in the generation guide is updated to match.

## [1.16.0] - 2026-11-25

### Added
- `list_pages`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page`, and `publish_page` now accept an `organization_id` argument (an organization id, or `'personal'`) to scope the call to the page's organization; with 2+ organizations and none chosen they return `ok:false reason:'organization_required'` together with the organization list instead of silently missing the page.
- `get_page` now remembers which organization a page belongs to, so later `update_page`/`add_section`/`patch_page`/`publish_page` calls on the same `page_id` resolve the organization automatically without asking again.
- A "page not found" response from `get_page`, `patch_page`, or `publish_page` now includes an `organization_hint` when the account has multiple organizations, pointing at a possibly wrong or missing `organization_id`.

## [1.15.0] - 2026-11-23

### Added
- `api_find`/`api_get`/`api_call`'s route catalog now includes `get:/api/v1/pages/options`, a slim, filterable page list endpoint on the Webcake backend.

## [1.14.0] - 2026-11-23

### Added
- `ingest_html` and `ingest_url` with `intent:'clone'` now measure a page that is not an absolute-canvas export in a real browser, the same way `clone_page` does, and return a ready `draft_id` (`mode:'browser_clone'`) to save with `create_page`; without a browser on the host they fall back to the static AST with a warning explaining why.
- `clone_page` accepts a `base_url` alongside raw `html` so a saved or exported page's relative images, stylesheets and fonts resolve against its original URL.
- `clone_page` now rebuilds accordions and FAQ panels (`<details>`, Bootstrap collapse, `aria-expanded`) as a click-to-collapse group and tab sets (`[role=tabpanel]`, `.tab-pane`) as a carousel switched by its own tab buttons, instead of flattening either into static content.
- `clone_page` now carries a page's `@keyframes` animations into `settings.extra_css` scoped to the matching element, alongside the existing `:hover`/transition handling.
- `clone_page` now converts multi-colour SVGs (logos, illustrations, gradients) into an `image-block` instead of a single-colour mask; single-colour icons keep the native `svgMask`.

### Fixed
- `clone_page` and `ingest_html`/`ingest_url` now build each form control (`select`, radio, checkbox, textarea, date/time, file) as the matching Webcake field type with its options and placeholder preserved, instead of turning every control into a plain `input`.
- `clone_page` now measures a `<form>` chosen as a clone's band/root as a whole block instead of dropping its inputs, picks up forms that submit via JavaScript without a `<form>` tag, and groups a radio/checkbox control hidden behind a styled label into one field instead of drawing the label twice.
- `ingest_html`/`ingest_url`'s `form_fields` entries now carry placeholder text, options and label text (wrapping label, `aria-label`, `legend`) plus a `webcake: {type, specials}` object that can be pasted directly as the form's child, and now also detect forms without a `<form>` tag; a section containing a form keeps its surrounding text and images instead of losing them.
- `validate_page` now warns when a `form` has no `button` among its direct children, since such a form can never be submitted.
- Text inside a `group`, carousel slide or form built by `clone_page`/`ingest_html`/`ingest_url` no longer stretches past its container, removing false text-overflow warnings.

## [1.13.7] - 2026-11-22

### Fixed
- `install` now writes the Claude Desktop config to every location Claude may read on Windows (Store/MSIX package containers, `Claude-Data`, `%APPDATA%\Claude`) instead of guessing one, strips a UTF-8 BOM before parsing existing configs, and warns when Claude Desktop is still running (it must be fully quit and reopened to load the server). `uninstall` cleans all those locations. `install.ps1` does the same.

## [Unreleased]

### Fixed
- `install` now writes the Claude Desktop config to every location Claude may read on Windows (Store/MSIX package containers, `Claude-Data`, `%APPDATA%\Claude`) instead of guessing one, strips a UTF-8 BOM before parsing existing configs, and warns when Claude Desktop is still running (it must be fully quit and reopened to load the server). `uninstall` cleans all those locations. `install.ps1` does the same.

## [1.13.6] - 2026-11-20

### Fixed
- `update_page`/`patch_page` no longer compute a sections-only diff against a page that has two elements sharing the same id (something the Webcake editor itself allows) — since the backend's own patcher would edit whichever of the two it meets first, the write now falls back to a whole-tree save instead of risking landing on the wrong node.
- `patch_page`'s locally-applied ops now walk the tree in the same order the backend's patcher does (depth-first, `page` before `popup`) and reject the same malformed ops the backend would (a top-level insert that isn't a `section`/`popup`, or a `set` that changes a section's/popup's own `type`), so the locally cached result of a patch can no longer diverge from what the backend actually stored.
- `patch_page` against a live page no longer reports `patched:true` with nothing actually written when its cached copy of the page is stale and happens to diff empty against the new version — it now confirms the page's current version with the backend before treating an empty diff as proof nothing changed.
- `publish_page` and `create_page`'s auto-publish step now only advance the cached/served version of a page to the one the publish itself just wrote after confirming that is really the backend's current version, clearing the cache instead when an editor save landed in between — closing a race that could previously let a following `update_page` silently drop an edit made in the Webcake editor during a publish.
- `update_page` with no explicit `base_version` and no prior whole-tree `get_page`/`patch_page`/`create_page` read of the page in the current session is now refused with `reason:"unverified_overwrite"` instead of proceeding whenever the write happened not to delete any element ids, since nothing locally ties the tree being sent to a known version of the live page.
- `get_page({ outline: true })` and `get_page({ element_id })` (a partial view of the page) no longer get remembered as the baseline a later whole-tree `update_page` is checked against; only a full `get_page` read of the whole source now counts.
- A locally cached copy of a page's source is now only trusted without re-checking the backend when its version token is the exact `source_hash` (an md5); the 1-second-precision `updated_at` token is no longer treated as exact, closing a window where a save made in the same second as a cached read could go undetected.
- A save that times out or fails over the network during `update_page`/`patch_page` now keeps the retry draft as the exact tree that would have been stored (images already re-hosted, font CSS links already applied) instead of the pre-save tree, so retrying after a save that actually landed is correctly recognized as already done.

## [1.13.5] - 2026-11-20

### Fixed
- `update_page`/`patch_page` no longer block on a click event the Webcake editor itself saved with `action:null` (an event added via the editor's EventTrait picker before a behavior was chosen, which the renderer simply ignores) — the page schema now accepts `null` for an event's `action`, alongside the existing `repeat:"infinite"` looping-animation value, so a live page carrying either no longer fails whole-tree validation on edit.

## [1.13.4] - 2026-11-20

### Changed
- All read-only tools (`get_generation_guide`, `list_elements`, `get_element`, `get_page_schema`, `new_element`, `new_page_skeleton`, `validate_page`, `compute_layout`, `ingest_html`, `ingest_url`, `search_images`, `get_icon_svg`, `render_preview`, `list_organizations`, `list_pages`, `find_pages`, `get_page`) now explicitly declare `destructiveHint:false`, making their non-destructive nature visible to MCP clients and directory reviewers instead of being left unannotated.

## [1.13.3] - 2026-11-20

### Fixed
- `settings.thumbnail`/`settings.favicon` no longer end up as a 404 `sNaN` resize URL after an MCP save followed by an editor publish: rehosting now skips `content.pancake.vn` (the editor's own resize CDN) instead of swapping a working editor URL for an info-less copy.
- `publish_page` now heals an already-stored broken `sNaN` thumbnail/favicon URL before building and publishing, instead of republishing it as-is.
- `update_page` and `add_section` now file re-hosted images into the target page's own organization when no organization otherwise resolves, so the collection upload route returns URLs carrying the size info the editor's publish needs.

## [1.13.2] - 2026-11-20

### Added
- A new `live-comment` element (livestream-style scrolling comment feed above a fake input) is now in the catalog, with full docs in `get_element`/`list_elements`/`new_element`, an editor-matching seed, auto-repair of crash-prone shapes on save, and `validate_page` checks for its data source (`dataSourceType`/`datasetId`/`formId`), its required `config.commentItemBackground`/`commentInputBackground` arrays, and its `popupId`/`formId` links.

### Changed
- `update_page`, `patch_page`, and `add_section` now check a live-page write against the exact server-side version of the source the model last read (via `get_page` or an earlier `patch_page`/`add_section` in the same session) instead of a locally computed fingerprint, so a save that would revert an editor change, another agent's edit, or this session's own earlier edit is now reliably refused with `page_changed_externally` instead of silently overwriting it.
- `update_page` and `patch_page` now send only the sections of the source that actually changed (via the backend's `patch_page_source` endpoint) instead of the whole tree whenever that is smaller, falling back to a whole-tree write on an older backend or when the backend rejects the computed ops; this cuts most single-element edits to one small request instead of a full read-then-write round trip.
- After a successful `update_page`/`patch_page`/`add_section` write, the resulting page source is cached locally from the write itself, so an immediately following `get_page` or edit no longer re-downloads the page.
- `patch_page` against a live page now automatically retries once, re-reading the live page and reapplying the same ops, when the backend reports the page changed between the read and the write.
- `patch_page`'s internal duplicate/move ops (`REF_SPECIALS`) now also remap `live-comment`'s `formId`/`popupId` when duplicating a subtree that contains one.

### Fixed
- `get_element`'s `keys` reference and `validate_page`'s `[NO_EFFECT]` check are now computed from exactly the `specials` keys each element type's own renderer code reads, removing remaining false positives (e.g. a form's `ggc_*` keys, `input-file`'s `maxFile`, `timegroup`'s own keys) that were previously misreported as having no rendering effect.
- The element catalog, presets, and renderer/editor key reference are now mined from the actual `origin/master` deploy of the renderer and editor instead of a local checkout that had drifted behind, fixing several stale defaults and key facts.

## [1.13.1] - 2026-11-20

### Fixed
- `update_page`, `patch_page`, `add_section` (legacy fallback path), and completing a cached draft via `create_page`/`patch_page`/`update_page` with a `draft_id` now all block a save only on validation errors introduced by the current edit, not on errors the live page already had — extending the rule that previously covered only direct `update_page`/`patch_page` edits.
- `validate_page`'s `[NO_EFFECT]` check and `get_element`'s `keys` reference no longer treat `currentTime`/`typeTimeGroup` as rendered on every element type (only `timegroup` reads them) or `multiOption` as rendered on every type (only `survey` reads it), and no longer misreport `columns`, `margin`, `alignment`, `checkboxSize`, `hoveredBorder`, `imageHeight`, `imageWidth`, `head_background`, `head_color`, `row_even_background`, `row_even_color`, `row_odd_background`, `row_odd_color`, `selectedBackground`, and `selectedBorder` as rendered keys.
- The `form` element's `fb_event_type` doc, returned by `get_element`/`list_elements`/`new_element`, now notes that a form built by `new_element` defaults to the editor's own `CompleteRegistration` Facebook pixel event, which only fires when the page has a Facebook pixel installed.

## [1.13.0] - 2026-11-19

### Added
- `new_element` and the `get_element`/`list_elements` skeletons now return the exact node the Webcake editor drops for a type — its default colors, font, border and size, plus default children (a form with name/phone fields and a submit button, a carousel with slides, a grid with items, a group-select with three items) — instead of a bare structural seed; images come back as sized placeholders ready to swap for real content.
- `validate_page` now warns `[EMPTY_RENDER]` when an element renders invisible or empty on the published page: an `html-box` with empty `specials.html`, a `rectangle` with no background/border/shadow, a `form` with no input fields, a `select`/`radio`/`checkbox-group` with no `specials.options`, a `table` with no source data, or a `group`/`group-select` with no children.

### Changed
- `validate_page` now blocks (`[NOT_RENDERED]` error) every catalog element type the published renderer has no case for — `checkbox`, `cart-items`, `product-select`, and `alertMessage` — instead of only warning on `checkbox`, and each error names a working alternative where one exists.

### Fixed
- The `random-number` element now seeds `specials.startNumber`/`endNumber`/`jumpNumber` to `"0"` by default, matching the editor's own factory default, so a page built from `new_element`/`get_element` without setting all three no longer shows a NaN counter.

## [1.12.0] - 2026-11-19

### Added
- `get_element`/`list_elements` now return `keys` (one line per `specials`/`config`/`styles` key the published renderer actually reads, with meaning, value type, enum, and default, plus which stored keys have no rendering effect) and `relations` (which parent a type must sit in, which children it holds on real pages), mined from the renderer source, the editor's own panels, and a corpus of real pages.
- `validate_page` now flags an unknown key on an element (with a "did you mean" suggestion), a key that is stored but never rendered (`NO_EFFECT`), a value outside the enum the editor's own picker offers, and a child placed under a parent type it never sits in on real pages.
- `validate_page` now blocks `settings.extra_css` that contains `</style>`, `<script>`, or an HTML comment, since that content is injected raw into a `<style>` tag and would break out of it and run as page markup.
- `get_page` gained `outline:true` (a compact one-line-per-element tree: id, type, text, desktop/mobile box, hidden/events flags) and `element_id` (return just that element's subtree with its `parent_id`, `root`, and id path), so an agent can read a page's structure without fetching the whole source.
- `patch_page` gained four new ops: `move` (reparent and/or reorder an element, keeping it visually in place unless `left`/`top` are given), `duplicate` (deep-copy an element with fresh ids, remapping its internal event targets, optionally offset per copy), `style` (merge `styles` only), and a `match` selector (`type`/`text`/`section_id`/`within`) that `update`/`style`/`remove` can target instead of a single `id`, applying to every match up to a `limit`.
- `patch_page` now reports `dangling_events` when a `remove` deletes an element that other elements' events (`open_popup`, `scroll_to`, …) still target.
- `clone_page` now reproduces a slider (Swiper, Slick, Splide, Owl Carousel, Bootstrap carousel, Glide, Flickity, Keen, Embla) as a native `carousel` with native `slide` children instead of a static snapshot.
- `clone_page` now turns a YouTube/Vimeo embed or a `<video>` tag into a native `video` element instead of an `html-box` iframe.
- `clone_page` now detects a modal/dialog hidden on load as a `popup` element (with the triggering link/button wired to an `open_popup` event) and an in-page anchor link as a `scroll_to` event, instead of leaving them as inert markup.
- `clone_page` now removes the source page's own internal scroll frames and scrolls through the page slowly before measuring, so lazy-loaded images and scroll-reveal content are captured instead of appearing blank; a tall `<main>` wrapping multiple full-width blocks is split into separate sections.
- `clone_page` now matches desktop and mobile captures globally by section frame (DOM path first, then visible content) instead of position alone, and no longer hides content on mobile for a section whose match confidence is low.
- `clone_page`'s layout autofix now trusts a text element's measured height (`config.virtualHeight`) instead of re-estimating it from font metrics, and only grows a container or pushes a sibling by the overflow an element actually produced, not by every declared overlap.

### Changed
- `update_page` and `patch_page` (live-page edits) no longer refuse a save over a validation error the page already had before the edit; only an error the edit itself introduces blocks the save, and pre-existing error counts are reported separately.
- `clone_page` now only pulls an icon-font stylesheet into `settings.bhet` when it is served from a known public icon/font CDN, instead of any stylesheet link found in the page head.
- `clone_page`'s captured `:hover`/`transition` CSS and icon-font link URLs are now sanitized before being written into `settings.extra_css`/`settings.bhet`, so page markup that could break out of a `<style>` tag or carry an unexpected URL is dropped.
- `clone_page` now only treats a same-origin, `http(s)` video/iframe source as embeddable, and blocks outbound WebSocket connections during measurement (SSRF hardening alongside the existing private/link-local host checks).
- `clone_page` text now preserves every CSS color (including `hsl`/`oklch`/etc.) as the `rgba()` form the editor's own color picker parses, instead of only the colors it already normalized.

### Internal
- Added `scripts/mine-renderer.mjs`, `scripts/mine-editor.mjs`, and an element-key corpus (2,614 keys across 48 types) mined from the real renderer, the editor panels, and 130 real pages, backing the new `get_element` key reference and `validate_page` key checks.

## [1.11.0] - 2026-11-19

### Added
- Three new tools, `api_find`, `api_get`, and `api_call`, expose the full landing_page_backend API surface the account's token can reach, beyond what the dedicated tools cover (datasets, domains, form data, tags, UTM, campaigns, media library, org/teams, page settings…); `api_find` searches and describes an operation, `api_get` runs read-only GETs, and `api_call` runs any method, defaulting writes to `dry_run` and refusing routes already owned by a dedicated tool (`create_page`, `update_page`, `add_section`, `publish_page`, `upload_images`, `list_organizations`…) or that are irreversible account-level operations (page/domain deletion, organization membership, permissions, billing, credentials).
- `clone_page` now reproduces more page effects with native settings instead of custom code: gradients (including gradient text), CSS `filter`/`backdrop-filter` blur, and AOS / animate.css / WOW entrance animations mapped onto `config.animation`.
- `clone_page` now turns a sticky or fixed header into the section's native sticky setting, and an `overflow:hidden` box whose content spills past its edge into a clipping group (`specials.custom_css: overflow:hidden`) instead of pulling the overflowing content back inside.
- `clone_page` now captures the source page's own `:hover` rules and CSS transitions as `settings.extra_css` scoped to the element's `#w-<id>`, since no native setting covers hover state.
- `clone_page` now captures icon-font stylesheets into `settings.bhet` and self-hosted `@font-face` fonts into `settings.fontGroups` (the font files are re-hosted on save).
- `clone_page` text now measures by content box (padding and border subtracted) and preserves inline color/bold/italic/gradient-fill runs as inline `<span style>` instead of flattening them to plain text.

### Changed
- `validate_page` and the automatic layout autofix now treat a clipping group (`specials.custom_css` with `overflow:hidden`) as intentional: children hanging outside its edge no longer trigger off-canvas warnings or get pulled back inside / the group resized around them.
- Every save (`create_page`/`update_page`/`add_section`/`patch_page`) now also drops `settings.extra_css` rules that only target an element id no longer present on the page.

### Fixed
- `upload_images` and the auto-host-on-save path no longer fail with a 406 against the builder host when looking up an organization's root collection folder or uploading into it.

## [1.10.0] - 2026-11-19

### Added
- A new `clone_page` tool clones any web page (including JavaScript-rendered React/Vue/Next sites) by measuring it in a real headless-Chrome browser at desktop (1200px) and mobile (420px) widths, then rebuilds it as a landing page source with real measured mobile layouts instead of a simple desktop-to-mobile scale; the result is cached as a `draft_id` for `create_page`.
- `validate_page` now blocks several input shapes that crash the real page-build renderer: a non-string `spin-wheel` `specials.code`, a non-string `html-box`/`editor-blog` `specials.html`, a non-string `text-block`/`button` `specials.text`, a `grid` with no children, a `carousel` with a non-array `children`, and a `gallery` `config.thumbnailPosition` outside `top`/`bottom`/`left`/`right`.
- `validate_page` now rejects a non-string `countdown` `specials.language` and warns when an element's `events` are set on a type whose events the publisher silently drops (`video`, `carousel`, `slide`, `popup`, `notify`, `spin-wheel`, `table`, `grid`, `grid-item`, `auto-number`, `random-number`, `list-product`, `search-list-product`, `group-select`, `group-select-item`).
- Every write (`create_page`/`update_page`/`add_section`/`patch_page`) now runs a new auto-repair pass before validation, silently fixing inputs the renderer would otherwise crash or misrender on: missing `settings.width_section`/`options`/`popup`, a quoted `settings.fontGeneral`, a locale code (e.g. `vi`/`en`) in `countdown` `specials.language`, a missing `specials.field_placeholder` on `select`/`country-select`/`group-select-item`, events with no `action`, a numeric `borderRadius` style, a string `animation.repeat`, and an empty `grid` (a `grid-item` is added automatically).
- `page-schema.json` now accepts the editor's own values: `config.animation.repeat` as `"infinite"` (or any string), `options.mobileOnly` as `null`, and a `colorBtn` key on `list-product` per-breakpoint config.

### Changed
- `checkbox-group` and `radio` are no longer treated as container element types (they never render their `children`; their options live in `specials.options`), so `validate_page` now flags children placed under them.
- Corrected several element docs returned by `get_element`/`list_elements` against the real renderer's behavior, including `text-block` `styles.background` (the renderer always forces the text-fill clip, so `-webkitBackgroundClip` is no longer required), `commerce` cart-quantity/search-list-product/table specials, `countdown` `showDay`/`showHour`/`showSecond` defaults, `notify`/`spin-wheel`/`survey` specials, and `popup` placement (popups live in the separate top-level `popup` array).
- The `line`, `button`, `countdown`, and `notify` element seeds now match the editor's own default box size and style values more closely (e.g. `button` now seeds at 139×40, `countdown` at 232×52, and `notify` ships with a default border/corner-radius and a pinned `notiPos`).
- `defaultSettings()` now seeds `settings.fontGeneral` as a bare font family name (e.g. `"Roboto"`) instead of a quoted CSS font-family value, matching how the renderer itself adds quotes at build time.
- `get_generation_guide` and the server instructions now document which element types drop their `events` on publish and that `fontSize`/`letterSpacing`/`margin*`/`padding*` must be plain pixel numbers (unit strings like `"1.5rem"` are truncated at build time).

### Internal
- Added `scripts/render-check`, `scripts/fuzz-render`, and `scripts/mine-pages` to validate the element model and docs against the real `landing_page_build` renderer and a corpus of real pages; added `scripts/clone-check` to score a `clone_page` result against the real renderer.

## [1.9.0] - 2026-11-19

### Changed
- A Webcake JWT the backend rejects is now marked dead in a shared store (Redis + Postgres) instead of a single process's memory, so every remote server instance behind a load balancer answers 401 for it and the OAuth token it is wrapped in is revoked everywhere.
- When several IDE windows' stdio servers hit an expired token at the same time, they now share a single browser Connect via a lock file on the machine instead of each one opening its own tab; the others pick up the token the first one saves.

## [1.8.0] - 2026-11-19

### Added
- The stdio server now detects an expired or backend-rejected `WEBCAKE_JWT` and automatically reopens the browser Connect page, then retries the failing tool call once with the renewed token.
- The remote HTTP server now answers 401 with `WWW-Authenticate` when the Webcake JWT behind an OAuth session has expired or was rejected by the backend, so Claude/ChatGPT reopen the Connect page on their own.

### Changed
- A fresher Webcake JWT saved by a later login now wins over an expired `WEBCAKE_JWT` pinned in an IDE's MCP config.
- An OAuth access token now wins over a stale `?jwt=`/`x-webcake-jwt` value that still carries an old, expired JWT.
- OAuth token refresh and access-token resolution now refuse a dead Webcake JWT instead of reissuing it indefinitely.

### Fixed
- The web guide's 3D scene no longer flashes its labels stacked at the top-left corner while three.js loads; the canvas and labels now fade in only after the first frame renders, and the play/pause button's space is reserved up front so the panel doesn't grow when it appears.

## [1.7.0] - 2026-11-05

### Added
- `install` gained a `--dev` flag that reopens the old step-by-step wizard (choose environment, log in or paste a JWT, pick an organization, pick IDEs) for whoever still wants it.
- `install` now backs up an IDE config file before changing it (`<file>.webcake-landing-mcp-backup`), and a config file with no actual change is left untouched.
- `uninstall` now also cleans a `servers` block (VS Code's own key) in addition to `mcpServers`, and removes the legacy `~/.vscode/mcp.json` written by older versions.
- The web guide page gained a 3D scene (three.js, loaded only once that section nears the viewport, with a plain step list as a fallback) showing the four stops of a page build: you, the AI, Webcake MCP, and Webcake.

### Changed
- `install` with no flags now asks nothing: it targets the `prod` environment, opens the browser to a one-click "Connect" page, and configures every AI app it detects on the machine, instead of walking through an environment/auth/org/IDE wizard.
- `install` now writes VS Code's config under the `servers` key with `type: "stdio"` instead of `mcpServers`, since VS Code never showed the server under the old key.
- `install` now adds Claude Code's MCP entry with `--scope user` instead of the current folder only.
- `install` no longer stops configuring the remaining IDEs when one of them fails; the failure is reported and the rest still get configured.
- The web guide page's visual style was reworked to a "liquid glass" look, and text contrast was raised to meet 4.5:1 in both light/dark and desktop/phone.

### Fixed
- The web guide page's install-command code block no longer overflows on narrow phone screens.
- The web guide page's FAQ no longer claims the login code is never stored; it now correctly explains that a local install keeps the code on your machine while a hosted link carries it in the link.

## [1.6.2] - 2026-10-27

### Fixed
- `expand` now syncs a field element's `properties.field_default` with its `specials.field_name`, turning it on for the editor's system columns (`phone_number`, `full_name`, `email`…) and off for every other field, so a custom field is never born with its ID box permanently locked and a system column always gets it.
- `validate_page` now warns when `specials.field_name` is a hand-made alias of a system column (e.g. `phone`/`sdt`/`dien_thoai` for `phone_number`, `name`/`ho_ten` for `full_name`), since the editor reserves those canonical names and the field could otherwise never be renamed to the system column later.
- The `single_input` field example and docs now use the canonical `phone_number` field_name instead of `phone`.

## [1.6.1] - 2026-10-21

### Fixed
- `publish_page` now looks up the account's verified domains (`GET /api/v1/domains/all`) and publishes to the domain exactly as the account stores it: an exact match is kept, a www/non-www mismatch is corrected to the stored form (reported in a new `domain_note` field), and an explicit `custom_domain` the account never added is refused with `reason:"domain_not_in_account"` and a list of candidate domains instead of publishing to a non-existent domain record.

## [1.6.0] - 2026-10-14

### Added
- The self-hosted screenshot route behind `render_preview` now caps concurrent Playwright captures at `RENDER_SCREENSHOT_CONCURRENCY` (default 2), queuing extra requests instead of launching unbounded browser contexts, and closes the idle Chromium instance after `RENDER_SCREENSHOT_IDLE_MS` of inactivity (default 5 minutes, 0 to keep it running forever), bounding memory use on small self-hosted VPS deployments.

## [1.5.11] - 2026-10-13

### Fixed
- The HTTP server now answers `HEAD` requests the same way it answers `GET` on every public read-only route (`/privacy`, `/privacy-policy`, `/terms`, `/tos`, `/favicon.ico`, `/favicon.png`, `/favicon.svg`, `/icon.png`, `/icon.svg`, `/apple-touch-icon.png`, `/og.png`, `/og.svg`, `/`, `/health`, and the OAuth metadata endpoints), fixing link checkers (including the connector-directory submission form) that probe with `HEAD` and previously got a 404.

## [1.5.10] - 2026-10-13

### Changed
- Rewrote every tool and parameter description (`new_element`, `new_page_skeleton`, `validate_page`, `layout`, `ingest_html`, `ingest_url`, `search_images`, `get_icon_svg`, `render_preview`, `upload_images`, `create_page`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page`, `publish_page`, `get_element`) to state factually what each tool does, takes, and returns, removing instructions about which tool to call next so the descriptions meet Connectors Directory policy.
- Moved the removed call-sequencing guidance (coordinates, elements, validation, reference pages, images, icons, saving, visual check, publishing) into a new "TOOL NOTES" section of the generation guide returned by `get_generation_guide`.

### Fixed
- `ingest_url` now applies the same SSRF policy to the page fetch that stylesheet fetching already used: private, loopback, and link-local hosts are rejected, and redirects are followed manually with each hop re-checked (`RENDER_ALLOW_PRIVATE=1` opts out).

## [1.5.9] - 2026-10-13

### Fixed
- The HTTP server now answers a request carrying an unknown `mcp-session-id` with 404 instead of 400, so clients re-initialize instead of staying stuck "connected" with no tools after every server restart (sessions are in-memory, so a redeploy invalidates them all).

## [1.5.8] - 2026-10-13

### Fixed
- The OAuth authorize endpoint now accepts `http://localhost`/`127.0.0.1`/`[::1]` redirect URIs on any port as long as the scheme, host, path, and query match a registered redirect URI, fixing login failures for native clients like Claude Code that register `http://localhost/callback` but redirect back to a different ephemeral port each session.

## [1.5.7] - 2026-10-13

### Changed
- The `ingest_url` and `render_preview` tool descriptions now link to the API docs (`docs/tools.md` for both, plus the Microlink API reference for `render_preview`), making the relevant documentation easier to find from inside an MCP client.

## [1.5.6] - 2026-10-13

### Fixed
- The HTTP server now serves a 192px PNG at `/favicon.ico`, `/favicon.png`, and `/apple-touch-icon.png` (with matching `<link rel="icon">`/`<link rel="apple-touch-icon">` tags on the connector landing page), fixing favicon fetchers that ignore SVG-only icons (e.g. the Google s2 fetcher the claude.ai connector list uses) and fall back to a generic globe.

## [1.5.5] - 2026-10-13

### Fixed
- The `page`/`source`/`sections`/`patches` parameters on `validate_page`, `create_page`, `update_page`, `add_section`, and `patch_page` now declare a typed JSON Schema (object, array, or JSON string) instead of an untyped `any`, fixing directory/MCP-client reviewers that reject tool parameters with no declared type.
- `upload_images` is now annotated `destructiveHint:false`, correctly reflecting that it only adds media and never deletes or overwrites existing data.

## [1.5.4] - 2026-10-09

### Added
- `ingest_html` and `ingest_url` now return `font_groups` (the page's self-hosted `@font-face` fonts, already shaped for `settings.fontGroups`) and `typography`/per-section `text_styles` (computed `font_size`/`mobile_font_size`/`font_weight`/`font_family`/`line_height` for headings, body text, and CTAs), so a clone or adapt build can copy exact fonts and type sizing instead of guessing.
- `ingest_html` gains a `base_url` parameter, and both `ingest_html` and `ingest_url` now fetch the page's external stylesheets (and their `@import`s, two levels deep, behind an SSRF guard) so `@font-face` rules and computed type declared outside the inline HTML are picked up.
- `create_page`, `update_page`, `add_section`, and `patch_page` now sync a saved page's `settings.fontGroups` into the organization's Font Groups (the editor's Font Manage) after a real save, reported as a new `fonts` field (`registered`/`merged`/`existing`/`failed`/`hotlinked`); this keeps a cloned font alive across the next editor save instead of being dropped.
- The image re-hosting pass on `create_page`/`update_page`/`add_section`/`patch_page` now also re-hosts self-hosted font files (`.woff2`/`.woff`/`.ttf`/`.otf`, including extensionless URLs tagged by fragment) referenced from `settings.fontGroups`, uploading them to the media collection alongside images.
- `create_page`/`update_page` now add the Google Fonts weight-link stylesheet to `settings.bhet` when a page uses weights (500/600/800/200) the build doesn't request by default; `add_section` instead returns a `font_weights_notice` since it can't touch page settings, prompting a follow-up `patch_page`/`update_page` to apply the links.

### Changed
- `page-schema.json` now documents `settings.fontGroups` (the custom-font array the build renders as `@font-face`).

### Fixed
- `settings.width_section` is now defaulted to `960`/`420` (desktop/mobile) when a hand-written `settings` object omits it, fixing a crash on publish caused by the build host reading `width_section.mobile` unguarded.

## [1.5.3] - 2026-09-17

### Added
- `validate_page` now detects inline base64 images (`data:image/…;base64,…` URIs) anywhere in an element's `specials`, a `styles` background, gallery `item.link`, a video poster, or `settings` (favicon, og image, `extra_css`/`bhet`/`bbet`), and reports a warning naming the offending key instead of ignoring them.
- `create_page`, `update_page`, `add_section`, and `patch_page` now auto-host inline base64 images through the same re-hosting pass as external image URLs: the payload is decoded and uploaded to the Webcake CDN (or the settled organization's media collection), and the `data:` URI is rewritten to the hosted URL in the stored source, so base64 pasted in from a reference or user input never reaches storage; the count is included in the response's `rehost` report.

### Changed
- The generation guide and server instructions now tell the model never to author base64 image data itself, since it travels through the MCP connection inside the payload and megabytes there can drop it, while clarifying that base64 arriving from a reference or user paste needs no manual fix because the save uploads it automatically.
- The image re-hosting cache key now hashes values longer than a normal URL (such as an inline base64 payload) instead of using them literally, keeping the dedupe cache usable when a saved image was pasted in as base64.

## [1.5.2] - 2026-08-25

### Fixed
- Colors written in any CSS notation other than the legacy `rgba(r,g,b,a)` form (hex, `rgb()`, `hsl()`, CSS named colors, and the modern space/slash `rgba()` syntax) — including individual stops inside `linear-gradient()`/`radial-gradient()` values — are now canonicalized to `rgba(r,g,b,a)` on every expand (`create_page`/`update_page`/`add_section`/`patch_page`/`validate_page`) across all color-bearing keys (`color`, `background`, `backgroundTxt`, `borderColor`, `overlay`, and other `*color*` keys), fixing the Webcake editor's color and background traits showing black instead of the intended color.
- A `styles.color`/`backgroundTxt`/`borderColor` value set on only one breakpoint is now mirrored onto the other breakpoint on save, since the editor's color traits read one breakpoint at a time with no desktop/mobile fallback and previously showed (and could save) black on the breakpoint missing the value.

### Changed
- `validate_page` now warns when a color-bearing `styles`/`config` value cannot be converted to `rgba()` (e.g. `var(--x)`, `color-mix(...)`), naming the offending element and a `patch_page` fix.
- The generation guide and `page-schema.json` descriptions for `styles.color`/`background`/`borderColor`/`overlay` now document the rgba()-only requirement, the both-breakpoints requirement, and the automatic conversion/mirroring behavior.

## [1.5.1] - 2026-08-24

### Added
- `update_page` now detects when the live page was edited outside this session (e.g. in the Webcake editor) since it was last read, and rejects the overwrite with `reason:"page_changed_externally"` or `reason:"unverified_overwrite"` instead of silently reverting those changes; pass `force:true` after the user confirms to overwrite anyway.
- `get_page` now returns a `source_version` field; pass it back as `update_page`'s new `base_version` parameter to make the staleness check exact.
- `update_page` and `patch_page` gain a `force` parameter to bypass the new staleness check when committing a cached `update` draft.

### Changed
- `get_page` and the source read path used by `update_page`/`add_section`/`patch_page` now normalize numeric style and config values the Webcake editor writes as strings (`fontSize:"59"`, `height:"600"`, `opacity:"50%"`, `top:"unset"`, and similar) back to numbers, so a page hand-tweaked in the editor is no longer locked out of `update_page`/`add_section`/`patch_page`.
- `page-schema.json` now accepts string/null values for `top`/`left`/`width`/`height`/`zIndex`/`fontSize`/`borderWidth`/`opacity` and other per-breakpoint numeric fields on read, and widens the `borderStyle` and event `type` (trigger) enums to match the editor's own option sets (adds `groove`/`ridge`/`inset`/`outset`/`hidden` border styles and `error`/`delay` event triggers).
- `validate_page` now warns when `styles.top`/`left`/`width`/`height` on a non-sticky element holds a non-numeric-string value, since the renderer appends `px` verbatim and would emit invalid CSS.
- Repeated `get_page`/`patch_page` reads of the same page now reuse a cached copy of its source when the backend confirms nothing changed since the last read, avoiding a redundant full download.

## [1.5.0] - 2026-07-23

### Added
- `search_images` now returns a `sizes` map on every photo (the delivered width/height in px for each src variant, accounting for retina `dpr`) plus a `size_guide` field explaining how to match a variant's width to the target slot's rendered width, so the model picks `src.large`/`src.large2x` for a hero, `src.medium` for a card/thumb, and `src.tiny` for an avatar instead of guessing — avoiding pixelated upscaled images and bloated pages from oversized variants in small slots.

### Changed
- The generation guide's IMAGES rule now teaches variant-to-slot size matching (using the new `sizes`/`size_guide` data and each photo's native width) instead of the previous bare "large for hero, medium for card" rule of thumb.

## [1.4.0] - 2026-07-23

### Changed
- `publish_page` now reuses the page's currently-attached domain when `custom_domain` is omitted — mirroring the editor's publish modal, a plain `publish_page({ page_id })` republish keeps the page live at its existing domain instead of silently dropping to an ephemeral `/preview/<page_id>` link; the domain is read from `get_page_source`, falling back to a `find_pages` lookup by id, and the dry-run response now notes when a domain was inherited this way. Pass `custom_domain: ''` to explicitly force a domain-less publish.

## [1.3.0] - 2026-07-17

### Added
- `upload_images` and the automatic image re-hosting on `create_page`, `update_page`, `add_section`, and `patch_page` now file uploaded images into the organization's media collection (bộ sưu tập) — the same library the editor's media picker reads — creating an `Asset` row so images are re-pickable in the editor, instead of only pushing bytes to the public CDN; the response marks these entries `collection:true` with their `asset_id` (`upload_images`) or `rehost.collection`/`rehost.collection_org_id` (the save path).
- `upload_images` gains `in_folder` and `organization_id` parameters to target a specific collection folder or a specific organization's collection.

### Changed
- `upload_images` now requires the organization to be settled before filing into a collection: with 2+ organizations and none chosen it returns `ok:false` with `reason:"organization_required"` plus the organization list, mirroring `create_page`; an account with exactly one organization still auto-selects it, and accounts with no credentials keep falling back to the public CDN endpoint unchanged.
- Images uploaded via the collection route are now named after their source URL/filename instead of a generic `upload.<ext>` name.
- Server instructions now ask the user to approve the server's tools once, up front, during intake (to avoid a per-call permission prompt interrupting a page build), and move settling the target organization via `list_organizations` to the start of intake, before any image or page-building work.

## [1.2.1] - 2026-06-21

### Changed
- Server instructions and `get_generation_guide` now restrict the visual-check step to three explicit triggers — cloning a reference to compare pixel fidelity, the user explicitly asking to see or verify the look, or a specific aesthetic doubt that `validate_page` cannot judge — so the model no longer screenshots by default after every build; when a screenshot is warranted, a single shot replaces the previous two-to-three-round loop, reducing unnecessary token use and round-trip latency on ordinary page builds.

## [1.2.0] - 2026-06-21

### Added
- New `layout` tool computes exact `top/left/width/height` coordinates for both breakpoints so the model never hand-calculates `left`/`top` (the number-one source of off-center defects); four modes — `center` (one box centered on the canvas), `row` (N boxes in a horizontally-centered desktop row that auto-stacks into a single mobile column), `grid` (N uniform cells in `cols` columns, block-centered; stacks on mobile), and `stack` (a vertical list down the shared content column on both breakpoints) — honour the page-margin axis (content column 80..880 desktop / 20..400 mobile by default), support 960/1200 and 420/360 canvases, accept left/right alignment, and flag off-canvas or over-wide inputs in `notes`; the tool is pure math with no network or environment requirement.

### Fixed
- The MCP `serverInfo.version` field reported a hard-coded `"1.0.0"` to all clients regardless of the installed package version; it now reads the real version from `package.json` at runtime, so MCP clients and the connector registry always see the correct version.

## [1.1.0] - 2026-06-20

### Added
- `create_page`, `add_section`, and `validate_page` now apply a deterministic layout auto-fix before validating or saving: off-canvas children are pulled back on-canvas (left clamped to `[0, canvasW − width]`; negative `top` set to 0); wrapped `text-block` heights are resized to the estimated real rendered line count using the same font-metrics estimate the validator uses for warnings; elements sitting below a reflowed block are pushed downward to clear the spill; and parent containers are grown to contain the corrected subtree — the fix is conservative (only adds whitespace or pulls boxes inward, never moves intentionally layered elements such as badge overlays or backdrops), idempotent, and applied only to new-page tools (`update_page` and `patch_page` are intentionally excluded to avoid moving elements on existing pages).
- Every layout correction applied by `create_page`, `add_section`, or `validate_page` is now surfaced in the new `auto_fixed` response field along with an `auto_fixed_notice` directive, replacing the previous validate→warn→`patch_page`→re-validate round-trip with zero round-trips for these two defect classes on new-page builds.

## [1.0.84] - 2026-06-17

### Added
- `create_page` now sends a `by_ai` field in the create request body (default value `"mcp"`) so the backend can stamp each MCP-generated page in its `by_ai` column; set the `WEBCAKE_BY_AI` environment variable to override the tag per deployment.

## [1.0.83] - 2026-06-16

### Added
- The server web guide (`GET /`) now includes a bilingual video guides section with per-app installation walkthrough cards (Claude, Codex, Antigravity); cards with a recorded video show a YouTube thumbnail poster that opens a privacy-friendly `youtube-nocookie` embed in a lightbox modal on click, while cards without a video yet show a "coming soon" placeholder.
- The server web guide (`GET /`) now has a sticky section navigation bar that lets readers jump between sections (How it works, What you build, Clone a page, Connect, Videos, FAQ) and highlights the active section as the page scrolls.

## [1.0.82] - 2026-06-16

### Added
- `render_preview` now accepts a `tiles` parameter: pass `tiles:true` to receive the page as a stack of top-to-bottom horizontal band images instead of one full-page image squished to the model's long-edge cap, so each section is readable at full detail; requires a self-hosted Playwright host (`RENDER_SCREENSHOT_BASE`), and falls back to a single full-page image when none is configured.
- `serve` hosts now accept `?tiles=1` (or `?tiles=true`) on the `GET /api/render/screenshot` Playwright route, returning a JSON response with a `tiles` array (each entry carrying `y`, `height`, and a base64 `data` field) instead of a raw image; `band_height` query parameter overrides the default band height per request.
- New `RENDER_SCREENSHOT_BAND_HEIGHT` environment variable sets the default CSS-pixel band height used by the tiling engine on `serve` hosts (default 1400 px; must be ≥ 200).

## [1.0.81] - 2026-06-16

### Changed
- The Playwright screenshot engine that backs `render_preview`'s `GET /api/render/screenshot` route now defaults to JPEG output instead of PNG, reducing the base64 payload the model receives by roughly 5–10× with no meaningful loss for a layout-and-colour comparison; the format, quality, and pixel density are tunable via three new environment variables: `RENDER_SCREENSHOT_FORMAT` (`jpeg` or `png`, default `jpeg`), `RENDER_SCREENSHOT_QUALITY` (1–100, default 72, JPEG only), and `RENDER_SCREENSHOT_SCALE` (deviceScaleFactor 0–2, default 1).

## [1.0.80] - 2026-06-16

### Added
- New `render_preview` tool screenshots a page's `/preview/<id>` or any public URL and returns a PNG the model can see, enabling a visual-compare-and-patch loop after `create_page` or `publish_page`; uses Microlink as a zero-config free engine (~50 shots/day per IP; returns `ok:false` on HTTP 429 so the build loop skips the visual check gracefully rather than failing), auto-falls over to a self-hosted Playwright engine when `RENDER_SCREENSHOT_BASE` (or the per-request `x-render-screenshot-base` header) is configured; `MICROLINK_API_KEY` / `x-microlink-key` raises the Microlink quota; `RENDER_SCREENSHOT_PRIMARY` controls which engine is tried first.
- `serve` hosts now expose `GET /api/render/screenshot` — a Playwright (headless Chromium) screenshot engine that `render_preview` falls over to from Microlink when `RENDER_SCREENSHOT_BASE` points at the host; returns `503` when Playwright is not installed (`npm i playwright && npx playwright install --with-deps chromium` on the VPS, or `playwright-core` + `CHROME_BIN` to reuse a system browser); blocks private and loopback targets by default to prevent SSRF (opt out with `RENDER_ALLOW_PRIVATE=1`).

### Changed
- `get_generation_guide` and server instructions now include an explicit VISUAL CHECK step in the page-building workflow: after `create_page` auto-publishes or after `publish_page`, screenshot the rendered page with the agent's own browser capability (preferred, unlimited) or via `render_preview` as fallback, compare it to the reference (section order, colors, spacing, image placement, text), `patch_page` each mismatch by id, re-publish, and repeat for 2–3 rounds until the page matches.
- Privacy Policy at `/privacy` is updated to disclose that a page's public preview URL is sent to Microlink (or a self-configured renderer) when the model performs a visual check, and adds Microlink to the third-party services list.

## [1.0.79] - 2026-06-15

### Changed
- The Privacy Policy served at `/privacy` is updated with GDPR-style data-category headings, per-category purpose statements, documentation of PostgreSQL and Redis as the durable storage backends for OAuth tokens and the draft cache (with in-memory fallback), an expanded third-party services list that includes Iconify, and a new "Data we do NOT collect" section that explicitly states the connector never handles payment-card data, health data, government identifiers, authentication secrets, or the user's full conversation history.

## [1.0.78] - 2026-06-15

### Added
- The OAuth token store (clients, authorization codes, access and refresh tokens) now uses Postgres when `DATABASE_URL`, `WEBCAKE_POSTGRES_URL`, or `WEBCAKE_DATABASE_URL` is set: tokens survive a `serve` restart and are shared across instances behind a load balancer; the required tables are created automatically on first startup; the server falls back to the previous in-memory store when Postgres is not configured, so single-instance `serve`, stdio/`npx`, and the offline smoke gate require no infrastructure change.
- The draft-source cache used by `create_page`, `update_page`, `add_section`, and `patch_page` for failure recovery now uses Redis when `REDIS_URL` or `WEBCAKE_REDIS_URL` is set: drafts survive a `serve` restart and are shared across instances; the server falls back to in-memory when Redis is not configured, so the cache loss behavior (model re-sends the source) is unchanged for single-instance deployments.
- The image re-host deduplication cache now uses Redis when `REDIS_URL` or `WEBCAKE_REDIS_URL` is set: the `original URL → CDN URL` map is shared across `serve` instances and survives restarts, preventing repeated uploads of the same image; falls back to in-memory when Redis is not configured, and a cache miss still only re-uploads rather than failing.

## [1.0.77] - 2026-06-15

### Added
- The remote `serve` transport now implements a spec-conformant OAuth 2.1 Authorization Server (Authorization Code + PKCE S256, Dynamic Client Registration, refresh tokens, token revocation, and `/.well-known` authorization-server and protected-resource metadata), enabling the server to be added as a Claude custom connector or ChatGPT plugin directly from a URL without manually copying a JWT.
- Access tokens issued by the OAuth flow are opaque random strings mapped server-side to the user's Webcake landing JWT; the existing `?jwt=` query-param, `x-webcake-jwt` header, and raw Bearer JWT credential paths all continue to work alongside OAuth tokens without any change.
- Privacy Policy (`/privacy`) and Terms of Service (`/terms`) pages are now served on the connector's own origin, satisfying the public-URL requirement for Claude Connectors Directory and ChatGPT App Directory submissions.
- The server's web guide (browser `GET /`) now includes a bilingual "Clone" section showcasing cloning from a live website URL, Google Stitch screens, and Figma files, and adds copy/image/Figma icons to the embedded icon set.

### Changed
- The `serve` transport now enforces OAuth by default: unauthenticated `/mcp` requests receive a `401 + WWW-Authenticate` challenge so OAuth-capable clients (Claude, ChatGPT, MCP Inspector) automatically initiate the consent flow; set `WEBCAKE_OAUTH=0` to restore the previous open-access behavior.

## [1.0.76] - 2026-06-15

### Added
- `validate_page` now warns when `specials.custom_css` sets layout or structural CSS properties (`position`, `top`, `left`, `right`, `bottom`, `inset`, `width`, `height`, `display`, `float`, `flex`, `grid`) that override the element's absolute-canvas box and break the page layout; only visual properties (`background`, `box-shadow`, `filter`, `backdrop-filter`, `transition`, `transform`, etc.) are permitted.
- `validate_page` now warns when `settings.extra_css` has unbalanced braces or contains selectors not scoped to a specific `#w-<element id>` or `specials.custom_class` — including bare element tags (`body`, `div`, `p`, etc.), the universal `*` selector, and Webcake-internal class names (`.section-container`, `.rectangle-css`, `.group-*`, etc.) — which would restyle the entire page and break the layout.
- `validate_page` now warns when `settings.bhet` or `settings.bbet` contains no HTML tags (raw CSS/JS placed in the wrong field instead of `settings.extra_css` / `settings.extra_script`), when a `<style>` block inside them has unscoped selectors, or when a `<script>`, `<style>`, or `<div>` tag is left unclosed.

### Changed
- `get_generation_guide` and server instructions now include explicit SAFETY rules for the custom-code escape hatches: scope every `settings.extra_css` rule to `#w-<id>` or a `specials.custom_class`; restrict `specials.custom_css` to visual-only declarations (no layout props); ensure all `bhet`/`bbet` HTML is fully closed; wrap `extra_script` in `try/catch` and run on `DOMContentLoaded`; `validate_page` flags every violation as a warning requiring a fix before publishing.

## [1.0.75] - 2026-06-15

### Added
- New `get_icon_svg` tool resolves Material Symbols (`ms:<name>`) and Font Awesome (`fa:<name>`) icon-font references to real inline SVG markup via the public Iconify API, so clones of Stitch and other icon-font pages can render native icons instead of dropping them; no Webcake credentials needed.
- `new_page_skeleton` now accepts `desktopWidth` (960 or 1200) and `mobileWidth` (420 or 360) parameters to initialize `settings.width_section` on the returned skeleton.

### Changed
- `settings.width_section.desktop` and `settings.width_section.mobile` are now schema enum fields (desktop: 960 or 1200, mobile: 420 or 360); the generation guide and server instructions now document canvas width as a per-breakpoint design choice and advise using 1200 for wide, multi-column, or editorial layouts and when cloning references wider than 960 (e.g. a Google Stitch screen at ~1280).
- `validate_page` now warns when a `rectangle` element with `config.svgMask` set has no `styles.background`, since the masked icon is invisible without a solid background color; icon-font glyph text-blocks (Material Symbols / Font Awesome `<span>`) are no longer flagged for emoji-only or text-overflow warnings.
- `ingest_html` and `ingest_url` now classify Stitch-style `<nav class="fixed top-0…">` top bars that have no `<header>` tag as `header` role; a pinned bottom `<nav>` action bar is excluded from this rule.
- `ingest_html` and `ingest_url` now classify 2-card repeating grids as `features` role (previously ≥3 cards were required), and assign an `about` role to content sections with a heading and prose paragraphs (previously `unknown`).
- `ingest_html` and `ingest_url` now surface Material Symbols and Font Awesome icon names in `IngestedBlock.icon` as `ms:<name>` / `fa:<name>` so the model can call `get_icon_svg` to retrieve the real SVG and render native Webcake icon elements.
- `ingest_html` and `ingest_url` now detect Tailwind pill-button anchor tags (rounded + background/border + padding utilities) as CTAs, extend CTA band classification to sections with up to 3 supporting paragraphs (previously 1), and surface Tailwind gradient strings in compact-mode AST output (previously full mode only).
- Generation guide (`get_generation_guide`) and server instructions updated to document canvas-width selection guidance and the full icon rendering workflow: call `get_icon_svg`, place the SVG in both breakpoints' `config.svgMask`, set `styles.background` to the icon color, and keep the box square.

## [1.0.74] - 2026-06-13

### Added
- `ingest_html` and `ingest_url` now extract Tailwind gradient utilities (`bg-gradient-to-*`/`from-*`/`via-*`/`to-*`) from the page's class attributes, resolve the color stops through the palette from `tailwind.config`, and return them as `gradients` in the AST — covering Stitch CTA and hero backgrounds where the Play CDN never emits the resolved CSS.
- `ingest_html` and `ingest_url` now detect per-section hover and transition effects from Tailwind utility classes (`hover:`, `group-hover:`, `active:`) and return them as `hover_effects` on each `IngestedSection`, normalized to effect names (`scale`, `image-zoom`, `lift`, `slide`, `fade`, `underline`, `shadow`, `bg-color-change`, `text-color-change`, `border-color-change`) so the model can reproduce them via Webcake hover events instead of producing a static page.
- `validate_page` now warns when `specials.custom_css` or `specials.custom_class` is set on an element but `specials.customAdvance` is not `true`, since the renderer silently drops both without that flag.
- `validate_page` now warns when `specials.custom_css` contains a CSS selector, `:hover`, `@keyframes`, or media query — those constructs corrupt the element's `#w-<id>{…}` declaration rule and must instead go in `settings.extra_css`.

### Changed
- Schema descriptions for `settings.extra_css` and `settings.extra_script` are improved; two previously undocumented page-level injection fields `settings.bhet` (raw HTML block injected before `</head>` — webfonts, `<meta>`, analytics pixels) and `settings.bbet` (raw HTML block injected before `</body>` — chat widgets, GTM `<noscript>`, third-party embeds) are now documented in the schema.
- `specials` schema description now documents the universal escape-hatch keys available on any element: `customAdvance` (boolean gate — must be `true` for `custom_css`/`custom_class` to take effect), `custom_css` (CSS declarations injected inside the element's `#w-<id>{…}` rule), and `custom_class` (extra class names added to `#w-<id>`, targetable from `settings.extra_css`); section-only `isCustomTracking`/`customTracking` for per-section tracking snippets are also documented.
- Server instructions now prescribe an explicit "BEYOND ELEMENT CAPABILITY" escape-hatch path: reach for `specials.custom_css`/`specials.custom_class` (with `specials.customAdvance:true`) for per-element CSS beyond built-in specials, and `settings.extra_css`/`settings.extra_script`/`settings.bhet`/`settings.bbet` for page-level CSS, JS, and arbitrary HTML injection (hover rules, `@keyframes`, analytics pixels, webfont links), rather than leaving effects out; the Google Stitch reference-input documentation is updated to include `gradients` and `hover_effects` in the list of AST fields returned.

## [1.0.73] - 2026-06-13

### Added
- `ingest_html` and `ingest_url` now extract the full design system from a `tailwind.config` script block when present (Google Stitch and other Tailwind-CDN pages): the AST gains a `palette` field (token-named color map, e.g. `primary→#a43b38`, `surface-container-low→#f3f3f3` — maps utility classes like `text-primary` / `bg-surface-container-low` back to real hex values) and a new `design_tokens` field with the resolved spacing grid, corner radii, and type scale (e.g. `display-lg→48px`, `xl→80px`), so the rebuilt page matches the source's exact sizing and colors instead of guessing.
- Server instructions now document Google Stitch as a fourth reference-input mode: call the Stitch MCP's `get_screen` tool, pass the returned `htmlCode.downloadUrl` to `ingest_url(detail:'full')`, read the `palette` and `design_tokens` from the returned AST to lock the design system, reuse the page's image URLs (they auto-host on save — Stitch's `googleusercontent.com` images included), then call `create_page`.

### Fixed
- `ingest_html` and `ingest_url` auto-rehost now correctly handles image CDNs that serve images without a file extension in the URL path (such as `lh3.googleusercontent.com` used by Google Stitch), so Stitch-generated images carried into `specials.src` are re-hosted to the Webcake CDN on save instead of being stored as hotlinked ephemeral URLs that would soon 404.

## [1.0.72] - 2026-06-13

### Fixed
- When cloning a LadiPage or Webcake-published page via `ingest_html` / `ingest_url`, `html-box` elements' passthrough HTML content now has its source-builder class tokens renamed to Webcake-neutral equivalents (`ladi-html-code` → `webcake-html-box`; any other `ladi-*` → `webcake-*`), so cloned pages no longer ship LadiPage class names into the stored source; image CDN URL paths (`ladicdn.com`) are left intact.

## [1.0.71] - 2026-06-13

### Added
- `ingest_html` and `ingest_url` now automatically convert absolute-canvas builder exports (LadiPage-family / Webcake-published HTML) into a ready-to-save Webcake page `source`, folded into the response as `source` + `clone_notes` + `clone_notice`; the heavy per-element geometry is summarized to `canvas_summary` and the model passes the `source` directly to `create_page` instead of hand-rebuilding element-by-element from the canvas.
- `create_page`, `update_page`, `add_section`, and `patch_page` now automatically download and re-host external image URLs found anywhere in the source (specials.src, `url(...)` backgrounds, gallery `item.link`, video poster) to the Webcake CDN before storing; the response's `rehost` field reports candidates/rehosted/failed counts, so the model no longer needs to pre-call `upload_images` for reference or web image URLs — only local file paths from the user's computer still require an explicit `upload_images` call.

### Changed
- Generation guide (`get_generation_guide`) and server instructions updated to document the save-time auto-host behavior: reference and web image URLs can be placed directly in specials.src / gallery `item.link` / url(...) backgrounds and are re-hosted automatically on save; `upload_images` is now only required for local file paths the server cannot read.
- `ingest_html` and `ingest_url` `sections` parameter description updated: re-fetching a specific section now returns a per-section `source` ready to pass directly to `add_section`, rather than just raw per-element canvas detail.

### Fixed
- LadiPage canvas parser now captures spin-wheel face (`.ladi-spin-lucky-screen:before`) and spin button (`.ladi-spin-lucky-start`) background images into a separate `spin` map instead of the shared `child` CSS-rule map, preventing both images from colliding and overwriting each other.
- `expand` now correctly derives `styles.background` from a real `specials.src` even when the factory seed has already pre-filled `styles.background` with a placeholder URL (placehold.co), preventing the placeholder from rendering on the published page instead of the intended image.

## [1.0.70] - 2026-06-13

### Changed
- `upload_images` default changed from `dry_run:true` to `dry_run:false` — the tool now uploads images and returns the hosted URL map on every call without requiring an explicit `dry_run:false`; pass `dry_run:true` only to preview what would be processed without any network or filesystem activity.
- Generation guide (`get_generation_guide`) and server instructions updated to document that `upload_images` uploads by default; `dry_run:true` is now the opt-in no-op preview, not the default.
- `ingest_html` and `ingest_url` canvas element cap doubled from 500 to 1000, and canvas payload size cap raised from 80 000 to 1 000 000, allowing larger LadiPage and Webcake-published HTML exports to be fully parsed.

## [1.0.69] - 2026-06-12

### Changed
- `upload_images` dry-run response now returns an `action_required` field (replacing the previous soft `hint`) that explicitly blocks the model from assembling the page or falling back to placeholders before re-calling with `dry_run:false`.
- `upload_images` successful-upload response now includes a `usage` field directing the model to place each hosted URL in every element that referenced the original (`specials.src`, gallery `item.link`, section background); for failed entries the fallback chain (`search_images` → web-search re-upload → placeholder last) is prescribed inline.
- `upload_images` tool description, generation guide (`get_generation_guide`), and server instructions now explicitly state that the default `dry_run=true` uploads nothing and returns no hosted URLs; the model is required to call with `dry_run:false`, batch more than 20 entries across multiple calls, and wait for the returned images map before filling any `specials.src`, gallery link, or background.

## [1.0.68] - 2026-06-12

### Added
- `ingest_html` and `ingest_url` now auto-detect absolute-canvas builder exports (LadiPage-family pages and Webcake-published HTML): bare positioned-div layouts whose geometry lives in per-id CSS rules are parsed element-by-element and returned as a `canvas` payload — `builder`, `width` (420 mobile / 960 desktop, matching the Webcake canvas so geometry transfers 1:1), `mobile_only`, `sections[].{id,height,background,elements}`, and `popups`; each element carries `type` (decoded from the builder's id prefix), `box` (`top`/`left`/`width`/`height` in px; `fixed:true` for pinned elements), `text`, `src` (full-size image URL with CDN size prefix stripped), `crop`, `style`, `animation` (entrance/attention effects from the builder), `input`, `events`, `sticky`, and `config` (spin-wheel prizes decoded to `{label,chance}`, countdown minutes, popup delay); when `canvas` is present the model rebuilds the page from it element-by-element and keeps popups in the top-level array.
- `ingest_html` and `ingest_url` accept a new `sections` parameter (array of canvas section ids from a prior call's `canvas.sections[].id`; `"SECTION_POPUP"` selects popups) to re-fetch specific sections in full untrimmed detail when `canvas.truncated:true`, pairing naturally with incremental section-by-section builds via `add_section`.
- `ingest_html` and `ingest_url` now auto-repair garbled Vietnamese text caused by UTF-8 bytes mis-decoded as Latin-1 (mojibake), common in saved-to-disk LadiPage exports, and include a `warning` in the result describing the repair when it applies.

### Fixed
- Draft cache now implements true sliding expiration: `getDraft` refreshes the TTL on every read in addition to every write, so an actively-worked draft never expires mid-workflow regardless of how many read-only fix rounds it goes through before `patch_page` commits it.

## [1.0.67] - 2026-06-12

### Added
- `upload_images` now accepts local file paths in the `urls` parameter — absolute POSIX paths (`/…`), home-directory paths (`~/…`), `file://` URIs, and Windows drive paths (`C:\…`) — so the AI can re-host images directly from the user's machine without routing them through a third-party service; local paths are only permitted when the server runs in stdio mode and are rejected per-entry on the remote HTTP transport.
- Per-image size limit for `upload_images` raised from 8 MB to 200 MB, matching the backend's multipart `Plug.Parsers` limit.

### Changed
- `upload_images` now sends images via multipart/form-data upload instead of base64-encoded JSON, improving transfer efficiency for large images; local file MIME type is determined by magic-byte sniffing (with extension as fallback).
- Generation guide (`get_generation_guide`) and server instructions updated to document that local file paths from the user's machine can be passed directly to `upload_images` without going through a third-party upload host.

## [1.0.66] - 2026-06-12

### Changed
- Generation guide (`get_generation_guide`) and server instructions now prescribe a four-step image sourcing priority: (1) re-host user-supplied or reference-HTML images via `upload_images`; (2) call `search_images` for empty slots; (3) if `search_images` returns `ok:false`, is unreachable, or has no fitting photo, find a real image independently using whatever web-search or fetch capability is available then re-host it via `upload_images`; (4) use a `placehold.co` placeholder only as the last resort after both (2) and (3) fail — the guide explicitly prohibits jumping straight from a failed search to a placeholder.

## [1.0.65] - 2026-06-12

### Added
- `validate_page` now warns when a single-line `text-block` label sitting on a rounded `rectangle` (the badge/pill pattern) is vertically or horizontally off-center: it uses real per-character font metrics to locate the rendered line box and the pill's geometric center, and reports the exact corrected `top` and `left` values when the offset exceeds a few pixels.
- `validate_page` also warns when the badge label text is wider than its pill rectangle and suggests the correct pill width with standard horizontal padding.
- Generation guide (`get_generation_guide`) now includes a BADGE/PILL authoring recipe: build the pattern as two elements — a rounded `rectangle` (pill) plus a `text-block` layered on top — size the pill from the estimated text width, and center the LINE BOX (not `styles.height`) because the renderer draws `text-block` height as auto from `top`; also documents that applying `styles.background` to a `text-block` enables gradient-text-fill mode (the renderer sets `-webkit-text-fill-color:transparent`), making the glyphs invisible instead of adding a backdrop.

## [1.0.64] - 2026-06-12

### Added
- `validate_page` now warns when a `rectangle` element's `svgMask` is misconfigured: placed in `specials` or `styles` instead of `responsive.<bp>.config` (where the renderer reads it), set on only one breakpoint, not starting with `<svg`, missing a `viewBox`, containing no drawable shape elements, or lacking a visible `styles.background` (the SVG is only a mask — visible color comes entirely from `styles.background`).
- Generation guide (`get_generation_guide`) and server instructions now embed the full element type catalog (all types grouped by category) so the model always sees the complete menu of available types without a `list_elements` call.

### Changed
- `validate_page` text-overflow checks (own-box and sibling-collision) now use real per-character font advance widths with greedy word-wrap, honoring `fontWeight`, `letterSpacing`, `textTransform`, and `lineHeight`; the previous flat `chars × fontSize × 0.55 / width` approximation under-counted UPPERCASE and bold headings, allowing overlaps to slip through undetected.
- Text height estimation guidance in `get_generation_guide` updated to recommend a wider character factor (0.7) for ALL-CAPS/uppercase headings and to note that `validate_page` re-checks box sizing with real font metrics.

## [1.0.63] - 2026-06-11

### Added
- `create_page` now auto-publishes after a successful create: builds the rendered app via the build host and calls the editor's `publish_html` route so the new page's preview renders immediately; a failed auto-publish never fails the create — `result.publish` carries the outcome and retry hint.
- `create_page` accepts a new `publish` parameter (default `true`); set `false` to create source-only and skip auto-publishing.
- `editor_url` returned by `create_page`, `update_page`, and `add_section` is now a self-logging-in link (routed through the builder's `/transport` endpoint with the caller's JWT), so the page owner can open it without first logging in to Webcake.
- `publish_page` result now includes a `live` boolean (`true` when the `publish_html` route ran and the `PagePublishedV2` record was written).
- Draft cache TTL extended from 30 minutes to 2 hours; now overridable via the `WEBCAKE_DRAFT_TTL_MS` environment variable.

### Changed
- `patch_page` tool description (and related error hints in `create_page`, `add_section`, and `validate_page` output) now explicitly states that `op:'update'` merges and cannot delete an existing key — schema `additionalProperties` errors require `op:'replace'` with a clean node.
- `create_page` failure hint now detects transient backend 404/5xx errors and advises against dropping `organization_id` when retrying, to prevent pages from landing in the wrong workspace.
- Server instructions updated to document the auto-publish behavior, the `editor_url` self-sign-in constraint (share with the page owner only), the ~10-minute preview link expiry, and the need to run `publish_page` after edits to rebuild the rendered app.

### Fixed
- `publish_page` now correctly calls the editor's `publish_html` route (which creates/updates the `PagePublishedV2` record that all public serving paths read) instead of the legacy `/edit/publish` route that only saved a version without making the page live; the publish payload now matches the editor's `PublishModal` format (`data_node`, `settings`, `render_type`, `auto:false`).
- Schema error messages from `validate_page` (and every tool that invokes it) now name the enclosing element's `id` and `type`, the offending property key (for `additionalProperties` errors), and the actual bad value (for `enum`/`type` errors), so the model can target the correct element on the first fix attempt.
- The expand pipeline (called by `create_page`, `update_page`, `add_section`, `validate_page`, and `patch_page`) now automatically relocates `responsive.<bp>.animation` into `responsive.<bp>.config.animation` when the two are confused, silently correcting the most common "must NOT have additional properties" schema error before validation.

## [1.0.62] - 2026-06-11

### Added
- `validate_page` now warns when a `text-block`'s estimated rendered height overflows onto a sibling element placed directly below its declared box; the warning names both the overflowing block and the victim element, and prescribes the exact new height and minimum top offset to apply.
- `validate_page` now warns when a section's declared height exceeds the bottom of its lowest child by more than 320px, flagging the empty trailing band at the section's bottom.
- `validate_page`, `create_page`, `update_page`, `add_section`, and `patch_page` now include a `warnings_notice` field alongside any non-empty `warnings` list; the notice is an explicit fix directive so the model treats every warning as a required correction rather than advisory output.

### Changed
- `validate_page`'s own-box text-overflow check now applies a tighter slack of `min(fontSize × 1.4, 24px)` instead of one full line, catching the common 2-line heading placed on a 1-line-sized box that previously slipped through at larger font sizes.
- `validate_page` tool description updated to describe warnings as "visible design defects" that must be fixed and re-validated to an empty list before persisting; only a demonstrably false positive may remain.
- Generation guide (`get_generation_guide`) and server instructions now mandate fixing every `validate_page` warning before the first `create_page` or `update_page` call, and before reporting a page as done to the user.

## [1.0.61] - 2026-06-11

### Added
- `ingest_html` and `ingest_url` now return a `size_hint` field (`{ height, basis, css? }`) on every AST section, providing the desktop section height in px derived from explicit `height`/`min-height` CSS rules on the source element when present or estimated from content volume otherwise; the generation guide (`get_generation_guide`) now directs the model to set each rebuilt section's desktop height from this hint instead of the 800 px default, so the page's vertical rhythm tracks the source.
- `ingest_html` and `ingest_url` in `detail:'full'` mode now return a `widgets` array on sections that contain composite visuals (phone or device mockups, chat threads, mini dashboards, browser frames), each entry providing the cleaned source HTML and matching stylesheet rules as `{ hint, html, css? }`; the generation guide now directs the model to build each composite widget as one `html-box` by inlining `widgets[].css` rules into `widgets[].html` verbatim rather than approximating the markup from summary fields.

## [1.0.60] - 2026-06-11

### Fixed
- The `expand` pipeline (invoked by `create_page`, `update_page`, `add_section`, `validate_page`, and `patch_page`) now auto-canonicalizes every `url()` layer in `styles.background` to the editor's exact shorthand; a non-canonical URL background (such as CSS copied from a reference page) previously survived the first save but was mangled to `undefined/ undefined/ …` the next time the page was edited in the Webcake editor, rendering the background band blank.

### Changed
- Generation guide (`get_generation_guide`), server instructions, and the `ingest_html`, `ingest_url`, `search_images`, and `upload_images` tool descriptions now enforce a strict image-source priority: images supplied by the user or found in a reference HTML/URL (ingest AST `images`, `background_images`, `og_image`) must be re-hosted via `upload_images` and reused in their original slots for both `intent:'adapt'` and `intent:'clone'`; `search_images` is reserved for image slots that have no source image.
- `ingest_html` and `ingest_url` `intent` parameter description clarified: `intent:'adapt'` rewrites the page text for the user's brand while reference images are still re-hosted via `upload_images` and preserved in place.

## [1.0.59] - 2026-06-11

### Changed
- `create_page` now resolves the organization automatically on the real run (`dry_run:false`): if the account has exactly one org it is auto-selected and the result includes `organization_auto_selected:true`; if there are multiple orgs and none is specified, the tool returns `ok:false` with the org list and a `draft_id` so the caller re-calls with the chosen `organization_id` — no up-front `list_organizations` call is needed before saving.
- `create_page` now accepts `organization_id:"personal"` as a sentinel to explicitly save a page without any organization, bypassing auto-resolution entirely.
- `create_page` dry-run response now includes an `organization_note` field that describes how the organization will be resolved on the real run given the current inputs.
- Generation guide (`get_generation_guide`) and server instructions updated to match the new org-resolution rules: call `list_organizations` only when the account has 2+ orgs; with exactly one org, `create_page` selects it automatically; pass `organization_id:"personal"` only when the user explicitly wants no org.

## [1.0.58] - 2026-06-11

### Changed
- `html-box` descriptor (`get_element`) has been rewritten to document COMPOSITE VISUALS as the primary use case: intricate non-interactive mockups such as phone/chat threads, mini dashboards, browser-window frames, inbox/notification lists, and ticket-style cards should use ONE `html-box` instead of dozens of absolute-positioned elements; the descriptor now includes a full authoring recipe (inline styles only, root `div` fills the box via `width:100%;height:100%;box-sizing:border-box;overflow:hidden`, flex/grid allowed inside, content must fit `styles.height`, `specials.html` must be HTML-escaped, both breakpoints required, font-family inline on the root), explicit when-not-to-use guidance (primary copy, CTAs, form fields, event targets), and a phone-chat mockup example.
- Generation guide (`get_generation_guide`) and server instructions now direct the model to rebuild a composite widget found in an ingested page or screenshot as a single `html-box` with all styles inlined, rather than decomposing it into element soup.

## [1.0.57] - 2026-06-11

### Added
- New `upload_images` tool re-hosts up to 20 external image URLs or `data:` URIs as Webcake-hosted URLs (statics.pancake.vn) by downloading and uploading each image to the Webcake backend; no Webcake credentials required; defaults to `dry_run=true`.
- `ingest_html` and `ingest_url` now accept a `detail` parameter (`'compact'` default / `'full'`); `detail:'full'` returns a richer AST (up to ~25 KB) that adds the CSS custom-property palette, `background_images` extracted from `<style>` blocks, per-section repeating blocks (cards/tiles/steps with title/body/image/cta), `li` lists, gradients, and images as `{ src, alt }` objects; use for clone-faithful rebuilds.

### Changed
- `publish_page` now calls the Webcake build host (`POST <buildBase>/render/build`) before publishing when one is configured (prod auto-preset `https://build.webcake.io`, override with `WEBCAKE_BUILD_BASE` env or `x-webcake-build-base` header), so the published page and `/preview/<page_id>` render immediately without re-saving in the editor; the result now includes a `rendered` boolean; the dry-run response now includes a `build_step` field showing whether the build host would be called; when no build host is available the tool falls back to source-only publish with a `warning` in the result.
- `text-block` descriptor now documents that the element does not emit `border-radius`; for a rounded pill or badge shape, place a `rectangle` (with `borderRadius`) behind the `text-block` — setting `styles.background` on a `text-block` activates gradient text-fill mode, not a box fill.
- Generation guide and server instructions now include a TAG/BADGE pill recipe, document that `borderRadius` is a CSS-unit string (e.g. `"13px"`), add a REFERENCE INPUT section with `detail:'full'/'compact'` guidance and role-to-element mapping hints for `ingest_html`/`ingest_url`, and list `upload_images` in the tool registry with guidance to re-host image URLs found in ingest results when intent is `'clone'`.

## [1.0.56] - 2026-06-11

### Added
- The `expand` pipeline now automatically derives `styles.background` from `specials.src` for every `image-block` node; the live published renderer reads only `styles.background`, so pages authored with only `specials.src` set previously rendered blank on publish.
- `validate_page` now errors when `countdown.specials.type` is missing or is not `minute`, `duration`, or `daily`; an invalid type throws a TypeError at runtime leaving the timer dead.
- `validate_page` now errors when a `video` with `typeVideo='vimeo'` or `typeVideo='webcake'` is missing `specials.video`, or when `typeVideo='youtube'` is missing `specials.id`; either omission crashes the whole page on load.
- `validate_page` now errors when an `address` element's `specials.field_name` is not exactly `province_id/district_id/commune_id`; any other value causes the province/district/commune dropdowns to never populate.
- `validate_page` now errors when a `verify-code` in split-input mode (the default) has `length_otp` other than 4 or 6; any other value renders no OTP boxes at all.
- `validate_page` now errors when a `random-number` is missing or has a non-numeric `startNumber`, `endNumber`, or `jumpNumber`; any missing value renders the literal string `NaN` on the live page.
- `validate_page` now errors when a `spin-wheel`'s segment percents do not sum to 100; unbalanced percents throw a TypeError on spin.
- `validate_page` now errors when a `survey` option lacks a `title` and `specials.type` is not `image`; a missing title causes a TypeError during page build.
- `validate_page` now warns when an `image-block` has neither `specials.src` nor a `url()` in `styles.background` for a breakpoint (renders blank on the published page at that breakpoint).
- `validate_page` now warns when a `text-block` has `styles.background` set without `styles['-webkitBackgroundClip']:'text'`; gradient text-fill mode makes all glyphs invisible on the live page without the clip key.
- `validate_page` now warns when a `text-block`'s visible text consists entirely of standalone emoji; the recommendation is to use a `rectangle` with `config.svgMask` and a brand-color `styles.background` for card icons instead.
- `validate_page` now warns when a `text-block`'s estimated wrapped height exceeds the declared box height; live text height is auto, so the overflow pushes the elements below downward.
- `validate_page` now warns when an `editor-blog` element's `specials.html` appears to contain escaped HTML (`&lt;` present); the publisher injects html raw, so escaped markup renders as literal tag strings on the live page.
- `validate_page` now warns when a `list-paragraph` has missing or empty `specials.text`; the live renderer renders the literal string `undefined` when the key is absent.
- `validate_page` now warns when a `checkbox` element is used; the published renderer has no case for this type and renders it blank — use `checkbox-group` with a single option instead.
- `validate_page` now warns when a `grid` is missing `specials.datasetId`; without a dataset the grid is permanently hidden (opacity 0, off-canvas) on the published page.
- `validate_page` now warns when a `cart-items` element is placed; the published renderer has no case for it and renders an empty string — the real cart UI is the WCart floating drawer beside the cart icon.
- `validate_page` now warns when a form's `specials.submit_success` is a string; it must be the number `1` or `2` — a string silently falls to the no-op redirect branch.
- `validate_page` now warns when a form has `submit_success=1` but `popup_target` is missing or refers to a non-existent element id; the submit then succeeds with no user feedback.
- `validate_page` now warns when a form has `submit_success=2` but `redirect_url` is missing; the redirect destination is unknown and the submit is a no-op.
- `validate_page` now warns when a form field (`FIELD_TYPES` element) is nested inside a group or other container rather than as a direct child of the form; the form's submit loop does not recurse, so nested fields validate but never submit.

### Changed
- Element descriptors for all five categories (layout, content, form, commerce, marketing) have been updated with verified renderer-contract behavior — crash conditions, dead specials, required keys, corrected types, and default values — derived from the production renderer source for 30+ element types; these updates are reflected in `get_element`, `list_elements`, and `get_generation_guide`.
- `section` descriptor now warns that `globalSection:true` renders the section empty on a normal page publish, and that `custom_class`/`custom_css` take effect only when `specials.customAdvance:true`; `video_background` and the `pageLoadEvent` enum values are now fully documented.
- `dynamic_page` descriptor now prominently warns that children are dropped by the renderer on a normal publish; use `section` for all normal content.
- `group` descriptor now documents that a group's own background and border do not render on the live page (use a full-size `rectangle` as the first child for visual styling) and adds `scrollAuto:'yes'` for horizontal-scroll mobile strips.
- `grid` descriptor now marks `specials.datasetId` as required for live rendering (without it the grid is permanently hidden), corrects `timeSlide` units to seconds, and notes that only `children[0]` is used as the clone template on the published page.
- `carousel` descriptor now documents that the renderer overrides `styles.width`, that `autoplayMode` is the string `'off'|'start'|'repeat'` (not a boolean), and adds `transition`/`transitionTime` config keys; `slide` and `popup` descriptors now mark `specials.src` as dead on the published renderer (set the background via `styles.background` instead).
- `popup` descriptor now enumerates `position` values and documents `openInPage`, `delayPopup`, `scrollTo`, and `maxHeight` keys.
- `text-block` descriptor now documents that `styles.background` activates gradient text-fill mode (requires `styles['-webkitBackgroundClip']:'text'`) and that `styles.backgroundTxt` is the correct key for a colored box behind the text; `config.virtualHeight` is also documented.
- `image-block` descriptor now explains that the live renderer reads `styles.background` (not `specials.src`) and that the server auto-derives it from `specials.src` on every expand; CDN crop keys (`widthBgImage`, `heightBgImage`, `topBgImage`, `leftBgImage`) and `keep_solution` are now documented.
- `rectangle` descriptor now fully documents `config.svgMask` for per-breakpoint scalable SVG icon shapes and recommends this pattern over keyboard emoji for feature card icons; the `line` seed now sets default `borderWidth`, `borderStyle`, and `borderColor` (previously no visual defaults were seeded, making the element invisible without explicit styling).
- `button` descriptor now warns that the `change_background` and `change_text_color` hover event actions are broken on published pages (the CSS variables they rely on are never defined at publish time); use `change_color` with `change_color_type` instead.
- `video` descriptor now documents required specials per `typeVideo`, notes that a `url()` in `styles.background` takes precedence over the `specials.img` poster (do not set a flat background color on a video element), and documents `videoFit`.
- `gallery` seed now sets `config.showThumbnail:true` on both breakpoints; previously unset, the live renderer showed an 80px thumbnail strip while the editor hid it; the descriptor now documents that video items must use `type:'video'` and that `typeVideo:'upload'` renders empty on the live page.
- `html-box` and `editor-blog` descriptors now clarify their opposite HTML-escaping behaviors (`html-box` stores escaped HTML; `editor-blog` stores raw HTML) and that both have a wrapper height fixed to `styles.height`.
- `form` descriptor now documents that all form fields must be direct children of the form (not nested inside groups or rectangles), corrects `submit_success` as a number (not a string), marks `popup_target` as required when `submit_success=1`, and adds `sync_to_crm`; the seed now sets `fb_event_type:'none'` and `sync_to_crm:'none'`.
- `checkbox` descriptor now marks the element as non-functional on the published page; use `checkbox-group` with a single option instead.
- `address` descriptor now marks `specials.field_name` as the canonical fixed value `province_id/district_id/commune_id` required by the renderer, and the seed now sets this value directly (it previously seeded a dynamic `address_<id>` value that caused the dropdowns to never populate).
- `verify-code` seed now sets `type_otp_input:'split-input'` and `length_otp:6`; the descriptor documents that split-input only renders OTP boxes for `length_otp` 4 or 6.
- `cart-items` descriptor now prominently warns not to place this element; `table` descriptor now makes `specials.sourceTable` the primary content key (the SSR publisher renders only this and the google_sheet branch is commented out in the production publisher).
- `countdown` seed now sets `customize:'nothing'` (was `false`) and adds `showHour:true`; the descriptor corrects `customize` from a boolean to the string `'customize'|'nothing'` and marks `specials.type` as required.
- `spin-wheel` seed now sets `background`, `backgroundBtn`, `spin`, `rotate`, `popup`, `popupTurnOver`, and `showCoupon`; the descriptor corrects `spin` to a string-number of turns, marks `message` as required when `popup='default'`, and corrects `showCoupon` to the string `'yes'|'no'`.
- `notify` descriptor now corrects `dataType` values (1=Google Sheets, 2=dataset; there is no static-data `0`), corrects `soundMode` to the string `'none'|'default'|'link'` (was documented as a boolean), fixes `source`/`sheetID` semantics (source is the spreadsheet ID; sheetID is the tab name), and documents `config.notiPos` for viewport-pinned toast positioning.
- `change_background` and `change_text_color` hover event actions are now documented as legacy and broken on published pages in the event vocab; `change_color` with `change_color_type` is the correct modern replacement.
- `get_generation_guide` now includes a TEXT HEIGHT MATH section explaining that live `text-block` height is auto with a wrapping-estimate formula; the HERO section warns against text columns running under an adjacent image; the FEATURES section recommends `rectangle`+`config.svgMask` over keyboard emoji for card icons; a CARD ANATOMY note documents the group-as-container pattern.
- Server instructions now note that `get_element` must be called for any element type not already fetched in the current conversation (including when building a second page in a long session where earlier skeletons may have been compacted out of context).
- `validate_page` "has children but not a container type" error message now includes the element id and a `patch_page` fix hint describing the correct group-with-rectangle-backdrop structure.

## [1.0.55] - 2026-06-10

### Fixed
- The `install` command now correctly locates `claude_desktop_config.json` on Windows when Claude Desktop was installed from the Microsoft Store: the Store build is MSIX-sandboxed and reads its config from `%LOCALAPPDATA%\Packages\Claude_<hash>\LocalCache\Roaming\Claude\` instead of `%APPDATA%\Claude`; the installer detects the package directory first and falls back to the legacy path when the Store package is absent.

## [1.0.54] - 2026-06-10

### Added
- The installer (`install` command) now supports five additional IDE/agent targets: Antigravity, Gemini CLI, Cline, Kiro, and OpenCode; pass `--ide antigravity`, `--ide gemini`, `--ide cline`, `--ide kiro`, or `--ide opencode`, pick them from the interactive menu, or use `--ide all` to configure every supported target at once; uninstall covers all five as well.

### Fixed
- The `login` command no longer hangs after a successful authentication when the browser holds a keep-alive connection open; the loopback server now closes all live connections as well as the listener on success or timeout.
- The `login` command now surfaces credential-save failures (permission errors, disk full, antivirus file lock, etc.) as a descriptive error message instead of silently crashing inside the request handler.
- The `login --port` flag now validates that the supplied value is a valid integer and exits with a clear error message when it is not.

## [1.0.53] - 2026-06-10

### Fixed
- The `login` command on Windows now opens the connect URL correctly: `cmd /c start` previously split the URL at the first `&` character (treating it as a command separator), causing the OAuth callback to arrive without the `state` parameter and be rejected; the URL is now passed with `windowsVerbatimArguments: true` and double-quoted so the full URL reaches the browser intact.

## [1.0.52] - 2026-06-10

### Added
- `validate_page` now errors when an element type that the renderer cannot animate (any type other than `group`, `image-block`, `text-block`, `rectangle`, `button`, `countdown`, `line`, `list-paragraph`, and `notify`) carries a non-`none` `config.animation.name`; the element would render stuck in its pre-animation state, and the error message includes a `patch_page` fix hint.
- `validate_page` now errors when `config.animation.name` is set to a value not in the editor's animate.css set; an unknown keyframe never runs and the element may render stuck or dim.
- `validate_page` now warns when `styles.opacity` is less than 1 at any breakpoint, because CSS opacity is permanent and renders the element and all its children faded forever; the warning recommends using rgba() alpha on the `color` or `background` property instead, or correcting the value via `patch_page`.

### Changed
- `get_generation_guide` animation rule now documents the 9 animatable element types, enumerates common animate.css entrance animation families (`fadeIn*`, `slideIn*`, `zoomIn*`, `bounceIn*`, `backIn*`, `flipIn*`, `lightSpeedIn*`, `rotateIn*`, `rollIn`, `jackInTheBox`), and explicitly prohibits setting `styles.opacity` below 1 for visual effects, directing authors to rgba() alpha instead.

## [1.0.51] - 2026-06-10

### Added
- `create_page`, `update_page`, and `add_section` dry-run responses now include a `draft_id`, and all three tools now accept `draft_id` as an input parameter: pass the returned `draft_id` with `dry_run:false` (or to a subsequent `patch_page` call) to commit, retry, or fix the cached payload without re-sending the full source JSON.
- All backend HTTP calls and `search_images` (Pexels direct and proxy) now enforce a request timeout (default 60 s, overridable via `WEBCAKE_HTTP_TIMEOUT_MS`); timed-out calls return a descriptive error noting the backend may still complete the operation.

### Changed
- `create_page`, `update_page`, and `add_section` now write the validated payload to the draft cache before making the network call, so any timeout or network failure always returns a `draft_id` that can be used to retry or fix without rebuilding the source.
- `update_page` validation failures now return a `draft_id` alongside the errors, matching the `create_page` behavior and allowing `patch_page({ draft_id, patches })` to fix only the offending elements.
- `patch_page` now handles all three draft kinds: `page` (create-failure — creates a new page), `sections` (cached `add_section` payload — appends to the stored page), and `update` (cached `update_page` or live-page patch source — overwrites the live page); an empty or omitted `patches` list with a `draft_id` commits the cached source as-is (skips apply, re-validates, honors `dry_run`) — the universal retry path after any timed-out write.
- `patch_page` in `page_id` (live-page) mode now caches the merged patched source before saving; a timeout or network failure returns a `draft_id` for retry with no patches.
- Server instructions updated with a `RETRY-AFTER-TIMEOUT` rule covering all mutating tools and a `DRY-RUN CACHE` rule: every mutating tool caches its payload before the network call and returns a `draft_id` on failure, and dry-run responses from `create_page`, `update_page`, and `add_section` include a `draft_id` for commit without re-sending.

## [1.0.50] - 2026-06-10

### Added
- New `publish_page` tool makes a page live: reads the page's current stored source, saves it as a new version, and creates or updates the `page_published` record; accepts optional `custom_domain` and `custom_path`; defaults to `dry_run=true` returning a JWT-redacted request preview; on success returns `published_url` (the custom-domain URL when attached, else the preview-host link) and `preview_url`.

### Changed
- `preview_url` returned by `create_page`, `update_page`, and `add_section` is now re-rooted onto the correct public preview host (preview.localhost:5800 / staging.webcake.me / www.webcake.me) instead of the builder subdomain; a new `WEBCAKE_PREVIEW_BASE` env var and `x-webcake-preview-base` request header override the host, and all three environment presets now carry a `previewBase` field.
- Server instructions now document the preview-vs-publish distinction: `preview_url` from `create_page`/`update_page`/`add_section` renders the stored source immediately without a publish step; call `publish_page` only when the user wants the page live on a custom domain or at the public published URL.
- `patch_page` and `add_section` parameter descriptions now explicitly note that element and section nodes may be sparse (server hydrates omitted `properties`/`runtime`/empty `events`+`children`/per-breakpoint `config` from factory defaults).

## [1.0.49] - 2026-06-10

### Changed
- `get_page` now returns a compacted source by default: factory-default boilerplate (`properties`, `runtime`, empty `events`/`children`, per-breakpoint `config`, and seed-equal style keys) is stripped from every element before returning, leaving the sparse authoring shape; the response includes `compacted:true` and an inline note; pass `compact:false` to receive the raw stored tree.
- `get_element` skeletons are now in the sparse authoring shape: the `skeleton` field contains only the keys the model should actually emit (`id`, `type`, both breakpoints' `styles`, `specials`, real `events`); a top-level `authoring` note is included in the response to reinforce the pattern.
- `new_element` now returns the element node in the sparse authoring shape (only meaningful keys — no `properties`, `runtime`, empty `events`/`config`) so the model can copy the result directly without stripping boilerplate.
- `create_page`, `update_page`, `add_section`, and `patch_page` parameter descriptions now explicitly state that sparse element nodes are accepted and that `properties`/`runtime`/empty `events`+`children`/per-breakpoint `config` should be omitted; the server hydrates them from factory defaults.
- `get_generation_guide` and server instructions now state that the entire authoring loop is sparse end-to-end: `get_element` skeletons, `new_element` output, and `get_page` sources all arrive in the sparse shape, so the model edits and sends back without re-adding boilerplate.
- Element descriptor examples for `text-block`, `image-block`, `button`, `input`, `select`, and `popup` are now written in the sparse authoring shape, removing `properties`, `runtime`, empty `events`, and per-breakpoint `config` to reinforce the expected emit format.

## [1.0.48] - 2026-06-10

### Added
- `create_page` now caches the expanded source in an in-memory draft store when validation fails and returns a `draft_id` alongside the validation errors, so the agent can fix only the listed invalid elements without rebuilding and re-shipping the whole source.
- `patch_page` now accepts `draft_id` (returned by a failed `create_page`) as an alternative to `page_id`: it applies per-element ops to the cached draft, re-validates the whole merged tree, preserves partial fixes across multiple patch rounds until the tree is valid, then creates the page; drafts expire after approximately 30 minutes (max 50 entries in memory).

### Changed
- `get_generation_guide` editing workflow and server instructions now document the `draft_id` fix-after-error path: when `create_page` fails validation, use the returned `draft_id` with `patch_page({ draft_id, patches, dry_run:false })` to repair only the offending elements and complete the page creation without rebuilding the source.

## [1.0.47] - 2026-06-10

### Added
- New `patch_page` tool edits an existing page by element id without re-sending the whole source: the agent sends per-element ops (`update`, `replace`, `remove`, `add` keyed by id), the MCP fetches the live source, applies the ops, validates the whole merged tree (blocking on errors), and saves; defaults to `dry_run=true`; credentials are required even on dry run because the live source must be fetched.

### Changed
- `get_generation_guide` workflow expands from four steps back to six: `get_element` is called per element type in step 2, images are fetched per slot in step 3b, `validate_page` is restored as a required step 5 before persisting, and `create_page` in step 6 recommends a `dry_run=true` preview before the final write.
- `get_generation_guide` editing workflow and server instructions now direct the agent to prefer `patch_page` for small edits (send only the changed element ids with their ops rather than the whole source) and add a fix-after-error path: when `create_page`, `update_page`, or `add_section` reports validation errors, correct only the offending element ids with `patch_page` instead of rebuilding the source.
- Server instructions reinstate the explicit requirement to call `validate_page` and fix every error before `create_page` or `update_page`, reversing the "VALIDATION IS BUILT IN" rule from v1.0.45 that removed this separate step.
- Server instructions update `dry_run` guidance: the pre-write dry-run round-trip may be skipped only when `validate_page` has already passed with no errors.

## [1.0.46] - 2026-06-09

### Changed
- `validate_page` now emits an advisory warning when no section, button, or text on the page carries a non-neutral color (white, black, or grey), catching pages that would render as a flat, colorless wall because section backgrounds were left unset.
- `get_generation_guide` section build hints now explicitly require setting `responsive.<bp>.styles.background` on every section at both breakpoints — the section factory default has no background, so an unset section renders transparent/white — and direct the agent to alternate light, tinted, and dark bands from the locked palette so consecutive sections read as visually distinct.

## [1.0.45] - 2026-06-09

### Changed
- `get_generation_guide` workflow condensed to four steps: element-type reads and image fetches are now batched into single calls (`get_element({types:[…]})` and `search_images({queries:[…]})`), and the separate `validate_page` pre-pass before `create_page` is removed since the persistence tool validates internally and blocks on errors.
- Server instructions replace the "always call `validate_page` before persisting" rule with a VALIDATION IS BUILT IN note: `create_page`, `update_page`, and `add_section` all validate the source and block on errors, so a standalone `validate_page` call is only needed when assembling source that will not be persisted in the same turn.
- Server instructions update the edit-page workflow to place `find_pages` as the first lookup step when a `page_id` is not already known, and direct the agent to call `update_page` with `dry_run=false` directly rather than running a separate `validate_page` round-trip first.

## [1.0.44] - 2026-06-09

### Added
- New `find_pages` tool searches the account's pages by name, domain (matches `custom_domain` or `default_domain`), and/or page id (filters are AND-combined) via the dedicated `/api/v1/ai/search_pages` backend endpoint; each result includes `id`, `name`, `organization_id`, `custom_domain`, `default_domain`, and `updated_at` so the agent can identify the correct page before editing — falls back to filtering `list_pages` client-side by name/id when the backend endpoint returns 404 (domain filter is noted as unavailable in that fallback path).

### Changed
- Server instructions now direct the agent to call `find_pages` as the lookup step when a `page_id` is not already known before the get→edit→update cycle, and `find_pages` is added to the tools list.

## [1.0.43] - 2026-06-09

### Changed
- The `GET /` web guide page has refreshed copy throughout: updated page title and meta description, simplified FAQ answers in both English and Vietnamese, and clearer UI text for the how-it-works section, flow diagram labels, and use-case cards.

## [1.0.42] - 2026-06-09

### Fixed
- `validate_page` now raises an error when a `countdown` element's `specials.language` is set to a value outside the eight supported word-values (`vietnam`, `english`, `filipino`, `khmer`, `lao`, `indonesian`, `thai`, `malay`, `custom`); locale codes such as `"vi"` or `"en"` would silently crash the renderer by passing an unrecognized key to its internal language table.
- `get_element` for `countdown` now documents that `specials.language` must be one of the eight supported word-values or `"custom"` (not a locale code like `"vi"`/`"en"`), and that `"custom"` requires `specials.customTranslation` with `day`, `hour`, `minute`, and `second` label strings.
- The `countdown` element seed now sets `specials.language` to `"english"` by default, so newly created countdown elements are valid without manual language configuration.

## [1.0.41] - 2026-06-09

### Changed
- `get_generation_guide` and server instructions now require the agent to write all page copy in the same language the user is chatting in, with full, correct diacritics and accents — for Vietnamese this means every word must carry its proper dấu (e.g. "Trân Trọng Kính Mời", "Ngày 15 Tháng 08 Năm 2025") and accent-stripped "không dấu" text is explicitly forbidden.

## [1.0.40] - 2026-06-09

### Added
- New `ingest_html` tool parses an HTML string into a compact reference AST (~2–5KB) that classifies sections by role (header, hero, features, form, cta, footer, etc.) and extracts headings, CTAs, images, form fields, and brand hints (top colors, fonts), so the agent can anchor to an existing page's layout without reading raw HTML token-by-token.
- New `ingest_url` tool fetches a public HTTP(S) page (10s timeout, 2MB cap) and runs it through the same `ingest_html` AST pipeline, with a client-rendering warning when `<body>` is essentially empty.

### Changed
- `get_element` now accepts a `types` array parameter for batch mode — fetch all element types a section needs in a single call (e.g. `types:['section','text-block','image-block','button']`) and receive `{ elements: { [type]: details } }`; the existing single-`type` call shape is unchanged for backward compatibility.
- `search_images` now accepts a `queries` array parameter for batch mode — run one query per image slot in parallel in a single call, with `pick='best'` (default) returning the top photo per query as a compact drop-in for `specials.src`, and `pick='all'` returning the full result per query; also adds `orientation`, `size`, and `color` filter parameters.
- `create_page`, `update_page`, `add_section`, and `validate_page` now expand sparse element nodes before validate/persist: the agent may omit boilerplate fields (`properties`, `runtime`, empty `events`/`children`, per-breakpoint `config`) and the server hydrates each node onto its factory seed, reducing the JSON the agent must emit per element by roughly half.
- `add_section` now ships new section(s) directly to the backend via the dedicated `/api/v1/ai/append_section` endpoint (server-side append — no whole-source get+put), falling back to the legacy get→merge→validate→put path only when that endpoint returns 404 (older backend).
- `validate_page` now emits an advisory warning when sections have inconsistent left-margin edges diverging by more than 48px on desktop, identifying the offending sections and their edges to flag the #1 page-alignment defect.
- Server instructions now direct the agent to call `get_element({types:[...]})` and `search_images({queries:[...]})` in batch when a section needs multiple element types or images, and add a REFERENCE INPUT section describing the three input modes: screenshot in chat (analyzed natively), HTML string via `ingest_html`, and URL via `ingest_url`.
- Server instructions now clarify when to skip the dry-run: call `create_page`/`update_page` with `dry_run=false` directly when the user's intent is clear and `validate_page` has already passed, instead of always previewing first.

## [1.0.39] - 2026-06-08

### Internal
- Added `server.json` MCP Registry manifest (namespace `io.github.vuluu2k/webcake-landing-mcp`) and the corresponding `mcpName` field in `package.json` so the official MCP Registry can verify npm package ownership.

## [1.0.38] - 2026-06-08

### Added
- New `add_section` tool appends one or more sections to an existing page without re-sending the full source: the server fetches the current page, appends the new section(s), validates the entire merged tree (errors block; warnings are advisory), and saves — enabling large pages to be built incrementally (`create_page` with a small skeleton, then `add_section` once per section) to avoid connection drops caused by giant single-pass `create_page` payloads.

### Changed
- `get_generation_guide` and server instructions now frame the agent as a professional landing-page designer who must lock a design system (exact palette, type scale, 8px spacing grid, and button/card component specs derived from the customer's primary color) before building any element, so the whole page is consistent and looks studio-made rather than ad hoc.
- `get_generation_guide` now includes a PREMIUM CRAFT section with explicit guidance on whitespace, type hierarchy, palette restraint, 8px spacing rhythm, component consistency, and CTA weight to raise the quality of generated pages.
- `get_generation_guide` expands the page-margin rule into a full shared horizontal axis (left edge at 80 desktop / 20 mobile, content width 800 / 380) applied to every section and the header, and updates the HEADER build hint to anchor the logo and CTA explicitly to this axis.
- `get_generation_guide` and server instructions now require the agent to communicate with customers in plain everyday words rather than design jargon, and to restate proposed designs in non-technical language before generating.
- `get_generation_guide` workflow adds step 0b directing the agent to lock the design system (palette, type scale, spacing, and component specs) immediately after customer confirmation, before assembling the page JSON.
- Server instructions add an incremental build rule for large pages (4+ sections): use `create_page` with a small skeleton then `add_section` once per section, and `add_section` is now listed in the tools list.
- `get_element` for `text-block` now explicitly warns that text color must always contrast with the section band it sits on, and the element seed's default headline color changes from white (`rgba(255,255,255,1)`) to near-black (`rgba(26,32,44,1)`) to prevent invisible text on light bands.

## [1.0.37] - 2026-06-08

### Changed
- `get_generation_guide` now includes a HEADER section build hint directing the agent to place every header child (logo, brand text, CTA button) on a shared vertical centerline by matching `top + height/2` across all children, and to keep the header's left/right margins consistent with the sections below.
- `get_generation_guide` now expands the CONTRAST rule to explicitly cover saturated and mid-tone section bands (yellow, orange, teal, pink): the agent must choose text color by the band's luminance — near-black on light or bright mid-tone bands, near-white on dark bands — and the rule now forbids low-alpha (below ~0.85), muted-grey, or near-white text on any colored band; icons and their captions are required to follow the same rule as the text beside them.

## [1.0.36] - 2026-06-08

### Changed
- The `GET /` web guide page now lists "Claude · Codex · Cursor, etc." instead of only "Claude · Cursor" in the AI assistant flow diagram, reflecting the broader set of supported AI clients.

## [1.0.35] - 2026-06-08

### Changed
- `get_generation_guide` now includes an explicit workflow step (3b) directing the agent to call `search_images` for every image a page needs (hero, product, about, feature, gallery items), placing a returned URL into `specials.src` or a gallery item's `link` using `src.large` for heroes/banners and `src.medium` for cards/thumbnails, with `avg_color` noted as a guide for matching section backgrounds; `https://placehold.co/<width>x<height>` is now documented as a fallback only when `search_images` returns `ok:false`.

## [1.0.34] - 2026-06-08

### Added
- New `search_images` tool queries Pexels stock photos by short English subject and returns ready-to-hotlink URLs at several sizes; use `src.large` for hero/banner images and `src.medium` for card/thumbnail images — works out of the box via a shared hosted proxy, or set `PEXELS_API_KEY` (env) or the `x-pexels-key` request header to use your own Pexels quota (free at pexels.com/api).
- The HTTP server now exposes `GET /api/images/search` as a shared image proxy, allowing `npx` users without a local Pexels API key to retrieve real stock photos through the hosted server.
- Startup now loads a local `.env` file (from the working directory or next to the binary) for environment variables such as `PEXELS_API_KEY`; real environment variables and per-request headers continue to take precedence.

### Changed
- Server instructions now direct the agent to call `search_images` first and place a real Pexels photo URL into `specials.src`, falling back to `https://placehold.co/<width>x<height>` only when `search_images` returns `ok: false`.

## [1.0.33] - 2026-06-08

### Fixed
- `get_element` for `country-select` now marks `specials.field_placeholder` as required (the renderer crashes without it), and the element seed now emits a default value.
- `get_element` for `group-select-item` now marks `specials.field_placeholder` as required (the renderer crashes without it), and the element seed now emits a default value.
- `validate_page` now raises an error when `specials.field_placeholder` is absent on `country-select` or `group-select-item` elements, extending the `select` coverage added in 1.0.32.

## [1.0.32] - 2026-06-08

### Fixed
- `get_element` for `select` now marks `specials.field_placeholder` as required (the published renderer crashes without it), the element seed now emits a default value, and `validate_page` now raises an error when it is absent and a warning when the wrong key (`specials.placeholder`) is used instead.
- `get_element` for `select`, `radio`, and `checkbox-group` now documents that `specials.options` items must use `{id, name}` shape — not HTML-style `{label, value}` — and `validate_page` now raises an error on any option that lacks a string `name`, with a diagnostic hint when `label`/`value` keys are detected.

## [1.0.31] - 2026-06-08

### Fixed
- `get_element` for `spin_wheel` now correctly documents `specials.code` as a newline-delimited string (one line per segment in `couponCode|Prize Name|percent` format), not an array, and `specials.message` as the result-popup template string (not an array of segment labels); the element seed now emits both fields in the correct format so generated pages render properly.
- `get_element` for `gallery` now correctly documents `specials.media` as an array of media objects (`{type, link, linkVideo, typeVideo, imageCompression}`), not plain URL strings; the element seed, `get_generation_guide`, and server instructions all now document the correct object shape so that generated gallery elements display images instead of rendering blank.

## [1.0.30] - 2026-06-08

### Changed
- The server instructions now direct the agent to gather all `get_element` and `get_generation_guide` results before assembling the page source, build the full element tree in one pass, and avoid interleaving reference calls between `create_page` or `update_page` previews.
- The server instructions now enforce a single dry-run: call `create_page` or `update_page` with `dry_run=true` exactly once, show the result to the user, and only send `dry_run=false` after confirmation; if the dry-run exposes validation errors, fix them via `validate_page` and re-run once rather than looping dry-runs.

## [1.0.29] - 2026-06-08

### Fixed
- The `GET /` guide page now takes full control of scroll restoration across reloads: native browser scroll restoration is disabled in the `<head>` script and the exact `window.scrollY` offset is saved to `sessionStorage` on `beforeunload`/`pagehide` and restored at body-end so the position no longer drifts as reveal and hero animations settle.
- The social-card OG image now displays the correct install command (`npx -y webcake-landing-mcp install`) instead of the shorter form that omitted the `-y` flag and the `install` subcommand.

## [1.0.28] - 2026-06-08

### Fixed
- The `GET /` guide page no longer animates the browser's scroll-position restoration on reload; smooth scrolling is now enabled one animation frame after load so that anchor-link navigation remains smooth without causing a jerky scroll on page refresh.

## [1.0.27] - 2026-06-08

### Fixed
- The HTTP server's `GET /` route now serves the full HTML guide page to social and search crawlers (Facebook, Zalo, Twitter/X, LinkedIn, Slack, Telegram, WhatsApp, Discord, Google, Bing, and others) that send `Accept: */*` rather than `text/html`, so link previews and Open Graph tags are correctly seen by these bots.

## [1.0.26] - 2026-06-07

### Added
- The HTTP server now serves a pre-rendered 1200×630 PNG social card at `GET /og.png`; the guide page's `og:image` and `twitter:image` meta tags now point to the PNG so link previews unfurl correctly on Facebook, X, LinkedIn, and Zalo, which do not render SVG `og:image` assets.
- The guide page `<head>` now includes `og:image:type`, `og:image:alt`, and `twitter:image:alt` meta tags for more complete Open Graph and Twitter Card coverage.

## [1.0.25] - 2026-06-07

### Changed
- `currency` has moved from `options.currency` to `settings.currency` in the page source model; `new_page_skeleton` now emits it in the correct location, `get_generation_guide` documents the corrected placement, and `validate_page` enforces the updated schema.
- `new_page_skeleton` now emits `dynamic_pages: []` and `svariations: []` at the top level so that edit round-trips preserve commerce data; `cartConfigs` is now initialized to `{isActive: false}` instead of `{}`.
- `new_page_skeleton` `settings` skeleton now includes `robots`, `canonical`, `bhet` (custom code injected at the end of `<head>`), and `bbet` (custom code injected before `</body>`).
- `get_generation_guide` now documents `settings.robots`, `settings.canonical`, `settings.bhet`, and `settings.bbet`, and describes the corrected full top-level page source shape including `dynamic_pages` and `svariations`.
- `get_element` for `group-select-item` now documents the `field_placeholder` and `options` specials keys, and clarifies that the quantity item uses a static `options` array while attribute items populate their options from the product catalog at runtime.
- `get_element` for `otp-phone` now documents the `message_otp_wrong` specials key for customizing the error message shown when the user submits a wrong OTP.

## [1.0.24] - 2026-06-07

### Changed
- The numbered installation steps on the `GET /` guide page now display a faint vertical connector line between step numbers, giving the list a clear stepper appearance.
- Buttons inside installation steps on the `GET /` guide page now render on their own left-aligned line instead of sitting inline beside the step text.
- The installation note and "configure every IDE at once" command on the `GET /` guide page are now grouped together inside a styled tip box, making the relationship between the note and the command visually clear.

## [1.0.23] - 2026-06-07

### Added
- The `GET /` guide page now includes a dark/light theme toggle button in the header; the preference is saved in `localStorage` and applied before the page renders to prevent a flash of unstyled content.
- Every `<pre>` code block on the `GET /` guide page now has a one-click copy-to-clipboard button.

### Changed
- The `GET /` guide page is now responsive on narrow screens (≤640 px): the pipeline flow diagram stacks vertically, the header wraps correctly, and inline `<code>` elements no longer overflow their containers.
- The "configure every IDE at once" install command on the `GET /` guide page is now rendered as a separate `<pre>` block instead of an inline code snippet, making it easy to copy with the new copy button.

## [1.0.22] - 2026-06-07

### Added
- New `WEBCAKE_BUILDER_BASE` environment variable, `x-webcake-builder-base` HTTP header, and `?builder_base=` query parameter set the page-builder host used for the editor and preview links returned by `create_page` and `update_page`; each named environment preset (`local`, `staging`, `prod`) now carries a default builder base, and when none is given the host is derived automatically from the API base (`api.<domain>` → `builder.<domain>`).
- The `GET /` guide page served by the HTTP server now includes an animated bilingual flow diagram (vi/en) illustrating the idea-to-page pipeline: You → AI assistant → MCP → WebCake.

### Fixed
- `create_page` and `update_page` now return editor and preview links correctly rooted on the page-builder host instead of the SPA base (`WEBCAKE_APP_BASE`), so the links open in the page editor rather than the SPA.

## [1.0.21] - 2026-06-07

### Added
- The HTTP server's `GET /` guide page is now bilingual (vi/en): append `?lang=en` to the URL to switch to English (default is Vietnamese), a language toggle is rendered in the page header, and `<link rel="alternate" hreflang>` tags are emitted so search engines index both language variants.
- The HTTP server now serves a social-card image at `GET /og.svg`, referenced by `og:image` and `twitter:image` meta tags on the guide page, so links shared on social networks and chat platforms unfurl with a branded preview image.
- The `GET /` guide page now includes a complete SEO `<head>` (Open Graph, Twitter Card, and JSON-LD structured data for SoftwareApplication, WebSite, and FAQPage schemas) so the server URL is indexable and link previews render correctly when shared.

## [1.0.20] - 2026-06-07

### Changed
- `get_generation_guide` now includes a Layout Archetypes block that maps seven page types (sales/COD, lead-gen/service, event/invitation, app/SaaS promo, portfolio, local business, course/webinar) to concrete ordered section flows, so the agent picks the right structure for the page goal instead of defaulting to the sales template every time.
- `get_generation_guide` now includes a Visual Variety block that prescribes four named hero treatments (text-beside-image, full-bleed overlay, bold centered type, product/mockup centered), a palette-derivation rule (one accent + neutrals + alternating band backgrounds), and tone-to-typography guidance, so pages of the same type still look different from one another.
- `get_generation_guide` now includes a Section Build Hints block with per-band composition rules for hero, features/benefits, product/offer, social proof, form/CTA, and footer sections.
- The intake process described in `get_generation_guide` and the server instructions is now framed as a design-consultant interaction: the agent must propose a section flow (matched to the detected archetype) and a hero treatment alongside each batch of questions, offer two to three concrete directions when the user is vague, and suggest relevant sections (social proof, FAQ, countdown) before confirming the outline, rather than asking open-ended questions and waiting.

## [1.0.19] - 2026-06-07

### Changed
- `get_generation_guide` now includes a Section Playbook block that lists a common section menu for lead-gen and COD sales pages (header, hero, features/benefits, product/offer, social proof, lead form, footer), explains when to include or drop each band, and gives per-section composition guidance (hero treatments, feature-row centering, form field naming, footer content rules) while emphasising that coordinates must still be derived from the centering math and adapted to each product and brand.

## [1.0.18] - 2026-06-07

### Changed
- `new_element` for `list-product` now seeds a default `styles.colorBtn` (`rgba(246,4,87,1)`) so generated product-list button labels have a visible accent color without manual style edits.
- `new_element` for `survey` now seeds default border styles (`borderColor`, `borderStyle`, `borderWidth`, `margin`, `padding`) and pre-fills `specials.selectedBackground` and `specials.selectedBorder` so option cards render with visible spacing and selection state out of the box.

## [1.0.17] - 2026-06-07

### Fixed
- `get_element` and `get_generation_guide` no longer suggest `https://picsum.photos` as an alternative image placeholder; agents are now directed to use only `https://placehold.co/<width>x<height>` for `image-block` `specials.src`, consistent with the `keySpecials` description already in the catalog.

## [1.0.16] - 2026-06-06

### Changed
- The server icon (served at `/favicon.svg` and embedded in `serverInfo.icons`) has been refined to the official Webcake brand mark: a green-gradient (#3FBB57 → #108B67) rounded tile with the correct white "W" lettermark path and a peach (#FFD591) accent dot.
- The browser-facing `GET /` page served by the HTTP server is now a rich, self-contained guide that explains what the MCP does, lists two connection methods (npx local install and remote URL), and shows a live endpoint URL; the displayed URL adapts to the actual public hostname via `x-forwarded-host` and `x-forwarded-proto` headers so it is correct behind a reverse proxy (Coolify, Traefik, Cloudflare).

## [1.0.15] - 2026-06-06

### Changed
- The server icon (served at `/favicon.svg` and embedded in `serverInfo.icons`) has been updated from a lightning-bolt placeholder to the official Webcake "W" lettermark (green rounded tile with white "W"), matching the logo used in the Webcake SPA.

## [1.0.14] - 2026-06-06

### Added
- The HTTP server now serves the Webcake green bolt SVG at `/favicon.svg`, `/favicon.ico`, and `/icon.svg` so MCP clients that fetch a favicon from the server origin display a branded icon instead of a generic globe.
- The MCP `initialize` handshake now includes a `serverInfo.icons` entry carrying a self-contained data URI of the Webcake icon, so clients that render server icons (e.g. the claude.ai custom-connector UI) show the branded icon without requiring a public URL.
- `GET /` on the HTTP server now returns a minimal HTML page with a favicon link when the request includes `Accept: text/html`; programmatic health-check clients continue to receive the JSON `{ ok: true }` response.

## [1.0.13] - 2026-06-06

### Changed
- The `login` subcommand now re-focuses the terminal automatically on macOS once the browser delivers the OAuth token, so the user does not need to manually switch back after connecting.
- The browser success page shown after `login` completes has been redesigned with a modern animated card layout, an SVG check-mark badge, and full dark-mode support.

## [1.0.12] - 2026-06-06

### Added
- New `help` subcommand (`webcake-landing-mcp help`) prints a top-level usage summary covering all subcommands (`install`, `uninstall`, `login`, `serve`), the `--env` global option, and a link to the GitHub repository.

### Changed
- `--help` and `-h` flags now print the new top-level help instead of delegating to the installer's own `--help` output; install-specific flags are still accessible via `webcake-landing-mcp install --help`.

## [1.0.11] - 2026-06-06

### Removed
- The `WEBCAKE_HOST` environment variable, `--host` installer flag, `x-webcake-host` request header, and `?host=` HTTP query parameter have been removed; Phoenix host-routing via a custom `Host` header is no longer supported.
- The `WEBCAKE_CONNECT_URL` environment variable is no longer accepted by the `login` subcommand; the connect URL is now always derived from the active environment preset as `<appBase>/mcp-connect`, with only an explicit `--connect-url` CLI option still accepted as an override.

## [1.0.10] - 2026-06-06

### Added
- New `WEBCAKE_ENV=local|staging|prod` environment variable selects a named deployment preset that automatically fills in both `WEBCAKE_API_BASE` and `WEBCAKE_APP_BASE`, so persistence tools (`create_page`, `update_page`, `list_pages`, etc.) connect to the right backend without setting the two URL variables separately.
- New global `--env <name>` CLI flag (also `--env=<name>`) applies a named environment before any config is read; an unrecognized value passed via the flag exits immediately with a list of valid names, while an unrecognized `WEBCAKE_ENV` value is silently ignored so explicit base-URL overrides still resolve.
- The HTTP server now accepts `x-webcake-env` as a per-request header and `?env=<name>` as a URL query parameter, letting individual callers select a named environment without changing the server's own environment.

### Changed
- The interactive `install` wizard now presents an environment selector (local / staging / prod) in place of the raw `WEBCAKE_API_BASE` URL prompt, and offers browser-based login (via `login`) as the default first authentication step; `WEBCAKE_ENV` is written into the IDE config env block instead of `WEBCAKE_API_BASE`.
- The `login` subcommand now derives both its connect URL and API base from the active environment preset and saves `appBase` (SPA URL) to `auth.json` alongside `base` (API URL), so no separate `WEBCAKE_APP_BASE` is needed after a browser login.

## [1.0.9] - 2026-06-06

### Changed
- The HTTP server now accepts Webcake credentials (`jwt`, `api_base`, `org_id`, `host`, `app_base`) as URL query parameters (e.g. `.../mcp?jwt=<token>`) in addition to the existing `x-webcake-*` / `Authorization: Bearer` headers, enabling clients such as the claude.ai custom connector dialog that cannot set custom headers to authenticate without environment variables.

## [1.0.8] - 2026-06-06

### Added
- New `webcake-landing-mcp login` subcommand authenticates via the browser automatically: it opens a loopback callback server, launches the Webcake connect page, and saves the received JWT to `~/.webcake-landing-mcp/auth.json`, eliminating manual token copy-paste.
- New `webcake-landing-mcp serve [--port N]` subcommand (also accepts the `PORT` env var) starts a Streamable-HTTP server at `/mcp`, enabling the server to run as a Claude custom connector accessible via a public URL with multi-user support.
- A `/health` endpoint (`GET /` or `GET /health`) is available on the HTTP server for hosting-platform health checks.

### Changed
- Credential resolution in `readConfig` now follows a three-tier priority: per-request HTTP header overrides first, then environment variables, then the saved `~/.webcake-landing-mcp/auth.json` written by `login` — so a one-time browser connect replaces pasting `WEBCAKE_JWT` into the environment.
- All five persistence tools (`list_organizations`, `create_page`, `list_pages`, `get_page`, `update_page`) now read the caller's Webcake JWT from the `x-webcake-jwt` or `Authorization: Bearer` request headers in remote/HTTP mode, so a hosted server is multi-user without baking a shared token into the environment.
- Missing-credential error messages and dry-run hints from persistence tools now mention the `x-webcake-jwt` header as an alternative to the `WEBCAKE_JWT` env var.

## [1.0.7] - 2026-06-06

### Changed
- `get_generation_guide` and server instructions now document the sticky/fixed header overlay behavior: a section with `config.sticky` overlays the page and does not push content below it down, so agents are instructed to offset the first section's topmost elements by the header height (~60–72 px) on both breakpoints and to avoid duplicating the shop name in both the header and the hero.
- Intake instructions in `get_generation_guide` and server instructions are strengthened to require gathering answers before generating even for "quick" or "test" pages; agents must restate a short outline (sections + CTA + colors) and wait for explicit user confirmation before calling `new_page_skeleton` or `create_page`.
- The rule against inventing data is expanded into a dedicated instruction covering phone/hotline/Zalo, price (and original price), address, shop/brand name, links/URLs, email, opening hours, and social-proof numbers; agents are directed to ask for any missing value and may use a clearly-labelled placeholder only when the user explicitly declines to provide it.
- Intake question list in `get_generation_guide` adds a required "Product + price" question for sales and ads pages, and rephrases the sections question to invite proposing a sensible default layout for the user to confirm.

## [1.0.6] - 2026-06-06

### Internal

- The monolithic `src/index.ts`, `src/library.ts`, and `src/factory.ts` are replaced by a layered module structure: `src/core/` (domain-agnostic primitives — `element.ts`, `descriptor.ts`, `domain.ts`), `src/domains/landing/` (all landing-specific logic), `src/tools/` (the 12 MCP tools split into `reference.ts`, `generation.ts`, and `persistence.ts`), `src/mcp/response.ts` (the `text()` helper), and `src/persistence/` (`config.ts`, `types.ts`, `webcake-client.ts`).
- The element catalog is split from a single `library.ts` into five per-category descriptor files (`layout.ts`, `content.ts`, `form.ts`, `commerce.ts`, `marketing.ts`) under `src/domains/landing/elements/`, with `index.ts` deriving `LIBRARY`, `CONTAINER_TYPES`, `FIELD_TYPES`, `ELEMENT_TYPES`, and `createElement` from them.
- `src/server.ts` extracts `McpServer` construction from the entry point, leaving `src/index.ts` as a thin subcommand dispatcher.
- `page-schema.json` moves from `src/` to `src/domains/landing/` alongside `validate.ts`.
- `src/webcake.ts` is renamed to `src/persistence/webcake-client.ts` with Webcake HTTP config and API types extracted into `config.ts` and `types.ts`.
- No tool names, parameters, output shapes, or runtime behavior changed.

## [1.0.5] - 2026-06-06

### Internal

- `CONTAINER_TYPES` is now derived from the `container` flag on each `LIBRARY` entry in `library.ts` rather than a separate hardcoded list in `factory.ts`, eliminating a silent-drift risk when new element types are added; `factory.ts` re-exports both `CONTAINER_TYPES` and `FIELD_TYPES` for backward compatibility.
- `FIELD_TYPES` moved to `library.ts`, co-located with `LIBRARY` as the single source of truth for element structural flags.
- Smoke gate now asserts the `page-schema.json` `elementType` enum exactly matches `LIBRARY` keys, so adding a type to one file without the other fails `npm run smoke` immediately rather than silently diverging.

## [1.0.4] - 2026-06-06

### Added
- `get_generation_guide` now returns three dedicated per-trigger action dictionaries alongside the existing `click_actions` and `hover_actions`: `success_actions` (12 actions available on a form's `success` events after a successful submit, including `phone_call`, `download_file`, and `change_tab`), `error_actions` (3 actions available on a form's `error` events when validation fails), and `delay_actions` (`show_element` and `hide_element`, fired when an element scrolls into view).

### Changed
- Click and hover action entries in `get_generation_guide` now include an `Extra:` field listing each action's renderer-specific event-object keys (e.g. `open_link→targetURL/delayTime`, `scroll_to→scrollMore`, `change_tab→moveTo/tabIndex`, `show_hide_element→onlyMode/animation/animationOut`, `open_app→appTarget`+provider fields, `set_field_value→set_value`, `custom_js→custom_js`).
- `GENERATION_GUIDE` events-item rule expanded: now names all five trigger types (`click`, `hover`, `success`, `error`, `delay`) with their applicable scopes and cross-references the per-trigger action maps returned by `get_generation_guide`.

### Fixed
- `validate_page` now warns when the same `field_name` appears in more than one input within a single form, preventing silent data collision on submit.
- `validate_page` now warns when a `specials.options[].events_option` entry of type `showhide` or `collapse` carries a `promoId` that does not match any element id.
- `validate_page` now warns when `specials.connectedSurvey` or `specials.connectedForm` references an element id that does not exist in the page.
- `validate_page` now warns when a `set_field_value` event uses a `w-`-prefixed target that does not match any element id.
- `validate_page` now warns on dangling `collapse` action targets; `collapse` was missing from the element-id target check.

## [1.0.3] - 2026-06-06

### Added
- Two new event triggers: `error` (fires when form validation fails) and `delay` (timed trigger), expanding the vocabulary returned by `get_generation_guide` and valid in element events arrays.
- Four new click actions: `open_sms`, `send_email`, `download_file`, and `close_webview`, now included in the action vocabulary returned by `get_generation_guide`.
- `svariations` property accepted at the top level of the page schema as an open passthrough; agents should preserve it verbatim across `get_page` → edit → `update_page` on cart or commerce pages.

### Changed
- Element library (`get_element`, `list_elements`) comprehensively expanded for 29 elements that previously had sparse or empty specials hints: `form`, `input`, `select`, `checkbox-group`, `radio`, `group-select`, `group-select-item`, `survey`, `video`, `gallery`, `countdown`, `timegroup`, `auto-number`, `random-number`, `notify`, `spin-wheel`, `list-product`, `cart-quantity`, `table`, `verify-code`, `address`, `country-select`, `input-datetime`, `input-file`, `text-block`, `button`, `image-block`, `html-box`, and `editor-blog`.
- `alertMessage` corrected from a page element to an internal utility function; `get_element` now warns that nodes of this type must not be placed on a page or popup.
- `product-select` corrected to a legacy stub with no active renderer; `get_element` now warns against placing it and recommends `list-product` or `form` instead.
- `back_home` click action removed; `back_to`, `play_audio`, `stop_audio`, `share`, `copy`, and `open_app` action descriptions corrected to match actual renderer behavior.
- `change_image` hover action removed as it is not implemented in the current renderer.
- `text-block` and `button` hints expanded with the full template variable set (`{{today}}`, `{{cart_total_price}}`, `{{formId__fieldName}}`, etc.), formula mode, URL-param injection, and date formatting specials.
- `form` hints expanded with submit routing (success popup, URL redirect, app-redirect modes), pixel tracking (Facebook, TikTok, Google Ads), multi-form binding, and the `events[]` success/error action vocabulary.
- `group` element hints expanded with cart product variation selector specials (`sprod`, `ctype`, `sprod_attr`, `sprod_val`, `squantity`, `svariant`).
- `grid` and `carousel` hints expanded with dataset binding (`datasetId`), pagination, and autoplay config keys.
- Section hints expanded with conditional page-load visibility specials (`pageLoadEvent`, `pageLoadEventDelay`, `afterPageLoadEvent`, and related fields).
- `GENERATION_GUIDE` now documents cross-cutting per-breakpoint config keys (sticky positioning, animation, hide, lock) and references the full specials reference at `docs/element-specials-reference.md`.

### Fixed
- `validate_page` no longer emits false-positive dangling-reference warnings for `play_audio` and `stop_audio` events; their `target` is an audio file URL, not an element id, and they are now excluded from the id-existence check.
- `gallery` is now correctly classified as a leaf element; `new_element` no longer generates an empty `children` array on gallery nodes (gallery content comes entirely from `specials.media`).
- `new_element` for `cart-quantity` now seeds `specials.field_name` even though the type is not in `FIELD_TYPES`; the renderer requires this field.
- `new_element` for `countdown` now seeds the full specials object including `repeat`, `customize`, `customMessage`, `dailyStart`, and `dailyEnd`.
- `new_element` for `html-code` and `html-box` now seeds `specials.html` to an empty string.
- `create_page` and `update_page` error responses now include the backend's `message` or `reason` field when the server returns one, rather than a bare HTTP status code.

## [1.0.2] - 2026-06-05

### Added
- Bundled `install` / `uninstall` subcommand: running `npx -y webcake-landing-mcp install` interactively (or non-interactively via `--ide`, `--jwt`, `--api-base`, and related flags) writes the `webcake-landing` MCP server entry into Claude Desktop, Claude Code, Cursor, Windsurf, Augment (VS Code), and Codex config files without requiring a local clone.
- `uninstall` subcommand removes the `webcake-landing` entry from all supported IDE config files in a single step.
- The install command auto-detects whether it was run via `npx` or from a local clone and writes the appropriate launch form (`npx -y webcake-landing-mcp` vs `node <path>/dist/index.js`); override with `--npx` or `--local`.

## [1.0.1] - 2026-06-05

### Added
- The server now sends workflow instructions on MCP `initialize`, giving AI clients always-on rules for intake, validate-before-save, dry-run confirmation, surgical editing, and organization scoping.
- `new_element` now pre-fills `specials.src` (image-block), `specials.img` (video), and `specials.media` (gallery) with sized `placehold.co` placeholder URLs so generated pages render visible content immediately rather than blank image slots.
- `validate_page` now emits layout-bounds warnings when an element's `left + width` or `top + height` overflows the canvas, and suggests the corrected centering value inline.

### Changed
- Generation guide and element library hints now include explicit centering math (`left = round((canvas - width) / 2)`) and a CONTRAST rule to reduce off-center and invisible-text layout defects in generated pages.
- `image-block`, `video`, and `gallery` element hints updated to require a placeholder URL when no real image is available and warn against leaving `specials.src` or `specials.media` empty.
- `countdown` usage hint corrected to describe the actual fixed four-slot flex layout: hiding a segment via `specials.showDay` or `specials.showSecond` leaves an empty gap rather than re-flowing the row, so both should remain `true` to fill the row evenly.

## [1.0.0] - 2026-06-05

### Added

- Initial release of the `webcake-landing-mcp` MCP server.
- Reference tools: `get_generation_guide`, `list_elements`, `get_element`, and `get_page_schema` expose the element catalog, per-element `specials` hints, and the full page JSON Schema (Draft 2020-12).
- Generation tools: `new_element` and `new_page_skeleton` return structurally-valid default nodes, and `validate_page` performs structural + semantic validation.
- Persistence tools: `list_organizations`, `create_page`, `list_pages`, `get_page`, and `update_page` create or edit pages on a Webcake backend, defaulting to `dry_run=true`.
