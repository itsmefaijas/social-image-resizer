(function () {
  'use strict';
  var S = window.Sizes, $ = function (id) { return document.getElementById(id); }, img = null, name = 'photo', fx = 0.5, fy = 0.5, KEY = 'social-resizer-sel';
  var sel = {}; try { sel = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var custom = []; try { custom = JSON.parse(localStorage.getItem(KEY + '-custom')) || []; } catch (e) {}
  if (!Object.keys(sel).length) ['ig-square', 'ig-portrait', 'ig-story', 'wa-status', 'fb-post', 'yt-thumb'].forEach(function (k) { sel[k] = true; });
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all() { return S.PRESETS.concat(custom); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(sel)); localStorage.setItem(KEY + '-custom', JSON.stringify(custom)); } catch (e) {} }
  function list() {
    var box = $('presets'); box.textContent = '';
    all().forEach(function (p) {
      var lab = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!sel[p.id]; c.dataset.id = p.id;
      c.onchange = function () { sel[p.id] = c.checked; save(); render(); };
      lab.appendChild(c); lab.appendChild(document.createTextNode(' ' + p.group + ' · ' + p.name + ' (' + p.w + '×' + p.h + ')'));
      if (p.custom) { var x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + p.name); x.onclick = function (e) { e.preventDefault(); custom = custom.filter(function (q) { return q.id !== p.id; }); delete sel[p.id]; save(); list(); render(); }; lab.appendChild(x); }
      box.appendChild(lab);
    });
    var g = $('groups'); g.textContent = '';
    S.groups(all()).forEach(function (name) { var b = el('button', 'chip', name); b.type = 'button'; b.onclick = function () { var ps = all().filter(function (p) { return p.group === name; }), on = !ps.every(function (p) { return sel[p.id]; }); ps.forEach(function (p) { sel[p.id] = on; }); save(); list(); render(); }; g.appendChild(b); });
  }
  function draw(cv, p, overlay) {
    var ctx = cv.getContext('2d'), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, m = $('mode').value;
    cv.width = p.w; cv.height = p.h; if (!ctx) return;
    if (m === 'cover') { var r = S.coverZoom(w, h, p.w, p.h, fx, fy, +$('zoom').value); ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, p.w, p.h); }
    else {
      if (m === 'blur') { var b = S.cover(w, h, p.w, p.h, 0.5, 0.5); ctx.filter = 'blur(30px) brightness(0.8)'; ctx.drawImage(img, b.sx, b.sy, b.sw, b.sh, -40, -40, p.w + 80, p.h + 80); ctx.filter = 'none'; }
      else { ctx.fillStyle = $('bg').value; ctx.fillRect(0, 0, p.w, p.h); }
      var c = S.contain(w, h, p.w, p.h); ctx.drawImage(img, c.dx, c.dy, c.dw, c.dh);
    }
    if (overlay) { var s = S.safeRect(p); if (s) shade(ctx, p, s); }
  }
  function shade(ctx, p, s) {
    ctx.save(); ctx.fillStyle = 'rgba(220,40,40,0.35)';
    if (s.circle) { ctx.beginPath(); ctx.rect(0, 0, p.w, p.h); ctx.arc(s.cx, s.cy, s.r, 0, Math.PI * 2, true); ctx.fill('evenodd'); }
    else if (s.corner) ctx.fillRect(s.x, s.y, s.w, s.h);
    else { ctx.fillRect(0, 0, p.w, s.y); ctx.fillRect(0, s.y + s.h, p.w, p.h - s.y - s.h); ctx.fillRect(0, s.y, s.x, s.h); ctx.fillRect(s.x + s.w, s.y, p.w - s.x - s.w, s.h); }
    ctx.restore();
  }
  function type() { return $('fmt').value; }
  function blobOf(p) { return new Promise(function (res) { var cv = el('canvas'); draw(cv, p, false); cv.toBlob(function (b) { res(b); }, type(), +$('q').value); }); }
  function render() {
    var grid = $('grid'); grid.textContent = ''; if (!img) return;
    var chosen = all().filter(function (p) { return sel[p.id]; }), show = $('safe').checked;
    chosen.forEach(function (p) {
      var fig = el('figure'), cv = el('canvas'); cv.dataset.id = p.id; draw(cv, p, show);
      cv.title = 'Click to download this size'; cv.onclick = function () { blobOf(p).then(function (b) { var a = el('a'); a.href = URL.createObjectURL(b); a.download = S.fileNameAs(name, p, type()); a.click(); }); };
      fig.appendChild(cv); fig.appendChild(el('figcaption', null, p.group + ' ' + p.name + ' · ' + p.w + '×' + p.h + ' (' + S.ratio(p.w, p.h) + ')'));
      var s = S.safeRect(p); if (show && s) fig.appendChild(el('div', 'note', 'Red: ' + s.note.toLowerCase() + '.'));
      if (S.lowRes(img.naturalWidth || img.width, img.naturalHeight || img.height, p)) fig.appendChild(el('div', 'warn', 'Photo is small for this size; it may look soft.'));
      grid.appendChild(fig);
    });
    $('zip').disabled = !chosen.length; $('status').textContent = chosen.length + ' size(s) · click a preview to download just that one';
  }
  function load(file) {
    if (!file || !/^image\//.test(file.type)) return;
    name = file.name; var i = new Image();
    i.onload = function () { img = i; fx = fy = 0.5; $('src').src = i.src; $('focusBox').hidden = false; dot(); render(); };
    i.src = URL.createObjectURL(file);
  }
  function dot() { $('dot').style.left = fx * 100 + '%'; $('dot').style.top = fy * 100 + '%'; }
  $('focus').addEventListener('click', function (e) { var r = $('src').getBoundingClientRect(); if (!r.width) return; fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); dot(); render(); });
  $('file').addEventListener('change', function () { load($('file').files[0]); });
  $('drop').addEventListener('dragover', function (e) { e.preventDefault(); });
  $('drop').addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer) load(e.dataTransfer.files[0]); });
  document.addEventListener('paste', function (e) { var it = Array.prototype.filter.call((e.clipboardData && e.clipboardData.items) || [], function (x) { return x.kind === 'file'; })[0]; if (it) load(it.getAsFile()); });
  ['mode', 'bg', 'zoom', 'safe', 'fmt'].forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('zoom').addEventListener('input', function () { $('zoomOut').textContent = Number($('zoom').value).toFixed(1) + '×'; });
  $('mode').addEventListener('change', function () { $('zoomWrap').hidden = $('mode').value !== 'cover'; });
  $('all').onclick = function () { all().forEach(function (p) { sel[p.id] = true; }); save(); list(); render(); };
  $('none').onclick = function () { sel = {}; save(); list(); render(); };
  $('addSize').onclick = function () {
    var p = S.customPreset($('cName').value, $('cW').value, $('cH').value);
    if (p.error) { $('cMsg').textContent = p.error; return; }
    if (!custom.some(function (q) { return q.id === p.id; })) custom.push(p); sel[p.id] = true; save(); list(); render(); $('cMsg').textContent = 'Added ' + p.name + '.';
  };
  $('zip').onclick = function () {
    var chosen = all().filter(function (p) { return sel[p.id]; }); $('status').textContent = 'Preparing…';
    Promise.all(chosen.map(function (p) { return blobOf(p).then(function (b) { return b.arrayBuffer(); }).then(function (a) { return { name: S.fileNameAs(name, p, type()), data: new Uint8Array(a) }; }); }))
      .then(function (files) { var a = el('a'); a.href = URL.createObjectURL(new Blob([window.Zip.zip(files)], { type: 'application/zip' })); a.download = 'social-sizes.zip'; a.click(); $('status').textContent = files.length + ' images in social-sizes.zip'; });
  };
  list();
})();
