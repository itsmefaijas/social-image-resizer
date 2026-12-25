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
  return { PRESETS: PRESETS, cover: cover, contain: contain, lowRes: lowRes, fileName: fileName, ratio: ratio };
});
