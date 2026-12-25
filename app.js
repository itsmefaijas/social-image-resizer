(function () {
  'use strict';
  var S = window.Sizes, $ = function (id) { return document.getElementById(id); }, img = null, name = 'photo', fx = 0.5, fy = 0.5, KEY = 'social-resizer-sel';
  var sel = {}; try { sel = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  if (!Object.keys(sel).length) ['ig-square', 'ig-portrait', 'ig-story', 'wa-status', 'fb-post', 'yt-thumb'].forEach(function (k) { sel[k] = true; });
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  S.PRESETS.forEach(function (p) {
    var lab = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!sel[p.id]; c.dataset.id = p.id;
    c.onchange = function () { sel[p.id] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(sel)); } catch (e) {} render(); };
    lab.appendChild(c); lab.appendChild(document.createTextNode(' ' + p.group + ' · ' + p.name + ' (' + p.w + '×' + p.h + ')')); $('presets').appendChild(lab);
  });
  function draw(cv, p) {
    var ctx = cv.getContext('2d'), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, m = $('mode').value;
    cv.width = p.w; cv.height = p.h;
    if (m === 'cover') { var r = S.cover(w, h, p.w, p.h, fx, fy); ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, p.w, p.h); return; }
    if (m === 'blur') { var b = S.cover(w, h, p.w, p.h, 0.5, 0.5); ctx.filter = 'blur(30px) brightness(0.8)'; ctx.drawImage(img, b.sx, b.sy, b.sw, b.sh, -40, -40, p.w + 80, p.h + 80); ctx.filter = 'none'; }
    else { ctx.fillStyle = $('bg').value; ctx.fillRect(0, 0, p.w, p.h); }
    var c = S.contain(w, h, p.w, p.h); ctx.drawImage(img, c.dx, c.dy, c.dw, c.dh);
  }
  function render() {
    var grid = $('grid'); grid.textContent = ''; if (!img) return;
    var chosen = S.PRESETS.filter(function (p) { return sel[p.id]; });
    chosen.forEach(function (p) {
      var fig = el('figure'), cv = el('canvas'); cv.dataset.id = p.id; draw(cv, p);
      fig.appendChild(cv); fig.appendChild(el('figcaption', null, p.group + ' ' + p.name + ' · ' + p.w + '×' + p.h + ' (' + S.ratio(p.w, p.h) + ')'));
      if (S.lowRes(img.naturalWidth || img.width, img.naturalHeight || img.height, p)) fig.appendChild(el('div', 'warn', 'Photo is small for this size; it may look soft.'));
      grid.appendChild(fig);
    });
    $('zip').disabled = !chosen.length; $('status').textContent = chosen.length + ' size(s)';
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
  ['mode', 'bg'].forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('all').onclick = function () { S.PRESETS.forEach(function (p) { sel[p.id] = true; }); Array.prototype.forEach.call($('presets').querySelectorAll('input'), function (c) { c.checked = true; }); render(); };
  $('none').onclick = function () { sel = {}; Array.prototype.forEach.call($('presets').querySelectorAll('input'), function (c) { c.checked = false; }); render(); };
  $('zip').onclick = function () {
    var cvs = Array.prototype.slice.call($('grid').querySelectorAll('canvas')); $('status').textContent = 'Preparing…';
    Promise.all(cvs.map(function (cv) { var p = S.PRESETS.filter(function (x) { return x.id === cv.dataset.id; })[0]; return new Promise(function (res) { cv.toBlob(function (b) { b.arrayBuffer().then(function (a) { res({ name: S.fileName(name, p), data: new Uint8Array(a) }); }); }, 'image/jpeg', +$('q').value); }); }))
      .then(function (files) { var a = el('a'); a.href = URL.createObjectURL(new Blob([window.Zip.zip(files)], { type: 'application/zip' })); a.download = 'social-sizes.zip'; a.click(); $('status').textContent = files.length + ' images in social-sizes.zip'; });
  };
})();
