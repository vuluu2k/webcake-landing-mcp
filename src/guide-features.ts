/**
 * Guide page pieces shared by both servers (same file in webcake-landing-mcp):
 * the "useful features" grid with a small animated illustration per cell, and
 * the "What's new" list read from changelog.json. Illustrations are inline SVG
 * coloured by the page's CSS variables, so they follow light / dark theme;
 * animations stop under prefers-reduced-motion.
 */

export type FeatureCell = { t: string; art: ArtKey; lines: string[]; tools: string };
export type ChangelogEntry = { v: string; d: string; type?: string; en: string; vi: string };

const win = (x: number, y: number, w: number, h: number) =>
  `<rect class="w" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><path class="n" d="M${x} ${y + 8}a8 8 0 0 1 8-8h${w - 16}a8 8 0 0 1 8 8v8H${x}z"/>` +
  [0, 1, 2].map((i) => `<circle class="w" cx="${x + 10 + i * 9}" cy="${y + 8}" r="2.5"/>`).join("");

const ART = {
  // a page being laid out: hero, then cards dropping into place
  design: `${win(30, 14, 260, 132)}<rect class="s" x="42" y="38" width="236" height="44" rx="6"/><rect class="k" x="54" y="48" width="110" height="9" rx="4"/><rect class="n" x="54" y="62" width="76" height="6" rx="3"/><rect class="k" x="214" y="52" width="52" height="16" rx="8"/>` +
    [0, 1, 2].map((i) => `<rect class="w fx-up" style="animation-delay:${0.3 + i * 0.35}s" x="${42 + i * 80}" y="92" width="76" height="44" rx="6"/><rect class="n fx-up" style="animation-delay:${0.3 + i * 0.35}s" x="${50 + i * 80}" y="100" width="44" height="6" rx="3"/>`).join(""),
  // product cards with prices, an item flies into the cart
  store: [0, 1, 2].map((i) => `<rect class="w" x="${24 + i * 84}" y="34" width="76" height="110" rx="8"/><rect class="s" x="${30 + i * 84}" y="40" width="64" height="54" rx="5"/><rect class="n" x="${30 + i * 84}" y="102" width="52" height="6" rx="3"/><rect class="k" x="${30 + i * 84}" y="116" width="32" height="8" rx="4"/>`).join("") +
    `<g class="fx-pop"><circle class="k" cx="286" cy="30" r="20"/><path class="c" d="M276 24h3l3 11h10l3-8h-14" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle class="cf" cx="284" cy="39" r="2"/><circle class="cf" cx="292" cy="39" r="2"/></g>`,
  // growing bars and a rising line, plus a newsletter envelope
  marketing: `${win(20, 14, 210, 132)}` +
    [34, 52, 44, 70, 86].map((h, i) => `<rect class="${i === 4 ? "k" : "s"} fx-grow" style="animation-delay:${i * 0.15}s" x="${40 + i * 36}" y="${136 - h}" width="22" height="${h}" rx="4"/>`).join("") +
    `<path class="ln fx-draw" d="M51 92 87 78l36 10 36-26 36-18" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g class="fx-pop"><rect class="w" x="240" y="58" width="66" height="46" rx="6"/><path class="ln" d="m242 61 31 24 31-24" fill="none" stroke-width="2.4" stroke-linejoin="round"/></g>`,
  // code being typed next to a database
  dev: `${win(20, 14, 200, 132)}` +
    [[34, 70, "k"], [46, 120, "n"], [46, 90, "n"], [34, 50, "k"], [46, 130, "n"], [58, 76, "n"]].map(([x, w, c], i) => `<rect class="${c} fx-type" style="animation-delay:${i * 0.25}s" x="${x}" y="${36 + i * 16}" width="${w}" height="7" rx="3.5"/>`).join("") +
    `<g transform="translate(244 40)"><path class="s" d="M0 10v60c0 6 14 10 30 10s30-4 30-10V10z"/><ellipse class="k" cx="30" cy="10" rx="30" ry="10"/><path class="ln" d="M0 32c0 6 14 10 30 10s30-4 30-10M0 52c0 6 14 10 30 10s30-4 30-10" fill="none" stroke-width="2"/></g>`,
  // a source page copied block by block into a new one
  clone: `${win(14, 26, 120, 108)}<rect class="s" x="22" y="48" width="104" height="30" rx="5"/><rect class="n" x="22" y="84" width="48" height="40" rx="5"/><rect class="n" x="78" y="84" width="48" height="40" rx="5"/>` +
    `<path class="ln fx-slide" d="M146 80h24m-8-8 8 8-8 8" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    `${win(186, 26, 120, 108)}<rect class="s fx-up" style="animation-delay:.2s" x="194" y="48" width="104" height="30" rx="5"/><rect class="k fx-up" style="animation-delay:.6s" x="194" y="84" width="48" height="40" rx="5"/><rect class="k fx-up" style="animation-delay:1s" x="250" y="84" width="48" height="40" rx="5"/>`,
  // a picture with icons and text lines around it
  media: `<rect class="w" x="24" y="20" width="150" height="120" rx="8"/><rect class="s" x="32" y="28" width="134" height="104" rx="5"/><circle class="k fx-pop" cx="138" cy="52" r="11"/><path class="k" d="m40 124 40-46 26 28 16-16 36 34z" opacity=".75"/>` +
    [0, 1, 2].map((i) => `<g class="fx-up" style="animation-delay:${0.3 + i * 0.35}s"><rect class="w" x="190" y="${24 + i * 40}" width="30" height="30" rx="8"/><path class="ln" d="M${199} ${39 + i * 40}l4 4 8-9" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect class="n" x="228" y="${32 + i * 40}" width="${72 - i * 14}" height="7" rx="3.5"/><rect class="n" x="228" y="${43 + i * 40}" width="${50 - i * 8}" height="5" rx="2.5" opacity=".7"/></g>`).join(""),
  // checks ticking off, then the page goes live
  publish: [0, 1, 2].map((i) => `<rect class="w" x="24" y="${22 + i * 40}" width="180" height="32" rx="8"/><g class="fx-pop" style="animation-delay:${0.2 + i * 0.4}s"><circle class="k" cx="42" cy="${38 + i * 40}" r="9"/><path class="c" d="m38 ${38 + i * 40} 3 3 6-6" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g><rect class="n" x="60" y="${35 + i * 40}" width="${120 - i * 22}" height="7" rx="3.5"/>`).join("") +
    `<g class="fx-pop" style="animation-delay:1.4s"><circle class="s" cx="258" cy="80" r="44"/><circle class="ln" cx="258" cy="80" r="26" fill="none" stroke-width="3"/><path class="ln" d="M232 80h52M258 54c-12 14-12 38 0 52m0-52c12 14 12 38 0 52" fill="none" stroke-width="2.4"/></g>`,
} as const;
export type ArtKey = keyof typeof ART;

const art = (k: ArtKey) => `<svg class="fart" viewBox="0 0 320 160" aria-hidden="true" focusable="false">${ART[k]}</svg>`;

export function featuresHtml(o: { eyebrow: string; h2: string; cells: FeatureCell[]; more: string; cta: string }): string {
  return `<section class="ftable" aria-labelledby="features">
    <div class="fbar"><span class="feyebrow">${o.eyebrow}</span><h2 id="features">${o.h2}</h2></div>
    <div class="fcells">
      ${o.cells
        .map(
          (c) => `<div class="fcell">${art(c.art)}<h3>${c.t}</h3><ul class="flines">${c.lines.map((x) => `<li>${x.replace(/^→\s*/, "")}</li>`).join("")}</ul><p class="ftools">${c.tools
            .split(" · ")
            .map((x) => `<code>${x}</code>`)
            .join("")}</p></div>`,
        )
        .join("\n      ")}
    </div>
    <div class="fmore"><p>${o.more}</p><a class="btn" href="#connect">${o.cta}</a></div>
  </section>`;
}

const HOW_ICON: Record<string, string> = {
  you: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  plug: '<path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>',
  store: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/>',
  page: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14h8"/>',
};

/** "How it works": the 4 hops (you -> AI -> MCP -> your site) as a flow with a travelling light, then the steps. */
export function howHtml(o: { h2: string; eyebrow?: string; aria: string; nodes: { t: string; s: string; icon: string }[]; steps: { t: string; d: string }[] }): string {
  const node = (n: { t: string; s: string; icon: string }) =>
    `<li class="hnode"><span class="hico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HOW_ICON[n.icon] ?? ""}</svg></span><b>${n.t}</b><span>${n.s}</span></li>`;
  return `<section class="how" aria-labelledby="how">
    ${o.eyebrow ? `<span class="feyebrow">${o.eyebrow}</span>` : ""}<h2 id="how">${o.h2}</h2>
    <ol class="hflow" aria-label="${o.aria}">${o.nodes.map(node).join('<li class="hlink" aria-hidden="true"><i></i></li>')}</ol>
    <ol class="hsteps">${o.steps.map((x) => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join("")}</ol>
  </section>`;
}

