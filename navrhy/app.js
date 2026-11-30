(function () {
  'use strict';
  var S = window.SITE, B = S.boards;
  var nav = document.getElementById('nav'), main = document.getElementById('main');
  var notesEl = document.getElementById('notes'), side = document.getElementById('side');
  var PAGE_INFO = {
    web: 'Návrh novej homepage alocano.cz (desktop aj mobil) a varianty CTA tlačidla.',
    bonus: 'Testovacie 3. kolo loga: tri nové smery. Bonus na porovnanie, nie súčasť návrhu Krivka ani schválený štandard.',
    krivka: 'Brand element Krivka: pravidlá, logo z jednej línie, použitie na webe, v aplikácii, na sociálnych sieťach, v reklame a porovnanie s konkurenciou.'
  };
  var state = { zoom: 'fit', device: 'desktop' };
  try { var saved = JSON.parse(localStorage.getItem('alocano-view') || '{}'); if (saved.zoom) state.zoom = saved.zoom; } catch (e) {}
  function save() { try { localStorage.setItem('alocano-view', JSON.stringify({ zoom: state.zoom })); } catch (e) {} }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function byPage(p) { return B.filter(function (b) { return b.page === p; }); }
  function label(b) { return b.title.replace(/\s*\(.*\)\s*$/, ''); }

  /* ---------- navigácia ---------- */
  function renderNav(cur) {
    var h = '<ol><li><a class="ov" href="#/"' + (!cur ? ' aria-current="page"' : '') + '>Prehľad</a></li></ol>';
    S.pages.forEach(function (p) {
      h += '<h2>' + esc(p.name) + '</h2><ol>';
      byPage(p.id).forEach(function (b) {
        h += '<li><a href="#/b/' + b.id + '"' + (cur && cur.id === b.id ? ' aria-current="page"' : '') + '><span>' + esc(label(b)) + '</span>' +
          (b.interactive ? '<span class="dot" title="Interaktívne">Play</span>' : '') + '</a></li>';
      });
      h += '</ol>';
    });
    nav.innerHTML = h;
    var page = cur ? cur.page : null;
    notesEl.innerHTML = S.notes.filter(function (n) { return n.kind !== 'title1' && (!page || n.page === page); })
      .map(function (n) { return '<div class="note">' + esc(n.text) + '</div>'; }).join('');
  }

  /* ---------- prehľad ---------- */
  function curveSvg() {
    return '<svg viewBox="0 0 800 360" aria-hidden="true"><path d="M0 223 C128 223 192 310 304 295 S464 144 576 122 S720 79 800 22" fill="none" stroke="#6fb6ff" stroke-width="10" stroke-linecap="round" opacity=".85"/><circle cx="800" cy="22" r="18" fill="#d7f15a"/></svg>';
  }
  function renderOverview() {
    document.title = S.title;
    var inter = B.filter(function (b) { return b.interactive; }).length;
    var h = '<header class="hero">' + curveSvg() +
      '<h1 class="disp">Návrhy<br>web, logo, Krivka</h1>' +
      '<p>Interaktívna prezentácia z dizajnového plátna: nová homepage, CTA, logo a brand element Krivka. Klikni na artboard, prepínaj šípkami.</p><span class="draft">Pracovné návrhy · nie schválený štandard · platí brand manuál v1.1</span> <a class="draft dl" href="../#/stiahnut">Stiahnuť všetky PDF ↓</a>' +
      '<div class="stats"><div><b>' + B.length + '</b><span>artboardov</span></div><div><b>' + S.pages.length + '</b><span>časti</span></div><div><b>' + inter + '</b><span>interaktívne</span></div></div></header>';
    S.pages.forEach(function (p) {
      h += '<section class="section" aria-labelledby="s-' + p.id + '"><h2 class="disp" id="s-' + p.id + '">' + esc(p.name) + '</h2><p>' + esc(PAGE_INFO[p.id] || '') + '</p><div class="grid">';
      byPage(p.id).forEach(function (b) {
        h += '<a class="card" href="#/b/' + b.id + '"><div class="th" style="background-image:url(thumbs/' + b.id + '.jpg)"></div><div class="meta"><b>' + esc(label(b)) + '</b><small>' +
          (b.mobile ? '390 × 844 px' : b.fluid ? 'Responzívna stránka' : b.w + ' px') + (b.interactive ? ' <span class="dot">Interaktívne</span>' : '') + '</small></div></a>';
      });
      h += '</div></section>';
    });
    h += '<p class="foot">Návrh a podklady: Alocano · Statická verzia pre GitHub Pages, bez sledovania a cookies.</p>';
    main.innerHTML = h;
    renderNav(null);
    window.scrollTo(0, 0);
  }

  /* ---------- detail ---------- */
  var current = null, iframe = null, frame = null, measuredH = 0;
  function renderBoard(b) {
    current = b; measuredH = 0;
    document.title = label(b) + ' · Alocano';
    var i = B.indexOf(b), prev = B[i - 1], next = B[i + 1];
    var isHome = b.id === 'Main' || b.mobile;
    var pageName = (S.pages.filter(function (p) { return p.id === b.page; })[0] || {}).name || '';
    var h = '<div class="bar"><h1>' + esc(label(b)) + ' <small>' + esc(pageName) + '</small></h1>';
    if (isHome) h += '<div class="seg" role="group" aria-label="Zariadenie"><button data-dev="desktop" aria-pressed="' + (!b.mobile) + '">Desktop</button><button data-dev="mobile" aria-pressed="' + b.mobile + '">Mobil</button></div>';
    if (!b.mobile && !b.fluid) h += '<div class="seg" role="group" aria-label="Priblíženie"><button data-zoom="fit" aria-pressed="' + (state.zoom === 'fit') + '">Prispôsobiť</button><button data-zoom="1" aria-pressed="' + (state.zoom === '1') + '">100 %</button></div>';
    h += '<a class="btn" href="' + b.file + '" target="_blank" rel="noopener">Otvoriť samostatne ↗</a>';
    h += '<a class="btn lime" href="../downloads/pdf/artboardy/' + b.id + '.pdf" download>PDF ↓</a>';
    h += (prev ? '<a class="btn" href="#/b/' + prev.id + '" aria-label="Predchádzajúci">←</a>' : '') + (next ? '<a class="btn" href="#/b/' + next.id + '" aria-label="Ďalší">→</a>' : '') + '</div>';
    if (b.mobile) {
      h += '<div class="stage"><div class="phone"><iframe src="boards/Main.html" title="' + esc(label(b)) + '"></iframe></div></div><p class="hint">Scrolluj v telefóne. Tlačidlá, cenník aj FAQ fungujú.</p>';
    } else {
      h += '<div class="stage"><div class="frame' + (b.fluid ? ' fluid' : '') + '" id="frame"><iframe id="bf" src="' + b.file + '" title="' + esc(label(b)) + '" scrolling="no"></iframe></div></div>';
      if (b.interactive) h += '<p class="hint">Artboard je interaktívny: skús hover, prepínač Mesačne/Ročne a otázky v FAQ.</p>';
    }
    h += '<div class="pager">' + (prev ? '<a href="#/b/' + prev.id + '"><small>← Predchádzajúci</small>' + esc(label(prev)) + '</a>' : '') +
      (next ? '<a class="next" href="#/b/' + next.id + '"><small>Ďalší →</small>' + esc(label(next)) + '</a>' : '') + '</div>';
    main.innerHTML = h;
    renderNav(b);
    frame = document.getElementById('frame'); iframe = document.getElementById('bf');
    if (iframe) {
      iframe.addEventListener('load', function () { try { iframe.contentWindow.addEventListener('keydown', onKey); } catch (e) {} measure(); setTimeout(measure, 600); setTimeout(measure, 2000); });
      layout();
    }
    window.scrollTo(0, 0);
  }
  function measure() {
    try {
      var d = iframe.contentDocument;
      if (current.fluid) { measuredH = 0; layout(); measuredH = d.documentElement.scrollHeight; }
      else measuredH = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight);
    } catch (e) { measuredH = 0; } /* file:// – použije sa výška z plátna */
    layout();
  }
  function layout() {
    if (!iframe || !current) return;
    var b = current, h = measuredH || b.h;
    if (b.fluid) { iframe.style.height = h + 'px'; return; }
    var avail = frame.parentNode.clientWidth - 40;
    var s = state.zoom === 'fit' ? Math.min(1, avail / b.w) : 1;
    iframe.style.width = b.w + 'px'; iframe.style.height = h + 'px';
    iframe.style.transform = 'scale(' + s + ')';
    frame.style.width = Math.round(b.w * s) + 'px'; frame.style.height = Math.round(h * s) + 'px';
    frame.parentNode.style.justifyContent = b.w * s > avail ? 'flex-start' : 'center';
    frame.parentNode.style.overflowX = b.w * s > avail ? 'auto' : '';
  }

  /* ---------- router a ovládanie ---------- */
  function route() {
    side.classList.remove('open');
    var m = location.hash.match(/^#\/b\/([\w-]+)/);
    var b = m && B.filter(function (x) { return x.id === m[1]; })[0];
    if (b) renderBoard(b); else { current = null; iframe = null; renderOverview(); }
  }
  main.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]'), d = e.target.closest('[data-dev]');
    if (z) { state.zoom = z.dataset.zoom; save(); renderBoard(current); }
    if (d) location.hash = '#/b/' + (d.dataset.dev === 'mobile' ? 'Mobile' : 'Main');
  });
  document.getElementById('menuBtn').addEventListener('click', function () {
    var o = side.classList.toggle('open'); this.setAttribute('aria-expanded', o);
  });
  function onKey(e) {
    if (e.target.closest && e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
    var i = current ? B.indexOf(current) : -1;
    if (e.key === 'ArrowRight' && B[i + 1]) location.hash = '#/b/' + B[i + 1].id;
    else if (e.key === 'ArrowLeft' && i > 0) location.hash = '#/b/' + B[i - 1].id;
    else if (e.key === 'ArrowLeft' && i === 0) location.hash = '#/';
    else if (e.key === 'Escape') location.hash = '#/';
    else if ((e.key === 'f' || e.key === 'F') && current) { state.zoom = 'fit'; save(); renderBoard(current); }
    else if (e.key === '1' && current) { state.zoom = '1'; save(); renderBoard(current); }
    else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', layout);
  window.addEventListener('hashchange', route);
  route();
})();
