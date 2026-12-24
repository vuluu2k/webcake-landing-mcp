# Tools — the full reference & workflow

**English** · [Tiếng Việt](./tools.vi.md) · back to the [README](../README.md)

The tools split into five groups: **reference** (learn the model — no config needed),
**generation** (build valid nodes), **media** (stock photos), **ingest** (recreate an existing
page), and **persistence** (save to the backend — needs env vars, see
[docs/configuration.md](./configuration.md)).

End-to-end walkthroughs (build from a brief, surgical edit, inspect a type) live in
[docs/usage-examples.md](./usage-examples.md).

---

## The workflow, step by step

### Step 1: Read the guide first — `get_generation_guide`

Always call this **first**. It returns the output shape, coordinate system (desktop canvas 960 or 1200px — a `settings.width_section` choice; pick 1200 for wide/multi-column or when cloning a >960 reference;
mobile 420 or 360px), event vocabulary, and the end-to-end workflow.

```
get_generation_guide({})
→ "## Output shape… ## Canvas… ## Events… ## Workflow…"
```

### Step 2: Browse the element catalog — `list_elements` / `get_element`

```
# All element types by category (summary + when-to-use + is it a container?)
list_elements({})
→ { categories: { layout: [...], content: [...], form: [...], ... } }

# Deep-dive one type — hints, key specials, default skeleton, filled example
get_element({ type: "button" })
```

### Step 3: Get valid building blocks — `new_element` / `new_page_skeleton`

```
# A structurally-valid default node for a type (fresh id)
new_element({ type: "section" })

# An empty but complete top-level source
new_page_skeleton({})
→ { page: [], popup: [], settings: {…}, options: { currency, mobileOnly, versionID }, cartConfigs: {} }
```

### Step 4: Inspect / validate — `get_page_schema` / `validate_page`

```
# Full JSON Schema (Draft 2020-12) of a page source
get_page_schema({})

# Structural + semantic validation — fix every error before persisting
validate_page({ source })
→ { ok: false, errors: [...], warnings: [...] }
```

`validate_page` **errors are blocking**; warnings (text spilling onto the element below, off-canvas bounds, empty bands, dangling event target, missing `field_name`) don't block the save but are **visible defects the agent must fix too** — every response carrying warnings includes a `warnings_notice` directive telling the model to fix and re-validate until the list is empty (only a demonstrably false positive may remain).

**Inline base64 images never reach the stored source.** A `data:image/…;base64,…` URI anywhere in the source (`specials.src`, a `url(...)` background, gallery `item.link`, video poster, `settings.favicon`/`extra_css`/`bhet`/`bbet`) is picked up by the same save-time auto-host pass as a remote URL: the payload is decoded (no fetch) and uploaded to the Webcake CDN, then rewritten in-tree, so it shows up in the response's `rehost` counts. `validate_page` therefore only **warns** about base64 — blocking would stop the very save that fixes it. The warning's real point is *don't author* base64: the whole image crosses the MCP connection inside the model's payload, and megabytes there can drop it. Non-base64 data: URIs (`data:image/svg+xml;utf8,<svg…>`) are tiny and left untouched. If the upload fails (no credentials/network) the original URI stays, exactly like a failed remote re-host.

### Step 4b: Exact layout coordinates — `layout`

```
# Centering / row / grid / stack math for BOTH breakpoints — no hand-computed left/top.
layout({ mode: "row", count: 3, itemWidth: 250, itemHeight: 200, gap: 24, top: 80 })
→ { desktop: [ {top,left,width,height}, … ], mobile: [ … ], summary, notes }
```

`layout` returns the exact `top/left/width/height` for each item on desktop AND mobile, in the order you passed them — drop each box straight into an element's `responsive.<bp>.styles`. Modes: **center** (one box), **row** (horizontal row → auto-stacks into one mobile column), **grid** (`cols`×rows → stacks on mobile), **stack** (vertical list). It honours the page-margin axis (content column 80..880 desktop / 20..400 mobile) and flags off-canvas / over-wide inputs in `notes`. Pure math, no env. `create_page` still auto-fixes any residual off-canvas/overlap, but `layout` gets the intended geometry right up front.

### Step 5: Persist — `list_organizations` / `create_page` / `update_page`

