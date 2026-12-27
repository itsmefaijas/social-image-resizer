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

test('safe zones', () => {
  const st = S.safeRect(S.PRESETS.find(p => p.id === 'ig-story'));
  assert.deepEqual([st.x, st.y, st.w, st.h], [0, 250, 1080, 1325]);
  const yb = S.safeRect(S.PRESETS.find(p => p.id === 'yt-banner'));
  assert.ok(Math.abs(yb.w - 1546) <= 6 && Math.abs(yb.h - 423) <= 6, JSON.stringify(yb));
  assert.ok(S.safeRect(S.PRESETS.find(p => p.id === 'wa-profile')).circle);
  const yt = S.safeRect(S.PRESETS.find(p => p.id === 'yt-thumb')); assert.ok(yt.corner && yt.x > 1000 && yt.y > 600);
  const xh = S.safeRect(S.PRESETS.find(p => p.id === 'x-header')); assert.ok(xh.corner && xh.x < 100 && xh.w < 500);
  assert.equal(S.safeRect(S.PRESETS.find(p => p.id === 'pin')), null);
  for (const p of S.PRESETS) { const r = S.safeRect(p); if (r && !r.circle) assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= p.w && r.y + r.h <= p.h, p.id); }
});

test('zoom, custom sizes, names', () => {
  const a = S.coverZoom(4000, 3000, 1080, 1080, 0.5, 0.5, 1), b = S.coverZoom(4000, 3000, 1080, 1080, 0.5, 0.5, 2);
  assert.deepEqual(a, S.cover(4000, 3000, 1080, 1080, 0.5, 0.5)); assert.equal(b.sw, 1500); assert.equal(b.sx, 1250);
  const edge = S.coverZoom(4000, 3000, 1080, 1080, 1, 1, 3); assert.ok(Math.abs(edge.sx + edge.sw - 4000) < 1e-9 && Math.abs(edge.sy + edge.sh - 3000) < 1e-9);
  assert.deepEqual(S.customPreset('Shop banner', 1920, 600), { id: 'custom-shop-banner-1920x600', group: 'Custom', name: 'Shop banner', w: 1920, h: 600, custom: true });
  assert.match(S.customPreset('x', 5, 600).error, /16/); assert.match(S.customPreset('x', 9000, 600).error, /8000/);
  assert.deepEqual(S.groups().slice(0, 3), ['Instagram', 'WhatsApp', 'Facebook']);
  assert.equal(S.fileNameAs('Logo.png', S.PRESETS[0], 'image/png'), 'Logo-ig-square-1080x1080.png');
});
