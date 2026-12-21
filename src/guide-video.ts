// The narrated install video on the guide page (GET /). Built by
// scripts/make-guide-video.mjs into assets/guide/, which the Docker image copies
// next to dist/ (the npm package leaves it out: 6 MB). Without the files the page
// simply shows no video. Same file in webcake-landing-mcp.
import { createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";

const DIR = new URL("../assets/guide/", import.meta.url);
const VIDEOS = ["install-guide", "install-npx"] as const;
const FILES: Record<string, string> = {};
for (const v of VIDEOS) {
  FILES[`${v}.mp4`] = "video/mp4";
  FILES[`${v}.jpg`] = "image/jpeg";
  for (const t of ["vi", "en", "chapters.vi"]) FILES[`${v}.${t}.vtt`] = "text/vtt; charset=utf-8";
}

export const hasGuideVideo = existsSync(new URL("install-guide.mp4", DIR));

/** Serves /guide/<file> (whitelisted names only, with Range for the video). Returns true when handled. */
export function serveGuideAsset(req: IncomingMessage, res: ServerResponse, path: string): boolean {
  if ((req.method !== "GET" && req.method !== "HEAD") || !path.startsWith("/guide/")) return false;
  const name = path.slice(7);
  const type = FILES[name];
  const file = new URL(name, DIR);
  if (!type || !existsSync(file)) return false;
  const size = statSync(file).size;
  const head: Record<string, string | number> = { "content-type": type, "accept-ranges": "bytes", "cache-control": "public, max-age=86400" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ""));
  let start = 0, end = size - 1;
  if (m && (m[1] || m[2])) {
    start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      res.writeHead(416, { "content-range": `bytes */${size}` });
      res.end();
      return true;
    }
    head["content-range"] = `bytes ${start}-${end}/${size}`;
  }
  head["content-length"] = end - start + 1;
  res.writeHead(m && (m[1] || m[2]) ? 206 : 200, head);
  if (req.method === "HEAD") res.end();
  else createReadStream(file, { start, end }).pipe(res);
  return true;
}

const T = {
  vi: {
    label: "Video hướng dẫn kết nối",
    tabs: ["Kết nối bằng đường link (dễ nhất)", "Cài bằng lệnh npx (máy có Node.js)"],
    sound: "🔊 Bật tiếng để nghe hướng dẫn",
    note: "Video tự chạy không tiếng, có phụ đề. Bấm nút trên để nghe giọng đọc từ đầu.",
  },
  en: {
    label: "How to connect, video guide",
    tabs: ["Connect with a link (easiest)", "Install with npx (computer with Node.js)"],
    sound: "🔊 Turn on sound",
    note: "The video plays muted with captions. Press the button to hear the narration from the start (Vietnamese).",
  },
};