```
# List the account's organizations.
# 1 org → create_page auto-selects it. 2+ orgs → show list, ask the user, pass organization_id.
# Pass organization_id:"personal" only when the user explicitly wants no org.
list_organizations({})
→ [{ id: "org_1", name: "Acme", is_default: true }, ...]

# Create a NEW page (source-only). Defaults to dry_run=true.
create_page({ source, organization_id: "org_1" })       # explicit org — preview
create_page({ source, dry_run: false })                  # omit org → auto-resolves via list_organizations

# Edit an EXISTING page
list_pages({})                                           # find the page
get_page({ page_id })                                    # fetch decoded source
update_page({ page_id, source, dry_run: false })         # overwrite (dry_run=true by default)

# Build a LARGE page incrementally (avoids the giant single create_page payload
# that can drop the connection): small skeleton first, then one section at a time.
create_page({ source: smallSkeleton, dry_run: false })   # → page_id
add_section({ page_id, sections: heroSection })          # dry_run=true → validates + returns draft_id
add_section({ page_id, draft_id, dry_run: false })       # re-run with draft_id — no re-send of sections
add_section({ page_id, sections: [formSection, footerSection], dry_run: false })  # or skip dry-run entirely

# Go LIVE — publish_page builds rendered app/app_css via the build host (prod default
# https://build.webcake.io), then publishes via the editor's publish_html route (the only
# one that creates the PagePublishedV2 record public serving reads). A custom_domain gives
# the page its permanent URL; WITHOUT one the only link is /preview/<page_id>, which expires
# ~10 minutes after the publish. Without a build host it falls back to a source-only save
# (nothing goes live). OMIT custom_domain to reuse the page's currently-attached domain
# (like the editor's publish modal); pass custom_domain:"" to force a domain-less publish.
# custom_domain must be a domain the account already added, as stored: www.shop.vn and shop.vn
# are different records — a www/non-www mismatch is corrected to the stored form (domain_note),
# a domain the account doesn't have is refused (reason: domain_not_in_account).
publish_page({ page_id, dry_run: false })  # reuses the page's attached domain
publish_page({ page_id, custom_domain: "shop.example.com", custom_path: "sale", dry_run: false })
```

`create_page` calls **`POST {WEBCAKE_API_BASE}/api/v1/ai/create_page_from_source`** on the backend.
Both `create_page` and `update_page` **default to `dry_run=true`** (validate and return the request they
*would* send, JWT masked); set `dry_run=false` to actually write. The result returns `page_id` + editor/preview URLs.

### Editing a page someone may also be editing

`update_page` REPLACES the whole stored source, so a tree read minutes (or, via a cached
`draft_id`, hours) ago will revert anything the user changed in the Webcake editor meanwhile.
The backend has no version column, so the MCP does the concurrency check itself:

- `get_page` returns **`source_version`** — a fingerprint of the stored tree — and records it as
  the baseline for that page.
- `update_page` re-reads the page before writing. If the live tree no longer matches the baseline
  (or you pass a stale `base_version`), the save is **rejected** with
  `reason:"page_changed_externally"` and the list of element ids the overwrite would have deleted.
  With no baseline at all it still refuses any save that would drop live element ids
  (`reason:"unverified_overwrite"`).
- Recover by re-reading (`get_page`) and redoing the edit, or — better — by editing with
  **`patch_page({ page_id, patches })`**, which merges into the tree it just read and therefore can
  never revert anyone. `add_section` is likewise safe: the backend appends to the current source.
- `force: true` on `update_page` / `patch_page` saves anyway, discarding the newer changes. Only
  pass it once the user has said to.

The re-read is cheap: **`GET /api/v1/ai/page_version`** returns just `page_source.updated_at`, and the
server only re-downloads the tree when that token moved. It is never used to SKIP the check — a cached
freshness check is not a check — only to skip the download when the backend itself says nothing changed.
Backends without that route keep working (one full read per live fetch, as before).

---

## Available Tools

### Reference (no config needed)
| Tool | Description |
|------|-------------|
| `get_generation_guide` | **Read FIRST.** Output shape, coordinate system, event vocabulary, workflow. |
| `list_elements` | All element types by category (summary + when-to-use + container?). |
| `get_element` | One type (or many at once): hints, key `specials`, a SPARSE skeleton (the exact shape to emit — the server hydrates omitted boilerplate), filled example, `keys` (one line per specials/config/styles key the published renderer reads — meaning, type, enum, default; `no_effect` lists keys stored but never rendered) and `relations` (required parent, parents/children on real pages). Built from real pages + the renderer + the editor panels (`scripts/mine-pages.mjs`, `mine-renderer.mjs`, `mine-editor.mjs`). |
| `get_page_schema` | Full JSON Schema (Draft 2020-12) of a page source. |

