import { test } from "node:test";
import assert from "node:assert/strict";
import { shotRegions } from "../dist/persistence/ingest/section-shots.js";

const b = (y, h, label) => ({ y, h, label });

test("short bands join the next, a nested band goes, an overlap is trimmed", () => {
  const areas = shotRegions([b(0, 60, "#1 header"), b(60, 500, "#2"), b(100, 50, "nested"), b(540, 400, "#3")]);
  assert.deepEqual(areas, [b(0, 560, "#1 header + #2"), b(560, 380, "#3")]);
});

test("a trailing short band joins the last area", () => {
  assert.deepEqual(shotRegions([b(0, 800, "#1"), b(800, 90, "#2 footer")]), [b(0, 890, "#1 + #2 footer")]);
});

test("a tall band splits evenly, every pixel covered once", () => {
  const areas = shotRegions([b(0, 4000, "#1")]);
  assert.equal(areas.length, 3);
  assert.equal(areas[0].label, "#1 (part 1/3)");
  assert.equal(areas.reduce((s, a) => s + a.h, 0), 4000);
  areas.slice(1).forEach((a, i) => assert.equal(a.y, areas[i].y + areas[i].h));
});

test("over the cap, the adjacent pair spanning least merges — nothing is dropped", () => {
  const bands = Array.from({ length: 20 }, (_, i) => b(i * 500, i === 7 || i === 8 ? 250 : 500, `#${i + 1}`)).map((x, i, a) => (i ? { ...x, y: a[i - 1].y + a[i - 1].h } : x));
  const areas = shotRegions(bands, { max: 12 });
  assert.equal(areas.length, 12);
  assert.equal(areas[0].y, 0);
  assert.equal(areas.at(-1).y + areas.at(-1).h, bands.at(-1).y + bands.at(-1).h);
  assert.ok(areas.some((a) => a.label.includes("#8 + #9")));
});
