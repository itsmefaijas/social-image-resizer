/* Social image sizes + crop maths. Browser: window.Sizes. Node: require('./sizes.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Sizes = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PRESETS = [
    { id: 'ig-square', group: 'Instagram', name: 'Post square', w: 1080, h: 1080 },
    { id: 'ig-portrait', group: 'Instagram', name: 'Post portrait 4:5', w: 1080, h: 1350 },
    { id: 'ig-story', group: 'Instagram', name: 'Story / Reel 9:16', w: 1080, h: 1920 },
    { id: 'wa-status', group: 'WhatsApp', name: 'Status', w: 1080, h: 1920 },
    { id: 'wa-profile', group: 'WhatsApp', name: 'Profile photo', w: 640, h: 640 },
    { id: 'fb-post', group: 'Facebook', name: 'Link / post image', w: 1200, h: 630 },
    { id: 'fb-cover', group: 'Facebook', name: 'Page cover', w: 1640, h: 624 },
    { id: 'x-post', group: 'X (Twitter)', name: 'Post image 16:9', w: 1600, h: 900 },
    { id: 'x-header', group: 'X (Twitter)', name: 'Header', w: 1500, h: 500 },
    { id: 'li-post', group: 'LinkedIn', name: 'Post image', w: 1200, h: 627 },
    { id: 'li-banner', group: 'LinkedIn', name: 'Profile banner', w: 1584, h: 396 },
    { id: 'yt-thumb', group: 'YouTube', name: 'Thumbnail', w: 1280, h: 720 },
    { id: 'yt-banner', group: 'YouTube', name: 'Channel banner', w: 2560, h: 1440 },
    { id: 'tt-video', group: 'TikTok', name: 'Cover 9:16', w: 1080, h: 1920 },
    { id: 'pin', group: 'Pinterest', name: 'Pin 2:3', w: 1000, h: 1500 },
    { id: 'gbp-cover', group: 'Google Business', name: 'Cover photo', w: 1080, h: 608 }
  ];
  /** source rectangle to crop so it covers dst exactly; fx,fy = focal point 0..1 */
  function cover(sw, sh, dw, dh, fx, fy) {
    fx = fx == null ? 0.5 : fx; fy = fy == null ? 0.5 : fy;
    var scale = Math.max(dw / sw, dh / sh), cw = dw / scale, ch = dh / scale;
    var x = Math.min(Math.max(fx * sw - cw / 2, 0), sw - cw), y = Math.min(Math.max(fy * sh - ch / 2, 0), sh - ch);
    return { sx: x, sy: y, sw: cw, sh: ch };
  }
  /** destination rectangle to fit the whole image inside dst (letterbox) */
  function contain(sw, sh, dw, dh) {
    var scale = Math.min(dw / sw, dh / sh), w = sw * scale, h = sh * scale;
    return { dx: (dw - w) / 2, dy: (dh - h) / 2, dw: w, dh: h };
  }
  function lowRes(sw, sh, p) { return sw < p.w * 0.75 || sh < p.h * 0.75; }
  function fileName(base, p) { return String(base || 'image').replace(/\.[^.]+$/, '').replace(/[^\w\u0600-\u06FF\u0D00-\u0D7F-]+/g, '-') + '-' + p.id + '-' + p.w + 'x' + p.h + '.jpg'; }
  function ratio(w, h) { function g(a, b) { return b ? g(b, a % b) : a; } var d = g(w, h); return w / d + ':' + h / d; }

  /** Areas the app covers with buttons or crops away, as fractions of the image (approximate, 2026). */
  var SAFE = {
    'ig-story': { top: 0.13, bottom: 0.18, note: 'Profile name at the top, reply bar at the bottom' },
    'wa-status': { top: 0.1, bottom: 0.12, note: 'Name and time at the top, reply bar at the bottom' },
    'tt-video': { top: 0.08, bottom: 0.22, right: 0.15, note: 'Caption at the bottom, buttons on the right' },
    'ig-portrait': { note: 'The grid shows the middle 3:4, so keep the subject centred', top: 0.0625, bottom: 0.0625 },
    'wa-profile': { circle: true, note: 'Shown as a circle' },
    'yt-thumb': { bottom: 0.12, right: 0.18, corner: true, note: 'Video length sits in the bottom-right corner' },
    'yt-banner': { top: 0.353, bottom: 0.353, left: 0.198, right: 0.198, note: 'Only the middle 1546×423 shows on every device' },
    'fb-cover': { top: 0, bottom: 0, left: 0.11, right: 0.11, note: 'Phones crop the sides' },
    'x-header': { bottom: 0.35, left: 0.05, right: 0.65, corner: true, note: 'Profile photo covers the bottom-left' },
    'li-banner': { bottom: 0.4, left: 0.05, right: 0.7, corner: true, note: 'Profile photo covers the bottom-left' }
  };
  /** The rectangle that stays clear, in pixels of a preset. corner=true means only that corner is covered. */
  function safeRect(p) {
    var s = SAFE[p.id]; if (!s) return null;
    if (s.circle) return { circle: true, cx: p.w / 2, cy: p.h / 2, r: Math.min(p.w, p.h) / 2, note: s.note };
    if (s.corner) {
      var x1 = s.right > 0.5 ? 0 : p.w * (1 - s.right), x2 = s.right > 0.5 ? p.w * (1 - s.right) : p.w;
      if (s.left && s.right > 0.5) { x1 = p.w * s.left; x2 = p.w * (1 - s.right); }
      return { corner: true, x: Math.round(x1), y: Math.round(p.h * (1 - s.bottom)), w: Math.round(x2 - x1), h: Math.round(p.h * s.bottom), note: s.note };
    }
    var l = (s.left || 0) * p.w, t = (s.top || 0) * p.h;
    return { x: Math.round(l), y: Math.round(t), w: Math.round(p.w - l - (s.right || 0) * p.w), h: Math.round(p.h - t - (s.bottom || 0) * p.h), note: s.note };
  }
  /** cover() with zoom: 1 = as tight as needed, 2 = twice as close. */
  function coverZoom(sw, sh, dw, dh, fx, fy, zoom) {
    var z = Math.max(1, Number(zoom) || 1), c = cover(sw, sh, dw, dh, fx, fy);
    if (z === 1) return c;
    var cw = c.sw / z, ch = c.sh / z; fx = fx == null ? 0.5 : fx; fy = fy == null ? 0.5 : fy;
    return { sx: Math.min(Math.max(fx * sw - cw / 2, 0), sw - cw), sy: Math.min(Math.max(fy * sh - ch / 2, 0), sh - ch), sw: cw, sh: ch };
  }
  /** Check a custom size; returns a preset or an error. */
  function customPreset(name, w, h) {
    w = Math.round(Number(w)); h = Math.round(Number(h)); var nm = String(name || '').trim() || (w + 'x' + h);
    if (!(w >= 16 && h >= 16)) return { error: 'Width and height must be at least 16 px.' };
    if (w > 8000 || h > 8000) return { error: 'Keep each side at 8000 px or less.' };
    return { id: 'custom-' + nm.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + w + 'x' + h, group: 'Custom', name: nm, w: w, h: h, custom: true };
  }
  function groups(list) { var g = []; (list || PRESETS).forEach(function (p) { if (g.indexOf(p.group) < 0) g.push(p.group); }); return g; }
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  function fileNameAs(base, p, type) { return fileName(base, p).replace(/\.jpg$/, '.' + (EXT[type] || 'jpg')); }

  return { SAFE: SAFE, safeRect: safeRect, coverZoom: coverZoom, customPreset: customPreset, groups: groups, fileNameAs: fileNameAs, PRESETS: PRESETS, cover: cover, contain: contain, lowRes: lowRes, fileName: fileName, ratio: ratio };
});
