(function () {
  'use strict';
  var S = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CAT = {}; S.cats.forEach(function (c, i) { c.i = i; CAT[c.id] = c; });
  var E = S.entries, ORDER = S.order.filter(function (x) { return x !== 'home'; });
  var home = $('#home'), dyn = $('#dyn'), pbar = $('#pbar'), pager = $('#pager'), sb = $('#sb'), scrim = $('#scrim');
  var arts = $$('article[data-page]');
  var cv = function (c) { return '--c:' + c.c + ';--d:' + c.d; };
  var cnum = function (c) { return c.icon || c.num; };
  var cur = null;

  /* ---------- menu ---------- */
  function openCat(id, only) {
    $$('.ncat').forEach(function (n) {
      var on = n.dataset.cat === id || (!only && n.classList.contains('open'));
      if (only) on = n.dataset.cat === id;
      n.classList.toggle('open', on); $('.nt', n).setAttribute('aria-expanded', on);
    });
  }
  $$('.nt').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.closest('.ncat'), on = !n.classList.contains('open');
      n.classList.toggle('open', on); b.setAttribute('aria-expanded', on);
    });
  });
  function markNav(id) {
    $$('.ncat ol a').forEach(function (a) { if (a.dataset.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var a = $('.ncat ol a[aria-current]'); if (a) setTimeout(function () { a.scrollIntoView({ block: 'nearest' }); }, 30);
  }
  function drawer(on) { sb.classList.toggle('open', on); scrim.classList.toggle('on', on); $('#mb').setAttribute('aria-expanded', on); }
  $('#mb').addEventListener('click', function () { drawer(!sb.classList.contains('open')); });
  scrim.addEventListener('click', function () { drawer(false); });

  /* ---------- horná lišta a stránkovanie ---------- */
  function crumb(c, title) {
    var href = c.id === 'uvod' ? '#/' : '#/c/' + c.id;
    return '<div class="crumb" style="' + cv(c) + '"><a class="cc" href="' + href + '"><i>' + cnum(c) + '</i>' + esc(c.name) + '</a>' + (title ? (title === c.name ? '' : '<span class="sep">›</span>') + '<b>' + esc(title) + '</b>' : '') + '</div>';
  }
  function navBtns(id) {
    var i = ORDER.indexOf(id), p = ORDER[i - 1], n = ORDER[i + 1];
    return '<button class="btn hide-m" data-open-search>Hľadať <kbd>/</kbd></button>' +
      (p ? '<a class="btn ic" href="#/' + p + '" aria-label="Predchádzajúca">←</a>' : '<a class="btn ic" href="#/" aria-label="Úvod">←</a>') +
      (n ? '<a class="btn ic" href="#/' + n + '" aria-label="Ďalšia">→</a>' : '');
  }
  function setBar(c, title, actions, id) { pbar.hidden = false; pbar.innerHTML = crumb(c, title) + (actions || '') + navBtns(id); }
  function setPager(id) {
    var i = ORDER.indexOf(id), p = E[ORDER[i - 1]], n = E[ORDER[i + 1]], me = E[id];
    var lab = function (e, dir) {
      var c = CAT[e.cat], other = e.cat !== me.cat;
      return '<small>' + (dir < 0 ? '← ' : '') + (other ? (dir < 0 ? 'Predchádzajúca kapitola' : 'Ďalšia kapitola') : (dir < 0 ? 'Predchádzajúca' : 'Ďalšia')) + ' · <i style="' + cv(c) + '">' + cnum(c) + ' ' + esc(c.name) + '</i>' + (dir > 0 ? ' →' : '') + '</small>' + esc(e.title);
    };
    pager.hidden = false;
    pager.innerHTML = (p ? '<a href="#/' + p.id + '">' + lab(p, -1) + '</a>' : '<span></span>') + (n ? '<a class="nx" href="#/' + n.id + '">' + lab(n, 1) + '</a>' : '');
  }

  /* ---------- prehľad kapitoly ---------- */
  function renderCat(c) {
    var items = c.items.map(function (id) { return E[id]; });
    var h = '<div class="cov" style="' + cv(c) + '"><div class="covh"><span class="cn' + (c.num === 'B' ? ' bon' : '') + '">' + cnum(c) + '</span><h1 class="disp">' + esc(c.name) + (c.draft ? '<span class="dtag">Pracovný návrh</span>' : '') + '</h1><p>' + esc(c.desc) + '</p><div class="acts">' +
      '<a class="alo-btn" href="#/' + items[0].id + '">Začať: ' + esc(items[0].title) + ' →</a>' +
      (c.pdf ? '<a class="alo-ghost inv" href="downloads/pdf/' + c.pdf + '" download>PDF kapitoly ↓</a>' : '') + '</div></div>';
    if (c.note) h += '<div class="cnote">' + esc(c.note) + '</div>';
    h += '<div class="cgrid">' + items.map(function (e, k) {
      if (e.type === 'board') {
        return '<a class="ccard" href="#/' + e.id + '"><div class="th" style="background-image:url(thumbs/' + e.id + '.jpg)"></div><div class="cb"><span class="ci">' + cnum(c) + '.' + (k + 1) + '</span><b>' + esc(e.title) + '</b><small>' + (e.mobile ? '390 × 844 px' : e.fluid ? 'responzívna stránka' : e.w + ' px') + (e.interactive ? ' <i>Interaktívne</i>' : '') + '</small></div></a>';
      }
      return '<a class="ccard" href="#/' + e.id + '"><div class="cb"><span class="ci">' + cnum(c) + '.' + (k + 1) + '</span><b>' + esc(e.title) + '</b><span>' + (S.leads[e.id] || '') + '</span></div></a>';
    }).join('') + '</div>';
    var nc = S.cats[c.i + 1];
    if (nc) h += '<a class="nextcat" href="' + (nc.id === 'uvod' ? '#/' : '#/c/' + nc.id) + '" style="' + cv(nc) + '"><span><small>Ďalšia kapitola</small><b>' + esc(nc.name) + '</b></span><i>' + cnum(nc) + '</i></a>';
    dyn.innerHTML = h + '</div>';
    setBar(c, '', '', c.items[0]);
    pbar.innerHTML = crumb(c, 'Prehľad kapitoly') + '<button class="btn hide-m" data-open-search>Hľadať <kbd>/</kbd></button>';
    document.title = c.name + ' · Alocano';
  }

  /* ---------- artboard ---------- */
  var state = { zoom: 'fit' }, iframe = null, frame = null, measuredH = 0, curB = null;
  try { var sv = JSON.parse(localStorage.getItem('alocano-view') || '{}'); if (sv.zoom) state.zoom = sv.zoom; } catch (e) {}
  function renderBoard(b) {
    var c = CAT[b.cat]; curB = b; measuredH = 0;
    var isHome = b.id === 'Main' || b.id === 'Mobile';
    var acts = '';
    if (isHome) acts += '<div class="seg" role="group" aria-label="Zariadenie"><button data-dev="Main" aria-pressed="' + (!b.mobile) + '">Desktop</button><button data-dev="Mobile" aria-pressed="' + b.mobile + '">Mobil</button></div>';
    if (!b.mobile && !b.fluid) acts += '<div class="seg hide-m" role="group" aria-label="Priblíženie"><button data-zoom="fit" aria-pressed="' + (state.zoom === 'fit') + '">Prispôsobiť</button><button data-zoom="1" aria-pressed="' + (state.zoom === '1') + '">100 %</button></div>';
    acts += '<a class="btn hide-m" href="' + b.file + '" target="_blank" rel="noopener">Otvoriť samostatne ↗</a><a class="btn lime" href="' + b.pdf + '" download>PDF ↓</a>';
    setBar(c, b.title, acts, b.id);
    var info = '<div class="binfo" style="' + cv(c) + '"><span class="tag dr">' + (c.num === 'B' ? 'Bonus · test' : 'Pracovný návrh') + '</span>' + (b.interactive ? '<span class="tag">Interaktívne</span>' : '') +
      '<span class="tag">' + (b.mobile ? '390 × 844 px' : b.fluid ? 'responzívna stránka' : b.w + ' px') + '</span><p>' + esc(b.full) + '</p>' +
      (c.note && isHome ? '<details><summary>Čo sa zmenilo oproti alocano.cz</summary><p>' + esc(c.note) + '</p></details>' : '') + '</div>';
    var st = b.mobile
      ? '<div class="stage"><div class="phone"><iframe src="boards/Main.html" title="' + esc(b.title) + '"></iframe></div></div>'
      : '<div class="stage"><div class="frame' + (b.fluid ? ' fluid' : '') + '" id="frame"><iframe id="bf" src="' + b.file + '" title="' + esc(b.title) + '" scrolling="no"></iframe></div></div>';
    dyn.innerHTML = info + st + (b.interactive ? '<p class="muted" style="text-align:center;margin:-10px 0 0">Artboard je interaktívny: skús hover, prepínač Měsíčně / Ročně a otázky v FAQ.</p>' : '');
    frame = $('#frame'); iframe = $('#bf');
    var anyIf = $('iframe', dyn);
    anyIf.addEventListener('load', function () { try { anyIf.contentWindow.addEventListener('keydown', onKey); } catch (e) {} measure(); setTimeout(measure, 600); setTimeout(measure, 2000); });
    layout();
    document.title = b.title + ' · Alocano';
  }
  function measure() {
    if (!iframe) return;
    try {
      var d = iframe.contentDocument;
      if (curB.fluid) { measuredH = 0; layout(); }
      measuredH = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight);
    } catch (e) { measuredH = 0; }
    layout();
  }
  function layout() {
    if (!iframe || !frame || !curB) return;
    var b = curB, h = measuredH || b.h;
    if (b.fluid) { iframe.style.height = h + 'px'; return; }
    var avail = frame.parentNode.clientWidth - 48;
    var s = state.zoom === 'fit' ? Math.min(1, avail / b.w) : 1;
    iframe.style.width = b.w + 'px'; iframe.style.height = h + 'px'; iframe.style.transform = 'scale(' + s + ')';
    frame.style.width = Math.round(b.w * s) + 'px'; frame.style.height = Math.round(h * s) + 'px';
    frame.parentNode.style.justifyContent = b.w * s > avail ? 'flex-start' : 'center';
    frame.parentNode.style.overflowX = b.w * s > avail ? 'auto' : '';
  }
  window.addEventListener('resize', layout);
  pbar.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]'), d = e.target.closest('[data-dev]');
    if (z) { state.zoom = z.dataset.zoom; try { localStorage.setItem('alocano-view', JSON.stringify(state)); } catch (x) {} renderBoard(curB); }
    if (d) location.hash = '#/' + d.dataset.dev;
  });

  /* ---------- router ---------- */
  function route() {
    var h = location.hash, m;
    drawer(false); iframe = null; frame = null; curB = null;
    arts.forEach(function (a) { a.hidden = true; });
    home.hidden = true; dyn.innerHTML = ''; pager.hidden = true; pbar.hidden = true;
    if ((m = h.match(/^#\/c\/([\w-]+)/)) && CAT[m[1]]) {
      cur = { cat: m[1] }; openCat(m[1], true); markNav(null); renderCat(CAT[m[1]]);
    } else if ((m = h.match(/^#\/([\w-]+)/)) && E[m[1]]) {
      var e = E[m[1]]; cur = e; openCat(e.cat, true); markNav(e.id);
      if (e.type === 'board') renderBoard(e);
      else {
        var a = $('#p-' + e.id); a.hidden = false;
        setBar(CAT[e.cat], e.title, '', e.id);
        document.title = e.title + ' · Alocano';
      }
      setPager(e.id);
    } else {
      cur = null; home.hidden = false; openCat('uvod', true); markNav('home');
      document.title = 'Alocano · Platforma značky';
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* kotvy v rámci stránky (#dl-…) nemenia trasu */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var href = a.getAttribute('href');
    if (href.length > 1 && href.charAt(1) !== '/') { e.preventDefault(); var t = document.getElementById(href.slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  /* ---------- kopírovanie ---------- */
  var toast = $('#toast'), tt;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 1600); }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    copyText(b.dataset.copy).then(function () { say('Skopírované: ' + (b.dataset.copy.length > 40 ? b.dataset.copy.slice(0, 40) + '…' : b.dataset.copy)); });
  });

  /* ---------- vyhľadávanie ---------- */
  var sd = $('#search'), q = $('#q'), sres = $('#sres'), sel = 0;
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var index = [];
  arts.forEach(function (a) {
    var blocks = $$('h2,h3,p,li,td,figcaption,dd,.task b,.fn b,.fn span', a).map(function (el) { return el.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    index.push({ href: '#/' + a.dataset.page, title: a.dataset.title, cat: a.dataset.cat, kw: norm(a.dataset.kw + ' ' + a.dataset.title), blocks: blocks });
  });
  Object.keys(E).forEach(function (id) {
    var e = E[id]; if (e.type !== 'board') return;
    var blocks = e.text.match(/[^.!?]{3,200}[.!?]?/g) || [e.text];
    index.push({ href: '#/' + id, title: e.title, cat: e.cat, kw: norm(e.full + ' ' + CAT[e.cat].name + ' artboard návrh'), blocks: blocks.map(function (s) { return s.trim(); }) });
  });
  S.cats.forEach(function (c) { if (c.id !== 'uvod') index.push({ href: '#/c/' + c.id, title: (c.num && c.num !== 'B' ? c.num + ' · ' : '') + c.name, cat: c.id, kw: norm(c.name + ' kapitola ' + c.desc), blocks: [c.desc] }); });
  index.forEach(function (p) { p.nb = p.blocks.map(norm); });
  function openSearch() { sd.hidden = false; q.value = ''; render(''); setTimeout(function () { q.focus(); }, 10); }
  function closeSearch() { sd.hidden = true; }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-open-search]')) openSearch(); });
  sd.addEventListener('click', function (e) { if (e.target === sd) closeSearch(); });
  function hl(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var i = norm(text).indexOf(t);
      if (i > -1) { var o = text.substr(i, t.length); out = out.replace(esc(o), '<mark>' + esc(o) + '</mark>'); }
    });
    return out;
  }
  function render(v) {
    var terms = norm(v).split(/\s+/).filter(Boolean), hits;
    if (!terms.length) {
      hits = S.cats.filter(function (c) { return c.id !== 'uvod'; }).map(function (c) { return { p: index.filter(function (x) { return x.href === '#/c/' + c.id; })[0], snip: c.desc }; });
    } else {
      hits = index.map(function (p) {
        var score = 0, snip = '';
        terms.forEach(function (t) {
          if (norm(p.title).indexOf(t) > -1) score += 12;
          if (p.kw.indexOf(t) > -1) score += 6;
          for (var i = 0; i < p.nb.length; i++) if (p.nb[i].indexOf(t) > -1) { score += 1; if (!snip) snip = p.blocks[i]; }
        });
        var all = terms.every(function (t) { return p.kw.indexOf(t) > -1 || norm(p.title).indexOf(t) > -1 || p.nb.some(function (b) { return b.indexOf(t) > -1; }); });
        return { p: p, score: all ? score : 0, snip: snip || p.blocks[0] || '' };
      }).filter(function (h) { return h.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 14);
    }
    sel = 0;
    sres.innerHTML = hits.length ? hits.map(function (h, i) {
      var c = CAT[h.p.cat];
      return '<a href="' + h.p.href + '" role="option" class="' + (i === 0 ? 'sel' : '') + '" style="' + cv(c) + '"><small><i></i>' + esc((c.num && c.num !== 'B' ? c.num + ' ' : '') + c.name) + '</small><b>' + hl(h.p.title, terms) + '</b><span>' + hl(h.snip.slice(0, 160), terms) + '</span></a>';
    }).join('') : '<p class="empty">Nič som nenašiel. Skús iné slovo, napr. „logo“, „disclaimer“, „Instagram“, „Krivka“.</p>';
  }
  q.addEventListener('input', function () { render(q.value); });
  q.addEventListener('keydown', function (e) {
    var links = $$('a', sres);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!links.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach(function (l, i) { l.classList.toggle('sel', i === sel); }); links[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && links[sel]) { e.preventDefault(); location.hash = links[sel].getAttribute('href'); closeSearch(); flashTerm(q.value); }
  });
  sres.addEventListener('click', function (e) { if (e.target.closest('a')) { closeSearch(); flashTerm(q.value); } });
  function flashTerm(v) {
    var t = norm(v.trim().split(/\s+/)[0] || ''); if (t.length < 2) return;
    setTimeout(function () {
      var art = arts.filter(function (a) { return !a.hidden; })[0]; if (!art) return;
      var el = $$('h2,h3,p,li,td,figcaption,dd', art).filter(function (x) { return norm(x.textContent).indexOf(t) > -1; })[0];
      if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1300); }
    }, 80);
  }

  /* ---------- klávesy ---------- */
  function onKey(e) {
    var typing = e.target && e.target.closest && e.target.closest('input,textarea,select');
    if ((e.key === '/' && !typing) || (e.key && e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openSearch(); return; }
    if (e.key === 'Escape') { if (!sd.hidden) closeSearch(); else drawer(false); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey || !sd.hidden) return;
    var id = cur && cur.id, i = id ? ORDER.indexOf(id) : -1;
    if (cur && cur.cat && !cur.id) { var c = CAT[cur.cat]; i = ORDER.indexOf(c.items[0]) - 1; }
    if (e.key === 'ArrowRight' && ORDER[i + 1]) { location.hash = '#/' + ORDER[i + 1]; e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { location.hash = i > 0 ? '#/' + ORDER[i - 1] : '#/'; e.preventDefault(); }
  }
  document.addEventListener('keydown', onKey);

  /* ---------- kontrast ---------- */
  var fg = $('#cFg'), bg = $('#cBg'), cout = $('#cOut');
  if (fg) {
    S.colors.forEach(function (c) { fg.add(new Option(c.n + ' ' + c.h, c.h)); bg.add(new Option(c.n + ' ' + c.h, c.h)); });
    fg.value = '#0A1235'; bg.value = '#FFFFFF';
    var lum = function (h) { return [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); };
    var upd = function () {
      var a = lum(fg.value), b = lum(bg.value), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      var verdict = r >= 4.5 ? '<span class="pos">✓ Text aj malý (AA)</span>' : r >= 3 ? '<span style="color:#9a6a00">Len veľký text a ikony</span>' : '<span class="neg">✕ Nie na text</span>';
      cout.innerHTML = '<span class="sample" style="color:' + fg.value + ';background:' + bg.value + '">Aa 249 Kč</span><b>' + r.toFixed(1).replace('.', ',') + ' : 1</b>' + verdict;
    };
    fg.addEventListener('change', upd); bg.addEventListener('change', upd); upd();
  }

  /* ---------- checklist ---------- */
  var cl = $('#checklist');
  if (cl) {
    var boxes = $$('input', cl), KEY = 'alocano-checklist', saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    var prog = function () { var n = boxes.filter(function (b) { return b.checked; }).length; $('#ckProg').textContent = n + ' / 10' + (n === 10 ? ' · môžeš publikovať' : ''); try { localStorage.setItem(KEY, JSON.stringify(boxes.map(function (b) { return b.checked; }))); } catch (e) {} };
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; b.addEventListener('change', prog); });
    $('#ckReset').addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); prog(); });
    prog();
  }

  /* ---------- kontrola textu ---------- */
  var RULES = [
    { re: /\b(uživatel\w*|užívateľ\w*|klient\w*)\b/gi, lvl: 'bad', msg: 'Píšeme „investor, investoři“, nie „uživatel“ ani „klient“.' },
    { re: /\b(podhodnocen\w*|nadhodnocen\w*|podhodnoten\w*|nadhodnoten\w*|cílov\w* cen\w*|cieľov\w* cen\w*)/gi, lvl: 'bad', msg: 'Neoznačujeme akcie za pod-/nadhodnotené a neuvádzame cieľové ceny. Férová hodnota je odhad s metodikou.' },
    { re: /\b(kupte|kup si|nakupte|nakup si|prodejte|prodej ji|kúpte|predajte|doporučujeme (koupit|nakoupit|prodat)|odporúčame (kúpiť|predať)|teď je čas (koupit|nakoupit)|neprospi to|všichni kupují|všetci kupujú)\b/gi, lvl: 'bad', msg: 'Výzva na kúpu či predaj titulu = investičné odporúčanie (MAR). Ukáž dáta, nie pokyn.' },
    { re: /\b(zaručen\w*|garantovan\w*|jist\w* výnos\w*|ist\w* výnos\w*|rychle zbohatn\w*|rýchlo zbohatn\w*|(výnos|zhodnocení|zhodnotenie)\w* až|až \d+\s?%)/gi, lvl: 'bad', msg: 'Nesľubujeme výnosy ani „až X %“.' },
    { re: /\bdaňov\w* poraden\w*/gi, lvl: 'bad', msg: 'Nie je to daňové poradenstvo. Píšeme „orientační daňový přehled“.' },
    { re: /\b(Využijte|Neváhejte|Registrujte|Vyzkoušejte|Kontaktujte|Získejte|Stáhněte|Optimalizujte|Objevte|Vyskúšajte|Využite|Neváhajte|Zaregistrujte|Získajte|Stiahnite)\b/g, lvl: 'warn', msg: 'Vykanie. Alocano vždy tyká: „Vyzkoušej“, „Nahraj“, „Napiš nám“.' },
    { re: /\b(naši uživatelé|naši fanoušci|fanoušci|fanoušky|Alocano rodin\w*|fanúšik\w*|naši používatelia)\b/gi, lvl: 'warn', msg: 'Hovoríme „investoři jako ty“, „komunita investorů“.' },
    { re: /\b(chatbot\w*|umělá inteligence radí|data feed|export dat|performance)\b/gi, lvl: 'warn', msg: 'Zo slovníka: „AI asistent ALO“, „výpis od brokera“, „skutečný výnos“.' },
    { re: /\bfree\b/g, lvl: 'warn', msg: 'Píšeme „zdarma“. „Free“ len ako názov tarifu (s veľkým F).' },
    { re: /\b(Alo|alo)\b/g, lvl: 'warn', msg: 'AI asistenta píšeme verzálkami: ALO.' },
    { re: /!{2,}/g, lvl: 'warn', msg: 'Max. jeden výkričník, radšej žiadny.' },
    { re: /\b\d{4,}\b(?!\s*\d)/g, lvl: 'info', test: function (m) { return !/^(19|20)\d\d$/.test(m); }, msg: 'Tisíce oddeľujeme medzerou: 2 739 Kč, 100 000 Kč.' },
    { re: /\d+\.\d+\s?%/g, lvl: 'info', msg: 'Desatinná čiarka: 35,8 %.' },
    { re: /\d%/g, lvl: 'info', msg: 'Pred % patrí medzera: 35,8 %.' },
    { re: /\d(Kč|€)/g, lvl: 'info', msg: 'Pred menou patrí medzera: 249 Kč, 9,99 €.' }
  ];
  RULES.forEach(function (r) {
    var s = r.re.source.replace(/\\b\(/g, '(?<![\\p{L}\\d])(').replace(/\)\\b/g, ')(?![\\p{L}\\d])').replace(/\\w/g, '[\\p{L}\\d]').replace(/\\b/g, '');
    r.re = new RegExp(s, r.re.flags + 'u');
  });
  var ck = $('#ckIn');
  if (ck) {
    var EX = 'Využijte náš pokročilý nástroj pro uživatele! Tahle akcie je podhodnocená, kupte ji hned!!! Výnos až 30% ročně. 🚀🚀 #akcie #investice #burza #trading';
    var run = function () {
      var t = ck.value, out = [], bad = 0, warn = 0;
      if (!t.trim()) { $('#ckOut').innerHTML = ''; $('#ckScore').textContent = ''; return; }
      RULES.forEach(function (r) {
        var m = (t.match(r.re) || []).filter(function (x) { return !r.test || r.test(x); });
        if (m.length) { out.push({ lvl: r.lvl, msg: r.msg, m: m }); if (r.lvl === 'bad') bad++; else if (r.lvl === 'warn') warn++; }
      });
      var emoji = (t.match(/\p{Extended_Pictographic}/gu) || []).length;
      if (emoji > 1) { out.push({ lvl: 'warn', msg: 'Emoji: ' + emoji + '. Max. 1 na post, nikdy pri číslach výnosov.', m: [] }); warn++; }
      var tags = (t.match(/#[\p{L}\d_]+/gu) || []);
      if (tags.length > 3) { out.push({ lvl: 'warn', msg: 'Hashtagy: ' + tags.length + '. Max. 3, česky.', m: tags }); warn++; }
      var hasData = /\d\s?(%|Kč|€)|\d+\s+(investor|investorů|investorov)/i.test(t);
      var hasDisc = /(nejde o|není|nie je)\s+(investiční|investičné)\s+(doporučení|odporúčanie)|ne investiční poradce/i.test(t);
      if (hasData && !hasDisc) { out.push({ lvl: 'warn', msg: 'Text obsahuje čísla, výnosy alebo dáta komunity, ale chýba „Nejde o investiční doporučení.“ (a zdroj s dátumom).', m: [] }); warn++; }
      var long = t.split(/[.!?]+\s/).filter(function (s) { return s.split(/\s+/).length > 25; }).length;
      if (long) out.push({ lvl: 'info', msg: long + '× veta dlhšia ako 25 slov. Píšeme krátke vety.', m: [] });
      if (!out.length) out.push({ lvl: 'ok', msg: 'Nenašiel som žiadny problém zo slovníka a regulácie. Ešte prejdi checklist pred publikovaním.', m: [] });
      var icon = { bad: '✕', warn: '!', info: 'i', ok: '✓' };
      $('#ckOut').innerHTML = out.map(function (o) {
        var uniq = o.m.filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 6);
        return '<div class="it ' + o.lvl + '"><em>' + icon[o.lvl] + '</em><div>' + esc(o.msg) + (uniq.length ? '<br>' + uniq.map(function (x) { return '<mark>' + esc(x) + '</mark>'; }).join(' ') : '') + '</div></div>';
      }).join('');
      $('#ckScore').innerHTML = bad ? '<span class="neg">' + bad + ' zásadné, ' + warn + ' upozornenia</span>' : warn ? '<span style="color:#9a6a00">' + warn + ' upozornenia</span>' : '<span class="pos">V poriadku</span>';
    };
    $('#ckEx').addEventListener('click', function () { ck.value = EX; run(); });
    $('#ckRun').addEventListener('click', run);
  }

  route();
})();
