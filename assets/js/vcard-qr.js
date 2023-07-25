(function () {
  'use strict';
  var root = document.getElementById('vcard-qr');
  if (!root) return;
  var V = window.VCardEngine, Q = window.QrEngine;
  var status = document.getElementById('vcard-status');
  if (!V || !Q) { status.textContent = '도구를 불러오지 못했어요. 페이지를 새로고침해 주세요.'; return; }

  var form = document.getElementById('vcard-form');
  var ecc = document.getElementById('vcard-ecc');
  var canvas = document.getElementById('vcard-canvas');
  var source = document.getElementById('vcard-source');
  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-download]'));
  var storageKey = 'gongsoonyee:vcard-qr:v1';
  var current = null;

  try {
    var saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      V.FIELDS.forEach(function (key) { if (typeof saved[key] === 'string' && form.elements[key]) form.elements[key].value = saved[key]; });
      if (['L', 'M', 'Q', 'H'].indexOf(saved.ecc) !== -1) ecc.value = saved.ecc;
    }
  } catch (error) { /* storage unavailable or corrupt: start empty */ }

  function values() {
    var out = {};
    V.FIELDS.forEach(function (key) { out[key] = form.elements[key].value; });
    return out;
  }

  function draw(qr) {
    var border = 4, scale = 8, dim = (qr.size + border * 2) * scale;
    canvas.width = dim; canvas.height = dim;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = '#000';
    qr.modules.forEach(function (row, y) {
      row.forEach(function (dark, x) { if (dark) ctx.fillRect((x + border) * scale, (y + border) * scale, scale, scale); });
    });
  }

  function update() {
    var fields = values();
    try { localStorage.setItem(storageKey, JSON.stringify(Object.assign({ ecc: ecc.value }, fields))); } catch (error) { /* not saved */ }
    try {
      var text = V.buildVCard(fields);
      var qr = Q.encode(text, { ecc: ecc.value });
      current = { text: text, qr: qr, name: (fields.family + fields.given).trim() || 'contact' };
      draw(qr);
      canvas.hidden = false;
      source.value = text;
      status.textContent = 'QR 버전 ' + qr.version + ' · ' + qr.size + '×' + qr.size + ' · ' + Q.utf8Bytes(text).length + '바이트' + (qr.eci ? ' · UTF-8 표시 포함' : '');
    } catch (error) {
      current = null;
      canvas.hidden = true;
      source.value = '';
      status.textContent = error.message;
    }
    buttons.forEach(function (button) { button.disabled = !current; });
  }

  function save(blob, filename) {
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      if (!current) return;
      var base = current.name.replace(/[\\/:*?"<>|\s]+/g, '_');
      var kind = button.dataset.download;
      if (kind === 'png') canvas.toBlob(function (blob) { if (blob) save(blob, base + '-vcard-qr.png'); }, 'image/png');
      else if (kind === 'svg') save(new Blob([Q.toSvg(current.qr)], { type: 'image/svg+xml' }), base + '-vcard-qr.svg');
      else save(new Blob([current.text], { type: 'text/vcard;charset=utf-8' }), base + '.vcf');
    });
  });

  form.addEventListener('input', update);
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  ecc.addEventListener('change', update);
  document.getElementById('vcard-clear').addEventListener('click', function () {
    form.reset();
    try { localStorage.removeItem(storageKey); } catch (error) { /* ignore */ }
    update();
  });
  update();
})();
