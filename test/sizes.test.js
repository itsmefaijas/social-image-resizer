const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sizes.js');

test('cover crop keeps aspect and stays inside', () => {
  const r = S.cover(4000, 3000, 1080, 1920, 0.5, 0.5);
  assert.ok(Math.abs(r.sw / r.sh - 1080 / 1920) < 1e-9);
  assert.equal(r.sh, 3000); assert.equal(r.sx, (4000 - r.sw) / 2);
  const left = S.cover(4000, 3000, 1080, 1920, 0, 0.5); assert.equal(left.sx, 0);
  const right = S.cover(4000, 3000, 1080, 1920, 1, 0.5); assert.ok(Math.abs(right.sx + right.sw - 4000) < 1e-9);
  for (const p of S.PRESETS) for (const [w, h] of [[640, 480], [3000, 4000], [1000, 1000]]) {
    const c = S.cover(w, h, p.w, p.h, Math.random(), Math.random());
    assert.ok(c.sx >= -1e-9 && c.sy >= -1e-9 && c.sx + c.sw <= w + 1e-9 && c.sy + c.sh <= h + 1e-9, p.id);
  }
});

test('contain letterbox', () => {
  assert.deepEqual(S.contain(2000, 1000, 1080, 1080), { dx: 0, dy: 270, dw: 1080, dh: 540 });
});

test('helpers', () => {
  assert.ok(S.lowRes(640, 480, { w: 1080, h: 1920 }));
  assert.equal(S.fileName('My Photo.JPG', S.PRESETS[0]), 'My-Photo-ig-square-1080x1080.jpg');
  assert.equal(S.ratio(1080, 1350), '4:5'); assert.equal(S.ratio(1600, 900), '16:9');
  assert.equal(new Set(S.PRESETS.map(p => p.id)).size, S.PRESETS.length);
});