const TYPE_VI: Record<string, string> = { Added: "Thêm mới", Changed: "Thay đổi", Fixed: "Sửa lỗi", Removed: "Gỡ bỏ", Security: "Bảo mật", Deprecated: "Ngừng dùng" };

export function changelogHtml(entries: ChangelogEntry[], lang: "vi" | "en", repo: string): string {
  if (!entries.length) return "";
  const vi = lang === "vi";
  return `<section class="wn" aria-labelledby="whatsnew">
    <h2 id="whatsnew">${vi ? "Có gì mới" : "What’s new"}</h2>
    <ol class="wn-list">
      ${entries
        .slice(0, 5)
        .map(
          (e) => `<li><div class="wn-head"><span class="wn-v">v${e.v}</span>${e.type ? `<span class="wn-type wn-${e.type.toLowerCase()}">${vi ? TYPE_VI[e.type] ?? e.type : e.type}</span>` : ""}<span class="wn-d">${e.d}</span></div><p>${vi ? e.vi : e.en}</p></li>`,
        )
        .join("\n      ")}
    </ol>
    <a class="wn-all" href="${repo}/blob/main/${vi ? "CHANGELOG.vi.md" : "CHANGELOG.md"}">${vi ? "Xem toàn bộ lịch sử thay đổi →" : "See the full changelog →"}</a>
  </section>`;
}