### Generation
| Tool | Description |
|------|-------------|
| `new_element` | What the Webcake editor drops for a type (fresh id) in the SPARSE authoring shape: its colours, font, border, size and default children (a form with name + phone fields and a button, a carousel with slides). Copy it and change the values — omitted boilerplate is hydrated server-side, but the hydration defaults carry no paint. |
| `new_page_skeleton` | An empty but complete top-level source `{ page, popup, settings, options, cartConfigs }`. |
| `validate_page` | Structural + semantic validation (ids, event targets, containers, `field_name`), plus per-key checks against the element schema as `[CODE] path #id (type) key: problem → fix`: `UNKNOWN_KEY` (no element has that key — with did-you-mean), `NO_EFFECT` (this type's renderer never reads it), `BAD_VALUE` (error for an enforced enum, warning for a wrong value type), `BAD_PARENT` (e.g. slide outside a carousel). The same finding on many elements is one line. |

### Media (works out of the box; optional Pexels key)
| Tool | Description |
|------|-------------|
| `search_images` | Find REAL stock photos (Pexels) for a page — returns hotlinkable URLs at several sizes to drop into an image element's `specials.src`. **Pick by size, not just topic:** each photo carries a `sizes` map (delivered W×H px per variant) and the response includes a `size_guide` — match the variant width to the slot's rendered width (hero → `src.large` ~940px / `src.large2x` ~1880px; card → `src.medium` ~350px; avatar → `src.tiny`), since a too-small variant stretched across a big slot pixelates and `src.original` in a small card bloats the page. Works with **no setup** (a shared hosted proxy supplies images); set `PEXELS_API_KEY` env or the `x-pexels-key` header to use your own [free Pexels key](https://www.pexels.com/api/) / quota. |
| `get_icon_svg` | Resolve icon-font NAMES — Material Symbols `ms:<name>`, Font Awesome `fa:<name>` (the `block.icon` values ingest surfaces), a real Iconify id, or a bare name — into real inline `<svg>` via the public [Iconify API](https://iconify.design), so a clone reproduces a reference's icons (esp. Google Stitch, which uses an icon-font **class**) exactly and self-contained. Material Symbols resolve to the OUTLINED variant with a filled fallback. Render each svg as Webcake's native icon — a **rectangle**: put the svg in BOTH `responsive.desktop.config.svgMask` and `responsive.mobile.config.svgMask`, set `styles.background` to the icon color, and keep the box SQUARE (the svg is only a mask, so it's blank without a background and stretched if non-square; `validate_page` warns on each). No credentials. |
| `upload_images` | Convert external image URLs (from `ingest_html`/`ingest_url` results), `data:` URIs, or **local file paths from the user's machine** (`/abs/path.jpg`, `~/Pictures/logo.png`, `file:///…`, `C:\…`) into Webcake-hosted URLs (`statics.pancake.vn`) for use in `specials.src`. Pass local paths directly — never proxy the user's files through a third-party host. Uses multipart upload (200 MB backend limit). Batch mode: up to 20 entries per call, processed in parallel. **Files into the user's media collection ("bộ sưu tập"):** with Webcake credentials AND a resolved organization it uploads via `POST <builderBase>/api/persona/upload` (the same route the editor's media picker uses), which stores the file AND creates the Asset record, so the image is re-pickable in the editor. An organization is **REQUIRED** for a collection upload and must be the SAME org the page is created in — settle it UP FRONT (during intake, before any image or build work). Resolution: explicit `organization_id` / `WEBCAKE_ORG_ID` / `x-webcake-org-id` win; exactly ONE org on the account auto-selects; **2+ orgs and none chosen → the call returns `ok:false` with `reason:"organization_required"` plus the org list, and you must re-call with `organization_id`** (the same contract `create_page` enforces — it no longer quietly files into a personal collection). Filing into the org's collection takes TWO things: the `x-org-id` header AND `in_folder` = the org's ROOT collection folder, which the server resolves via `GET <builderBase>/api/organization/folders/all?type=organization-image` (the folder with `type === -1`) — the header alone would strand the asset in the personal folder, visible in neither library. Only a MISSING JWT falls back to the public `POST <apiBase>/external/upload_file` — bytes + CDN URL only, no Asset record, `collection:false`, no credentials required (the zero-config `npx` path, unchanged). Optional args: `in_folder` (a specific sub-folder; overrides the resolved org root; ignored on the public fallback) and `organization_id` (whose collection to file into). Response: each `images[<original>]` entry carries `collection: true|false` (+ `asset_id` when filed into the collection); the top level adds `collection_uploads` (count), `collection_org_id`, and `collection_note`. **Uploads by default (`dry_run` defaults to `false`)** — unlike the page-persistence tools, this touches no page data (at most it adds an image to the media collection), so the default is the real upload: wait for the `images` map and put each `images[<original>].url` into every element that used `<original>` (never placeholder a slot whose upload succeeded). Pass `dry_run:true` only for an explicit no-op preview (for local paths, it reports whether the file exists and its size). Local paths are only permitted in stdio (local) mode; on the remote HTTP transport they are rejected per-entry. Reference images are the user's assets — use this for BOTH intents (adapt AND clone) whenever the page is built from a reference HTML/URL, whenever the user supplies image URLs, or whenever the user provides local image files; `search_images` only fills slots with no source image. |
| `render_preview` | Screenshot a PUBLIC URL to a PNG and return it as an **image** so the model can SEE the rendered result and compare it visually to the reference — the fidelity check of the clone loop (build → see → `patch_page` → re-check). Pass `page_id` to shoot a created page's `/preview/<id>` or `url` for any public page (e.g. the reference being cloned); `full_page` defaults to true. **Agent-first:** if you already have your own screenshot/browser ability, screenshot the URL yourself (fresh + unlimited) and use this only as the fallback. Zero-config engine via Microlink's free tier (rate-limited **~50/day per IP** — heavy looping can hit HTTP 429, in which case it returns `ok:false` and you should SKIP the visual check that round, not fail); a host can set `RENDER_SCREENSHOT_BASE` to a keyed proxy, or `MICROLINK_API_KEY` / `x-microlink-key` for more quota. A no-domain `/preview/<id>` only renders for ~10 min after the last publish — call promptly and re-publish if stale. No Webcake credentials required. |

### Ingest (no config needed)
| Tool | Description |
|------|-------------|
| `ingest_html` | Parse raw HTML into a reference layout AST (sections classified by role, headings, CTAs, form fields, top colors/fonts, a token-named `palette` + `design_tokens`, background_images from stylesheets, and a per-section `size_hint` — the desktop section height in px, from the source CSS when explicit (`basis:'css'`, raw value in `css`, e.g. `100vh`) else a content-volume estimate (`basis:'estimate'`); set the rebuilt section's desktop height from it). For **Tailwind-CDN pages (Google Stitch output)** the whole design system lives in a `tailwind.config` block, not in CSS: it's lifted into `palette` (every color token by name, e.g. `primary`→`#a43b38`), usage-ranked `colors`, and `design_tokens` = `{ spacing, radius, font_size, font_family }` (the resolved spacing grid + corner radii + type scale, e.g. `display-lg`→`48px`, `xl`→`80px`) — rebuild sizing/spacing/color FROM these tokens. Tailwind **gradient** utilities (`bg-gradient-to-* from-* to-*`) are reconstructed into the `gradients` array as `linear-gradient(...)` with resolved stops (Stitch CTA/hero backgrounds), and each section carries `hover_effects` (`scale`/`image-zoom`/`lift`/`underline`/`*-color-change`) lifted from `hover:`/`group-hover:` classes — reproduce them via Webcake hover events so the clone isn't static. (A `<main>` wrapper is flattened so its inner sections aren't collapsed; icon webfonts like Material Symbols are dropped from `fonts`; Tailwind-styled `<a>` pill buttons are detected as CTAs even without a btn/cta class; icon-font glyphs (Material Symbols / Font Awesome) are captured as `block.icon` `"ms:<name>"`/`"fa:<name>"` — reproduce by loading the font via `settings.bhet` and rendering each as a text-block/html-box span; a top `<nav>` bar (no `<header>` tag) classifies as `header`, 2-column card grids as `features`, and card-less call-to-action bands as `cta`, so Stitch pages map cleanly with almost no `unknown` sections.) `detail:'compact'` (default) returns ~2-5 KB; `detail:'full'` returns a richer AST with per-section blocks (cards/tiles/steps with title/body/image/cta), li lists, gradients, images as `{ src, alt }` objects, and `widgets` = `{ hint, html, css? }` — the cleaned source HTML + matching CSS rules of composite visuals (phone/device mockup, chat thread, dashboard, browser frame), to rebuild verbatim as ONE `html-box` (inline the css into the html) — use for clone-faithful rebuilds. Image URLs in the result (`images`, `background_images`, `og_image`) are the user's assets — re-host them via `upload_images` and reuse them for BOTH intents (adapt rewrites text, not imagery). **Absolute-canvas builder exports** (LadiPage-family pages / Webcake-published HTML — bare positioned divs whose layout lives in per-id CSS rules) are auto-detected and converted **DETERMINISTICALLY** into a ready-to-save Webcake `source` (folded into the response as `source` + `clone_notes` + `clone_notice`): a faithful **1:1 clone** on the matching 420/960 canvas (exact boxes/styles/images/behaviors). **Save it straight to `create_page`** (dry_run:true first to validate + preview, then dry_run:false) instead of hand-rebuilding; external images in `source` **auto-host on save** (no `upload_images` pre-call), and `clone_notes` lists the few lossy approximations (fixed/floating elements approximated in-flow, svg-less shapes → rectangles, social-proof `notify` toasts skipped, carousel → gallery) to `patch_page` afterward. The heavy per-element geometry is summarized to `canvas_summary` = `{ builder, width, mobile_only, element_count, sections: [{ id, height, elements }], popups }`. On large pages a full-page call may come back `canvas_summary.truncated:true` (styles pruned to fit the size cap) — re-call with `sections:[id]` (ids from `canvas_summary.sections[].id`; `'SECTION_POPUP'` selects the popups) to get that section's `source` in FULL untrimmed detail (pass its `source.page[0]` to `add_section`). Garbled Vietnamese mojibake (UTF-8 mis-read as Latin-1) is auto-repaired with a warning. Pass `base_url` (the page's original URL) when the HTML was copied from a live site — relative urls resolve and its external stylesheets are fetched for fonts/typography. **Fonts + type scale:** `font_groups` = the page's SELF-HOSTED fonts (lifted from `@font-face` rules in inline `<style>` AND — for `ingest_url` — the fetched external stylesheets incl. `@import`s), already in the `settings.fontGroups` shape: copy them into `settings.fontGroups` verbatim and set elements' `styles.fontFamily` to the group name; the font files are downloaded + uploaded to the org's media collection on save and the group is filed into the org's Font Groups (editor Font Manage) — the save result's `fonts` reports `registered`/`merged`/`existing`/`failed` (+ `hotlinked` when a file could not be re-hosted). Self-hosted faces split by `unicode-range` (next/font, Fontsource, latin+vietnamese subset pairs) come back as `font_css` (`[{ family, css }]`, absolute urls): put the used families' css into ONE `<style data-wc-fonts>` in `settings.bhet` — those files are re-hosted on save too. `fonts.gstatic.com` faces and icon fonts are skipped (Google families load by name). `typography` (h1…h6, p, body, a, button) and each section's `text_styles` (`heading`/`body`/`cta`) are the COMPUTED type — CSS cascade incl. `@layer`/`@supports`, `@media` desktop-vs-mobile, `var()`, fluid `clamp()`/`calc()` (evaluated at 1280/420 viewports), inline style, Tailwind `text-*`/`font-*` classes and inheritance: `font_size` (desktop px), `mobile_font_size` (when it differs), `font_weight`, `font_family`, `line_height`, `letter_spacing` — copy them exactly. Every save also adds Google Fonts links for weights 500/600/800/200 the build doesn't request (it loads only 100/300/400/700/900). With `intent:'clone'` on a page that is not an absolute-canvas export, the page is measured in a real browser like `clone_page` (when the host has Playwright) and the result is a ready `draft_id` (`mode:'browser_clone'`); without a browser the AST comes back with a warning. Each `form_fields[]` item carries `webcake: {type, specials}` — the native field (select/radio/checkbox-group/textarea/input-datetime/input-file/input) with a canonical `field_name` and `{id,name}` options. |
| `ingest_url` | Fetch a public URL and run the same extraction as `ingest_html` (including absolute-canvas auto-detection → deterministic ready-to-save `source` + `clone_notes`, with `canvas_summary`). Supports the same `detail` option. Returns a warning when the page is client-rendered so the caller can fall back to a screenshot (Claude analyzes screenshots natively). With `intent:'clone'` on a page that is not an absolute-canvas export, the page is measured in a real browser like `clone_page` (when the host has Playwright) and the result is a ready `draft_id` (`mode:'browser_clone'`); without a browser the AST comes back with a warning. Each `form_fields[]` item carries `webcake: {type, specials}` — the native field (select/radio/checkbox-group/textarea/input-datetime/input-file/input) with a canonical `field_name` and `{id,name}` options. |
| `clone_page` | Clone ANY page (also client-rendered React/Vue/Next sites) by MEASURING it in headless Chrome at 1200 px and 420 px: every visible text, image, button, painted box, top/bottom divider, svg icon (sprites inlined), rotated element and form is placed on the landing canvas — desktop boxes scaled onto 960, mobile boxes AS MEASURED on 420 (elements the mobile layout hides get `config.hide` on mobile, mobile-only ones are hidden on desktop). Links → `open_link`, `tel:` → phone, fixed elements pinned, sticky header → section sticky `a-t`. Effects native first: gradients (+ gradient text as inline `<span style>`), filter / backdrop blur, rotation, AOS / animate.css / WOW entrance animations → `config.animation`; an `overflow:hidden` box whose content spills out → a clipping group (`custom_css` overflow:hidden + radius + shadow); the page's `:hover` rules + transitions → `settings.extra_css` scoped to `#w-<id>` (motion on the wrapper, colours on the inner `.<type>-css`); icon-font stylesheets → `settings.bhet`; self-hosted `@font-face` (read from the browser's own stylesheets too, so JS-injected / next/font fonts count) → `settings.fontGroups`, `unicode-range` subset fonts verbatim → a `<style data-wc-fonts>` in `settings.bhet`; every font file is re-hosted on save. On save, `extra_css` rules of elements no longer on the page are dropped. The source is saved-validated (expand → repair → layout autofix → validate) and cached: save it with `create_page({ draft_id, dry_run:false })`. Also native: modals hidden on load (`.modal`, `<dialog>`, `[role=dialog]`, fixed popups) → landing popups, their trigger buttons → `open_popup`, `#anchor` links → `scroll_to`; sliders (Swiper, Slick, Splide, Owl, Bootstrap carousel, Glide, Flickity, Keen, Embla) → `carousel` + `slide` (hidden slides measured, library clones skipped); YouTube / Vimeo / `<video>` → `video`. Robust on real sites: app shells scrolling inside a full-height box are unlocked, reveal-on-scroll content is scrolled into view (instant scroll, smooth scrolling disabled), a tall `<main>` is split into its sections, overlapping / angled sections keep their stacking, fixed layers become pinned groups, content clipped by `overflow:hidden` (and by its own section) is cropped — images keep a crop, measured text heights are recorded as `config.virtualHeight`, every colour is `rgba()`. Desktop ↔ mobile: each desktop section gets a mobile frame; elements match by DOM path, else (within the frame) by their text / picture / icon; a section that barely matches hides nothing on mobile. Hover CSS from the source is filtered (`< > { } \\` dropped) and icon-font stylesheets come only from public CDNs. Not reproduced: hover rules keyed on a hovered ancestor, keyframe loops, content a site renders differently on each load; svg icons are single-colour masks. Measured on ladipage.vn, webcake.io, linear.app, stripe.com/payments, tailwindcss.com and a Bootstrap example: median text offset 1–2 px desktop. Every request the page makes passes the public-host guard (no private network). Needs Playwright on the host (`playwright-core` + Chrome, or `CHROME_BIN`). Fidelity: `node scripts/clone-check.mjs [url…]` renders the clone through the real landing renderer and scores it against the source. `html` + `base_url` loads a saved page's relative images/CSS/fonts from its original site. Accordions/FAQs (`<details>`, Bootstrap collapse, `aria-expanded` panels) become a native click→`collapse`; tab sets become a carousel switched by `change_tab`; forms keep every control as its native field (also forms without a `<form>` tag); looping `@keyframes` animations and ancestor `:hover` rules go to `settings.extra_css` scoped to `#w-<id>`; multi-colour SVGs become images of themselves. Typography is measured where the text really is: its line boxes (a flex-centred label sits where it shows, one-line texts get room so they never re-wrap), the style most of its characters are set in (a heading whose words sit in sized spans), inline runs keep their own size (em), weight, colour and face (inline code); the renderer keeps font-size and letter-spacing as whole px, so the font round is paid back by line-height and the box width (lines break at the same words) and a fractional letter-spacing goes to custom_css in em. A muted looping autoplay `<video>` stays autoplaying (autoPlay / autoReplay / muteOnPlay, no controls). After saving, review_clone scores the clone against the source. |
| `review_clone` | Score a clone against its source page: both are opened in headless Chrome at 1200 px (the clone's 960 canvas column vs the source ×0.8) and 420 px, every visible text is located (glyph box, rendered line count, computed font size + family) and matched by content. Per breakpoint: `score` 0–100 (text coverage 30 %, position 30 %, line wrapping 15 %, font size 10 %, family 5 %, page height 10 %), `texts` found/total, `position_ok` / `wrap_ok` / `size_ok` / `family_ok` %, `median_offset_px`, `height_ratio`, and `issues` — the worst mismatches in words (missing text, wrong family, different wrap, moved text with its offset, wrong size, page height) to fix with `patch_page`. `page_id` reviews its `/preview/<id>` (live ~10 min after publish), `clone_url` any public url. Needs Playwright on the host. No credentials, no writes. |

### Persistence (needs `WEBCAKE_API_BASE` + `WEBCAKE_JWT`)
> **Organization first.** Every page tool (`list_pages`, `find_pages`, `get_page`, `update_page`, `add_section`, `patch_page` in `page_id` mode, `publish_page`) takes `organization_id` (an org id, or `'personal'` = no `x-org-id`). Resolution: explicit arg → the org remembered for that `page_id` (from `get_page`) → `WEBCAKE_ORG_ID` / `x-webcake-org-id` → the account's only org (auto) → 2+ orgs and none chosen returns `ok:false, reason:"organization_required"` with the org list (id, name, is_default); call `list_organizations`, ask the user, and re-call with `organization_id`. A "Page not found" on an account with several orgs adds an `organization_hint` — re-check `organization_id`. Mutating tools still default to `dry_run=true`.

| Tool | Description |
|------|-------------|
| `list_organizations` | List the account's organizations (id, name, is_default). Default = the `is_default` org. |
| `create_page` | Persist a generated source as a new page, then **auto-publish** it (build host + `publish_html`) so the preview renders immediately — `publish:false` skips; a publish failure never fails the create (`result.publish` says how to retry); the no-domain preview link still expires ~10 min after each publish. Validates, caches the source as `draft_id`, then creates. `organization_id` accepts an org id or the string `"personal"` (explicit no-org). When omitted and no env default is set, calls `list_organizations` automatically: 1 org → auto-selected (`organization_auto_selected:true`); 2+ orgs → returns the org list and asks you to re-call with `organization_id` (never guesses); 0 orgs or lookup fails → personal. On validation failure, timeout, or network error the draft is kept — retry via `create_page({ draft_id, dry_run:false })` or fix via `patch_page({ draft_id, patches })`. **Auto-hosts external images:** before storing, any external image URL in the source (`specials.src`, `url(...)` backgrounds, gallery `item.link`, video poster) is downloaded and re-hosted to the Webcake CDN and rewritten in-tree (result `rehost` = `{candidates,rehosted,failed,skipped,collection,collection_org_id}`; cached, deduped, per-URL failures keep the original and never block the save). Like `upload_images`, these uploads take the collection path — but that needs a JWT **AND** a resolved org: `rehost.collection:true` (images re-pickable in the editor, `collection_org_id` naming the org) only when both are present (explicit org, else auto-selected when the account has exactly one). With no org resolvable the images take the public CDN endpoint instead (`collection:false`) — the rehost never blocks a save over images. Either way a clone needs no `upload_images` pre-call for reference/web images. **Defaults to `dry_run=true`.** |
| `list_pages` | List the account's pages (id, name, organization_id, updated_at) to pick one to edit. |
| `find_pages` | Search the account's pages by name, domain, and/or page id (AND-combined) to locate one to edit; returns id, name, org, custom/default domain, updated_at. |
| `get_page` | Fetch an existing page's decoded source tree, COMPACTED to the sparse authoring shape (factory-default boilerplate stripped — far fewer tokens; `compact:false` for the raw tree). Edit and send back as-is. Also returns `source_version`, the baseline `update_page` checks against. `outline:true` → one line per element (`id type "text…" d:left,top,w×h m:left,top,w×h [hidden-on-mobile] [events:n]`, indented by depth); `element_id` → that element's subtree + `parent_id` + `path`. `draft_id` reads a cached draft instead of a live page. |
| `update_page` | Overwrite an existing page's source with an edited tree. Validates, caches the source as `draft_id`, then saves. **Rejects the save when the page changed since the `get_page` the tree came from** (an editor save, another agent, or this session's own `patch_page` / `add_section`) instead of reverting it — re-read and re-apply, or `force:true` to overwrite anyway. Only the changed nodes are uploaded when the backend has `patch_page_source`. On timeout or failure the draft is kept — retry via `update_page({ draft_id, dry_run:false })` or `patch_page({ draft_id, dry_run:false })` (no patches). **Defaults to `dry_run=true`.** |
| `add_section` | Append section(s) to an existing page without re-sending the whole source (incremental-build path). Always caches the batch as `draft_id`; re-run with `{ page_id, draft_id, dry_run:false }` — no need to re-send sections. Validation failure, timeout, or network error also keeps the draft — fix via `patch_page({ draft_id, patches })` or retry `patch_page({ draft_id, dry_run:false })` with no patches. **Defaults to `dry_run=true`.** |
| `patch_page` | Edit a page by element id without re-sending the whole source. Against a backend with `patch_page_source` only the changed nodes are uploaded (about 1 KB for a text edit, one request); an editor save in between is detected and the ops are re-applied to the fresh page. Targets a live page (`page_id`) OR a cached draft (`draft_id`). Draft kinds: `create_page` (creates page once valid), `add_section` (appends once valid), `update_page`/live-patch (retries updatePageSource). **Empty/omitted patches + `draft_id` = commit-as-is (the universal timeout-retry path).** Live-page path pre-caches the patched source before the network call and returns `draft_id` for recovery. Ops: `update` / `replace` / `remove` / `add`, plus `move` (`{id, parent_id?, index?, desktop?:{left,top}, mobile?:{left,top}}` — reparent/reorder, stays visually in place unless left/top given), `duplicate` (`{id, parent_id?, offset?:{desktop?:{x,y},mobile?:{x,y}}, count?}` — fresh ids unique across page + popups, internal event targets remapped) and `style` (`{id\|match, desktop?, mobile?}`). `update`/`style`/`remove` take `match:{type?, text?, section_id?, within?}` instead of `id` (applied to every match, refused above `limit`, default 50; `matched_ids` reported). Removing an element other events target reports `dangling_events`. **Defaults to `dry_run=true`.** |
| `publish_page` | Publish a page LIVE: builds the rendered app via the Webcake build host (`POST <buildBase>/render/build`; prod default `https://build.webcake.io`, override with `WEBCAKE_BUILD_BASE` env), then publishes via the editor's `publish_html` route — the only one that writes the PagePublishedV2 record public serving reads. With `custom_domain` the page is permanently live at that domain; **omit `custom_domain` to reuse the page's currently-attached domain** (mirrors the editor's publish modal — republishing keeps the same URL; falls back to a `find_pages` lookup by id), and **without any domain the only URL is `/preview/<page_id>`, which expires ~10 minutes after the publish** (pass `custom_domain:""` to force this). Without a build host it falls back to a legacy source-only save (nothing goes live). Result includes `live` + `rendered`. **Defaults to `dry_run=true`** (network-free, does NOT call the build host). |

### API gateway (needs `WEBCAKE_API_BASE` + `WEBCAKE_JWT`)
The whole backend the account's token can reach — ~490 operations read from the landing_page_backend router (`npm run gen-api` → `src/api-catalog.generated.json`): datasets/records, domains, form data, tags, UTM, campaigns, media library, org/teams, page settings… Routes on the API host (`/api/v1/…`) and the builder host (`/api/…`) are both covered; the right host and `x-org-id` are sent for you.

| Tool | Description |
|------|-------------|
| `api_find` | Search the catalog: `query` → one line per operation (`id — Controller.action (keys, * = required) [permission] ⇒ tool`); `id` → the call sheet (host, path params, body/query keys with nested fields, required keys, permission, `prefer_tool`). |
| `api_get` | Run a GET by `id` (`path_params`, `query`, `org_id` — `'personal'` = none). Secrets are redacted; `pick` / `max_items` trim lists, results cut at 30 KB. |
| `api_call` | Run any operation by `id`. **Writes default to `dry_run:true`** (returns the exact request). Refuses writes a dedicated tool owns and names it (page create/update/append/save → `create_page`/`update_page`/`patch_page`/`add_section`, publish → `publish_page`, uploads → `upload_images`, font groups → `update_page`) and irreversible account operations (page/domain deletion, trash purge, org members/roles/teams/transfers, page permissions, billing/subscriptions, API/access keys, account sessions, form-data deletion, super-admin/service routes). |

---

## Model notes

- **Absolute-positioning canvas:** every child carries numeric `top/left/width/height` per breakpoint;
  sections stack vertically and own a `height`. Content lives in `specials` (`text`, `src`, …), never in `styles`.
- **Top-level source:** `{ page: [sections], popup: [popups], settings: {…}, options: { currency, mobileOnly, versionID }, cartConfigs: {} }`.
  Popups are a **separate** top-level array, not nested in `page`.
- Per-breakpoint animation lives in `config.animation = { name, delay, duration, repeat }`.
- Colors are `rgba()` on **both** breakpoints; `top/left/width/height/fontSize` are numbers (px); form inputs need a unique `specials.field_name`.
  The published page renders any CSS color, but the editor's color traits only parse `rgba()` and show **black** for anything else — and for a color
  set on only one breakpoint they show black on the other. The server auto-converts hex/`rgb()`/`hsl()`/named colors to `rgba()` and mirrors
  `color`/`backgroundTxt`/`borderColor` onto the breakpoint that lacks one; what it cannot convert (`var(--x)`, `color-mix(…)`) comes back as a warning.

## Prompts

Clients that list MCP prompts (as slash commands) get two entry points; each sends the request plus
the matching route from the server instructions (`ROUTES` in `src/domains/landing/instructions.ts`):

| Prompt | Argument | Route it starts |
|--------|----------|-----------------|
| `create_landing_page` | `brief` (optional) | intake → `get_generation_guide` → `get_element` → `validate_page` → `create_page` |
| `clone_landing_page` | `url` | `clone_page` → `create_page({ draft_id })` → `review_clone` → `patch_page` |

`get_generation_guide` also returns `worked_example`: a complete small page (hero → order form →
thank-you popup) in the sparse shape, composed from the per-element examples `get_element` returns.

Reference: [docs/page-element-schema.md](./page-element-schema.md),
[docs/element-specials-reference.md](./element-specials-reference.md) (every special/event in detail), and
[src/domains/landing/page-schema.json](../src/domains/landing/page-schema.json) (the bundled JSON Schema, Draft 2020-12). The schema mirrors
the real editor `page_source` shape.