/** The player block for the guide page (two videos behind tabs), or "" when the files are not shipped. */
export function guideVideoHtml(lang: "vi" | "en"): string {
  if (!hasGuideVideo) return "";
  const t = T[lang];
  const tracks = (v: string) => `<source src="/guide/${v}.mp4" type="video/mp4">
    <track kind="captions" srclang="vi" label="Tiếng Việt" src="/guide/${v}.vi.vtt"${lang === "vi" ? " default" : ""}>
    <track kind="captions" srclang="en" label="English" src="/guide/${v}.en.vtt"${lang === "en" ? " default" : ""}>
    <track kind="chapters" srclang="vi" label="Chương" src="/guide/${v}.chapters.vi.vtt">`;
  const tab = (v: string, i: number) =>
    `<button type="button" role="tab" id="gvid-tab${i}" class="gvid-tab" data-v="${v}" aria-controls="gvid-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.tabs[i]}</button>`;
  return `<figure class="gvid glass" aria-label="${t.label}">
  <div class="gvid-tabs" role="tablist" aria-label="${t.label}">${VIDEOS.map(tab).join("")}</div>
  <div id="gvid-panel" role="tabpanel" aria-labelledby="gvid-tab0">
  <video id="gvid" controls autoplay muted playsinline preload="metadata" poster="/guide/install-guide.jpg" width="1280" height="720">
    ${tracks(VIDEOS[0])}
  </video>
  <p id="gvid-cap" class="gvid-cap" aria-hidden="true"></p>
  </div>
  <figcaption><button type="button" id="gvid-sound" class="btn">${t.sound}</button><span>${t.note}</span></figcaption>
</figure>
<style>
.gvid{margin:0 0 28px;padding:12px;border-radius:12px;box-shadow:none}
.gvid-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.gvid-tab{flex:1 1 240px;min-height:48px;padding:8px 16px;border-radius:8px;border:1px solid var(--line,rgba(127,127,127,.4));background:var(--card,transparent);color:var(--ink,inherit);font:inherit;font-size:1rem;font-weight:700;cursor:pointer}
.gvid-tab[aria-selected="true"]{background:var(--btn-a,#065a43);border-color:var(--btn-a,#065a43);color:var(--on-g,#fff)}
.gvid-tab:focus-visible{outline:3px solid var(--g7,currentColor);outline-offset:2px}
.gvid video{display:block;width:100%;height:auto;border-radius:8px;background:#0b1220}
.gvid-cap{display:none;box-sizing:border-box;width:100%;max-width:none;min-height:3.2em;margin:10px 0 0;padding:8px 14px;border-radius:8px;background:var(--code,#0b1220);color:#fff;font-size:1.1rem;line-height:1.45;text-align:center}
.gvid.live .gvid-cap{display:flex;align-items:center;justify-content:center}
.gvid figcaption{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-top:12px}
.gvid figcaption button{min-height:48px;padding:0 20px;font-size:1.05rem;font-weight:700;cursor:pointer;box-shadow:none}
</style>
<script>
(function(){var v=document.getElementById('gvid'),b=document.getElementById('gvid-sound');if(!v||!b)return;
var lang='${lang}',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce){v.removeAttribute('autoplay');v.pause();}
// Captions under the video (on a phone the browser draws them over the picture's text); the browser's own while fullscreen.
var cap=document.getElementById('gvid-cap');
function track(){var ts=[].slice.call(v.textTracks);return ts.filter(function(t){return t.kind==='captions'&&t.mode!=='disabled';})[0];}
function mode(){var t=track();if(!t){cap.textContent='';return;}t.mode=document.fullscreenElement||document.webkitFullscreenElement?'showing':'hidden';if(t.mode==='showing')cap.textContent='';}
v.textTracks.addEventListener('change',function(){setTimeout(mode,0);});
v.textTracks.addEventListener('addtrack',function(){setTimeout(mode,0);});
document.addEventListener('fullscreenchange',mode);document.addEventListener('webkitfullscreenchange',mode);
v.addEventListener('timeupdate',function(){var t=track();if(!t||t.mode!=='hidden')return;var c=t.activeCues&&t.activeCues[0];cap.textContent=c?c.text:'';});
mode();
b.addEventListener('click',function(){v.muted=false;v.currentTime=0;v.play();b.hidden=true;});
v.addEventListener('playing',function(){v.closest('.gvid').classList.add('live');});
v.addEventListener('volumechange',function(){if(!v.muted)b.hidden=true;});
// Tabs: each swaps the video, its captions, chapters and poster. Arrow keys / Home / End move between tabs.
var tabs=[].slice.call(document.querySelectorAll('.gvid-tab')),panel=document.getElementById('gvid-panel');
function pick(el,focus){if(el.getAttribute('aria-selected')==='true'){if(focus)el.focus();return;}
tabs.forEach(function(x){var on=x===el;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;});
panel.setAttribute('aria-labelledby',el.id);if(focus)el.focus();
document.dispatchEvent(new CustomEvent('gvid:pick',{detail:{index:tabs.indexOf(el)}}));
var n=el.getAttribute('data-v'),play=!v.paused||!reduce;v.pause();cap.textContent='';
v.querySelectorAll('source,track').forEach(function(x){x.remove();});
v.poster='/guide/'+n+'.jpg';
v.insertAdjacentHTML('afterbegin','<source src="/guide/'+n+'.mp4" type="video/mp4">'+
 '<track kind="captions" srclang="vi" label="Tiếng Việt" src="/guide/'+n+'.vi.vtt">'+
 '<track kind="captions" srclang="en" label="English" src="/guide/'+n+'.en.vtt">'+
 '<track kind="chapters" srclang="vi" label="Chương" src="/guide/'+n+'.chapters.vi.vtt">');
[].slice.call(v.textTracks).forEach(function(t){if(t.kind==='captions')t.mode=t.language===lang?'hidden':'disabled';});
v.load();mode();if(play)v.play().catch(function(){});}
tabs.forEach(function(x,i){x.addEventListener('click',function(){pick(x,false);});
x.addEventListener('keydown',function(e){var j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
if(j===undefined)return;e.preventDefault();pick(tabs[(j+tabs.length)%tabs.length],true);});});})();
</script>`;
}
