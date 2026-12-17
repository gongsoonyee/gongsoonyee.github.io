(function () {
  'use strict';

  var form = document.querySelector('form.site-search');
  if (!form) return;
  var input = form.querySelector('input[name="q"]');
  var results = document.querySelector('.site-search-results');
  var hideTargets = form.dataset.hide ? [].slice.call(document.querySelectorAll(form.dataset.hide)) : [];
  var engine = null;
  var timer = null;
  var lastTerm = '';

  function loadEngine() {
    if (engine) return engine;
    engine = new Promise(function (resolve, reject) {
      if (window.idx && window.documents) { resolve(); return; }
      var script = document.createElement('script');
      script.src = form.dataset.engine;
      script.onload = function () { resolve(); };
      script.onerror = function () { engine = null; reject(new Error('search engine failed to load')); };
      document.head.appendChild(script);
    });
    return engine;
  }

  function pathOf(url) {
    try { return new URL(url, window.location.href).pathname; } catch (e) { return url; }
  }

  // Existing post rows on this page (with thumbnails), keyed by path.
  var rowsByPath = null;
  function pageRows() {
    if (rowsByPath) return rowsByPath;
    rowsByPath = {};
    [].slice.call(document.querySelectorAll('a.home-row')).forEach(function (row) {
      if (results.contains(row)) return;
      var key = pathOf(row.getAttribute('href'));
      if (!rowsByPath[key]) rowsByPath[key] = row;
    });
    return rowsByPath;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function shortDate(value) {
    var m = String(value || '').match(/(\d{4})년 (\d{1,2})월 (\d{1,2})일/);
    return m ? m[1] + '.' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2) : String(value || '');
  }

  function builtRow(doc) {
    var row = el('a', 'home-row');
    row.href = pathOf(doc.url);
    var thumb = el('span', 'home-row-thumb');
    var image = String(doc.image || '');
    if (image && image.indexOf('data:') !== 0) {
      var img = el('img');
      img.alt = '';
      img.src = /^(https?:)?\/\//.test(image) || image.charAt(0) === '/' ? image : '/' + image;
      thumb.appendChild(img);
    } else {
      var cover = el('div', 'text-cover');
      cover.appendChild(el('span', null, doc.title));
      thumb.appendChild(cover);
    }
    var text = el('span', 'home-row-text');
    text.appendChild(el('span', 'home-row-title', doc.title));
    var excerpt = el('span', 'home-row-excerpt');
    excerpt.appendChild(el('time', 'home-row-date', shortDate(doc.date)));
    excerpt.appendChild(document.createTextNode(String(doc.body || '').replace(/\s+/g, ' ').replace(/^\d{4}년 \d{1,2}월 \d{1,2}일 · @\S+\s*/, '').slice(0, 160)));
    text.appendChild(excerpt);
    row.appendChild(thumb);
    row.appendChild(text);
    return row;
  }

  function setSearching(on) {
    hideTargets.forEach(function (node) { node.classList.toggle('site-search-hide', on); });
    results.hidden = !on;
  }

  function render(term, hits) {
    results.replaceChildren();
    var count = el('p', 'site-search-count');
    count.textContent = '“' + term + '” · ' + (hits.length ? hits.length + '개의 글' : '일치하는 글이 없습니다');
    var clear = el('button', 'site-search-clear', '검색 지우기');
    clear.type = 'button';
    clear.addEventListener('click', function () { input.value = ''; run(''); input.focus(); });
    var head = el('div', 'site-search-head');
    head.appendChild(count);
    head.appendChild(clear);
    results.appendChild(head);
    if (!hits.length) return;
    var list = el('div', 'row home-rows site-search-list');
    var rows = pageRows();
    hits.forEach(function (hit) {
      var doc = window.documents[hit.ref];
      var existing = rows[pathOf(doc.url)];
      var row = existing ? existing.cloneNode(true) : builtRow(doc);
      var img = row.querySelector('img[loading="lazy"]');
      if (img) img.loading = 'eager';
      var col = el('div', 'col-lg-6 home-row-col');
      col.appendChild(row);
      list.appendChild(col);
    });
    results.appendChild(list);
  }

  function run(raw) {
    var term = String(raw || '').trim();
    lastTerm = term;
    if (!term) { setSearching(false); results.replaceChildren(); return; }
    setSearching(true);
    if (!(window.idx && window.documents)) {
      results.replaceChildren(el('p', 'site-search-count', '검색 준비 중…'));
    }
    loadEngine().then(function () {
      if (term !== lastTerm) return;
      render(term, window.idx.search(term));
    }).catch(function () {
      results.replaceChildren(el('p', 'site-search-count', '검색을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'));
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearTimeout(timer);
    run(input.value);
  });
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { run(input.value); }, 200);
  });
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && input.value) { input.value = ''; run(''); }
  });
  input.addEventListener('focus', function () { loadEngine().catch(function () {}); }, { once: true });
})();
