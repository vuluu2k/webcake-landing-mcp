// The narrated install video on the guide page (GET /). Built by
// scripts/make-guide-video.mjs into assets/guide/, which the Docker image copies
// next to dist/ (the npm package leaves it out: 6 MB). Without the files the page
// simply shows no video. Same file in webcake-landing-mcp.
import { createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";

const DIR = new URL("../assets/guide/", import.meta.url);
const FILES: Record<string, string> = {
  "install-guide.mp4": "video/mp4",
  "poster.jpg": "image/jpeg",
  "captions.vi.vtt": "text/vtt; charset=utf-8",
  "captions.en.vtt": "text/vtt; charset=utf-8",
  "chapters.vi.vtt": "text/vtt; charset=utf-8",
};

export const hasGuideVideo = existsSync(new URL("install-guide.mp4", DIR));

/** Serves /guide/<file> (whitelisted names only, with Range for the video). Returns true when handled. */
export function serveGuideAsset(req: IncomingMessage, res: ServerResponse, path: string): boolean {
  if ((req.method !== "GET" && req.method !== "HEAD") || !path.startsWith("/guide/")) return false;
  const name = path.slice(7);
  const type = FILES[name];
  if (!type || !hasGuideVideo) return false;
  const file = new URL(name, DIR);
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
  vi: { label: "Video hướng dẫn kết nối (2 phút rưỡi)", sound: "🔊 Bật tiếng để nghe hướng dẫn", note: "Video tự chạy không tiếng, có phụ đề. Bấm nút trên để nghe giọng đọc từ đầu." },
  en: { label: "How to connect, video guide (2½ min)", sound: "🔊 Turn on sound", note: "The video plays muted with captions. Press the button to hear the narration from the start (Vietnamese)." },
};

/** The player block for the guide page, or "" when the files are not shipped. */
export function guideVideoHtml(lang: "vi" | "en"): string {
  if (!hasGuideVideo) return "";
  const t = T[lang];
  return `<figure class="gvid glass" aria-label="${t.label}">
  <video id="gvid" controls autoplay muted playsinline preload="metadata" poster="/guide/poster.jpg" width="1280" height="720">
    <source src="/guide/install-guide.mp4" type="video/mp4">
    <track kind="captions" srclang="vi" label="Tiếng Việt" src="/guide/captions.vi.vtt"${lang === "vi" ? " default" : ""}>
    <track kind="captions" srclang="en" label="English" src="/guide/captions.en.vtt"${lang === "en" ? " default" : ""}>
    <track kind="chapters" srclang="vi" label="Chương" src="/guide/chapters.vi.vtt">
  </video>
  <p id="gvid-cap" class="gvid-cap" aria-hidden="true"></p>
  <figcaption><button type="button" id="gvid-sound" class="btn">${t.sound}</button><span>${t.note}</span></figcaption>
</figure>
<style>
.gvid{margin:0 0 28px;padding:12px;border-radius:20px}
.gvid video{display:block;width:100%;height:auto;border-radius:12px;background:#0b1220}
.gvid-cap{min-height:3.2em;margin:10px 0 0;padding:8px 14px;border-radius:10px;background:#0b1220;color:#fff;font-size:1.1rem;line-height:1.45;text-align:center}
.gvid-cap:empty{visibility:hidden}
.gvid figcaption{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-top:12px}
.gvid button{min-height:48px;padding:0 20px;font-size:1.05rem;font-weight:700;cursor:pointer}
</style>
<script>
(function(){var v=document.getElementById('gvid'),b=document.getElementById('gvid-sound');if(!v||!b)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();}
// Captions under the video (on a phone the browser draws them over the picture's text); the browser's own while fullscreen.
var cap=document.getElementById('gvid-cap');
function track(){var ts=[].slice.call(v.textTracks);return ts.filter(function(t){return t.kind==='captions'&&t.mode!=='disabled';})[0];}
function mode(){var t=track();if(!t){cap.textContent='';return;}t.mode=document.fullscreenElement||document.webkitFullscreenElement?'showing':'hidden';if(t.mode==='showing')cap.textContent='';}
v.textTracks.addEventListener('change',function(){setTimeout(mode,0);});
document.addEventListener('fullscreenchange',mode);document.addEventListener('webkitfullscreenchange',mode);
v.addEventListener('timeupdate',function(){var t=track();if(!t||t.mode!=='hidden')return;var c=t.activeCues&&t.activeCues[0];cap.textContent=c?c.text:'';});
mode();
b.addEventListener('click',function(){v.muted=false;v.currentTime=0;v.play();b.hidden=true;});
v.addEventListener('volumechange',function(){if(!v.muted)b.hidden=true;});})();
</script>`;
}
