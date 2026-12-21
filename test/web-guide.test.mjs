// The marketing page must describe the current install: two connect methods and the feature grid.
import { test } from "node:test";
import assert from "node:assert/strict";
import { guideHtml } from "../dist/web-guide.js";

for (const lang of ["vi", "en"]) {
  const html = guideHtml("https://example.test", lang);

  test(`${lang}: install steps say click Connect, with no environment or app picking`, () => {
    assert.match(html, lang === "vi" ? /Bấm “Kết nối”/ : /Click “Connect”/);
    assert.doesNotMatch(html, /Follow the prompts|Làm theo hướng dẫn hiện ra|--env prod/);
  });

  test(`${lang}: two connect methods (link first, checked without JS) and the 2x2 feature grid`, () => {
    assert.match(html, /id="method-link" checked/);
    assert.match(html, /id="method-npx"/);
    assert.ok(html.includes("npx -y webcake-landing-mcp install"));
    assert.equal((html.match(/class="fcell"/g) || []).length, 4);
    assert.ok(html.includes("clone_page · ingest_url · ingest_html · review_clone"));
    assert.doesNotMatch(html, /id="scene"/); // the 3D section was removed for the shorter page
  });
}