export const FEATURES_CSS = `
  .ftable{margin-top:56px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--drop);overflow:hidden}
  .ftable .fbar{padding:18px 22px;border-bottom:1px solid var(--line)}
  .feyebrow{display:block;color:var(--g7);font-weight:700;font-size:.9rem;letter-spacing:.02em}
  .ftable h2{margin:2px 0 0;font-size:1.5rem}
  .fcells{display:grid;grid-template-columns:1fr 1fr}
  .fcell{padding:20px 22px}
  .fcell:nth-child(odd){border-right:1px solid var(--line)}
  .fcell:nth-child(-n+2){border-bottom:1px solid var(--line)}
  .fcell h3{margin:14px 0 6px;font-size:1.15rem}
  .fart{display:block;width:100%;height:auto;border-radius:10px;background:color-mix(in srgb,var(--g7) 6%,var(--page))}
  .fart .w{fill:var(--card);stroke:var(--line);stroke-width:1.5}
  .fart .n{fill:var(--line)}
  .fart .k{fill:var(--g7)}
  .fart .s{fill:color-mix(in srgb,var(--g7) 20%,var(--card))}
  .fart .c{stroke:var(--card)}.fart .cf{fill:var(--card)}
  .fart .ln{stroke:var(--g7)}
  .flines{margin:0;padding:0;list-style:none;display:grid;gap:4px}
  .flines li{position:relative;padding-left:22px;font-size:1.0625rem}
  .flines li::before{content:"";position:absolute;left:2px;top:.55em;width:9px;height:9px;border-radius:50%;background:var(--g7)}
  .ftools{margin:12px 0 0;display:flex;flex-wrap:wrap;gap:6px}
  .ftools code{padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--mut);font:600 .85rem/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}
  .fmore{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:18px 22px;border-top:1px solid var(--line);
    background:color-mix(in srgb,var(--g7) 7%,var(--card))}
  .fmore p{margin:0;font-weight:600;font-size:1.0625rem}
  @media(max-width:640px){.fcells{grid-template-columns:1fr}.fcell{border-right:0!important;border-bottom:1px solid var(--line)}.fcell:last-child{border-bottom:0}}
  .fart .fx-up,.fart .fx-grow,.fart .fx-type,.fart .fx-pop,.fart .fx-slide{transform-box:fill-box;animation:5s ease-out infinite both}
  .fart .fx-up{animation-name:fx-up}.fart .fx-grow{transform-origin:bottom;animation-name:fx-grow}
  .fart .fx-type{transform-origin:left;animation-name:fx-type}.fart .fx-pop{transform-origin:center;animation-name:fx-pop}
  .fart .fx-slide{animation-name:fx-slide;animation-duration:2.4s;animation-timing-function:ease-in-out}
  .fart .fx-draw{stroke-dasharray:200;animation:fx-draw 5s ease-out infinite both}
  @keyframes fx-up{0%{opacity:0;transform:translateY(14px)}18%,88%{opacity:1;transform:none}100%{opacity:0}}
  @keyframes fx-grow{0%{transform:scaleY(0)}22%,88%{transform:none}100%{transform:scaleY(0)}}
  @keyframes fx-type{0%{transform:scaleX(0)}16%,88%{transform:none}100%{transform:scaleX(0)}}
  @keyframes fx-pop{0%,10%{transform:scale(.6);opacity:0}24%{transform:scale(1.08);opacity:1}32%,90%{transform:none;opacity:1}100%{opacity:0}}
  @keyframes fx-slide{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
  @keyframes fx-draw{0%{stroke-dashoffset:200}30%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:200}}
  .wn{margin-top:56px}
  .wn-list{list-style:none;margin:14px 0 0;padding:0 0 0 22px;border-left:3px solid var(--line);display:grid;gap:18px}
  .wn-list li{position:relative}
  .wn-list li::before{content:"";position:absolute;box-sizing:border-box;left:-31px;top:4px;width:15px;height:15px;border-radius:50%;background:var(--card);border:3px solid var(--g7)}
  .wn-list li:first-child::before{background:var(--g7)}
  .wn-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  .wn-v{font:700 1rem/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--ink)}
  .wn-type{padding:1px 9px;border-radius:999px;font-size:.85rem;font-weight:700;border:1px solid var(--line);color:var(--mut)}
  .wn-added{color:var(--g7);border-color:var(--g7)}
  .wn-d{color:var(--mut);font-size:.9rem}
  .wn-list p{margin:4px 0 0;max-width:72ch}
  .wn-all{display:inline-flex;align-items:center;min-height:44px;margin-top:10px;color:var(--g7);font-weight:700;text-decoration:none}
  .wn-all:hover{text-decoration:underline}
  @media(prefers-reduced-motion:reduce){.fart *{animation:none!important}.hlink i{animation:none!important;left:50%!important;top:50%!important;opacity:1}}
  .how{margin-top:64px}
  .hflow{list-style:none;margin:0;padding:0;display:flex;align-items:stretch;max-width:none}
  .hflow li{max-width:none}
  .hnode{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:20px 12px 18px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--drop)}
  .hnode b{font-size:1.0625rem;line-height:1.3}
  .hnode span:not(.hico){font-size:.9375rem;color:var(--mut);line-height:1.4}
  .hico{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;margin-bottom:8px;color:#fff;background:linear-gradient(135deg,var(--g),var(--g2));box-shadow:0 8px 18px -10px var(--g2)}
  .hico svg{width:26px;height:26px}
  .hnode:last-child .hico{color:#0a5a45;background:linear-gradient(135deg,#FFD591,#ffbf66)}
  .hlink{flex:0 0 56px;position:relative;align-self:center;height:2px;background:repeating-linear-gradient(90deg,var(--line) 0 6px,transparent 6px 10px)}
  .hlink i{position:absolute;left:0;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:var(--g);box-shadow:0 0 0 4px color-mix(in srgb,var(--g) 25%,transparent),0 0 14px var(--g);animation:h-run 2.4s ease-in-out infinite}
  .hlink:nth-child(4) i{animation-delay:.8s}.hlink:nth-child(6) i{animation-delay:1.6s}
  @keyframes h-run{0%{left:0;opacity:0}15%,85%{opacity:1}100%{left:100%;opacity:0}}
  .hsteps{list-style:none;margin:28px 0 0;padding:0;display:grid;gap:14px;counter-reset:hs}
  .hsteps li{counter-increment:hs;position:relative;padding-left:48px;max-width:70ch;display:grid;gap:2px}
  .hsteps li::before{content:counter(hs);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--tint);color:var(--g7);border:1.5px solid var(--g7);font:800 .9375rem/1 inherit}
  .hsteps b{font-size:1.0625rem;line-height:1.4;padding-top:3px}
  .hsteps span{color:var(--mut);font-size:1rem}
  @media(max-width:760px){
    .hflow{flex-direction:column;align-items:stretch}
    .hnode{display:grid;grid-template-columns:52px 1fr;column-gap:14px;row-gap:0;text-align:left;align-items:center;padding:14px 16px}
    .hnode .hico{margin:0;grid-row:1/3}
    .hlink{flex:0 0 36px;width:2px;height:36px;align-self:center;background:repeating-linear-gradient(180deg,var(--line) 0 6px,transparent 6px 10px)}
    .hlink i{left:50%;top:0;margin:-5px 0 0 -5px;animation-name:h-run-v}
  }
  @keyframes h-run-v{0%{top:0;opacity:0}15%,85%{opacity:1}100%{top:100%;opacity:0}}
`;
