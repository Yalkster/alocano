(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var main = $('#main'), side = $('#side'), home = $('#home');
  var arts = $$('article[data-page]');

  /* ---------- router ---------- */
  function route() {
    var id = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    var art = id && $('#p-' + id);
    home.hidden = !!art;
    arts.forEach(function (a) { a.hidden = a !== art; });
    $$('.side a[data-p]').forEach(function (a) { a.toggleAttribute('aria-current', a.dataset.p === id); if (a.dataset.p === id) a.setAttribute('aria-current', 'page'); });
    var group = art ? art.dataset.group : '';
    var map = { 'Značka a stratégia': 'skratka', 'Začni tu': '', 'Komunikácia': 'hlas', 'Vizuálna identita': 'logo', 'Kanály': 'kanaly', 'Nástroje a kontrola': 'kontrola-textu' };
    $$('.tnav a').forEach(function (a) { a.classList.toggle('on', !!group && a.getAttribute('href') === '#/' + map[group]); });
    document.title = (art ? art.dataset.title + ' · ' : '') + 'Alocano · Brand hub';
    side.classList.remove('open'); $('#mbtn').setAttribute('aria-expanded', 'false');
    var cur = $('.side a[aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest' });
    window.scrollTo(0, 0);
    if (art && history.state && history.state.focus) art.focus();
  }
  window.addEventListener('hashchange', route);

  /* ---------- menu ---------- */
  $('#mbtn').addEventListener('click', function () { var o = side.classList.toggle('open'); this.setAttribute('aria-expanded', o); });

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
  var sd = $('#search'), q = $('#q'), sres = $('#sres'), sel = 0, hits = [];
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var index = arts.map(function (a) {
    var blocks = $$('h2,h3,p,li,td,figcaption,dd,.task b', a).map(function (el) { return el.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    return { id: a.dataset.page, title: a.dataset.title, group: a.dataset.group, kw: norm(a.dataset.kw + ' ' + a.dataset.title), blocks: blocks, nb: blocks.map(norm) };
  });
  function openSearch() { sd.hidden = false; q.value = ''; render(''); setTimeout(function () { q.focus(); }, 10); }
  function closeSearch() { sd.hidden = true; }
  $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', openSearch); });
  sd.addEventListener('click', function (e) { if (e.target === sd) closeSearch(); });
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function hl(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var nt = norm(text), i = nt.indexOf(t);
      if (i > -1) { var orig = text.substr(i, t.length); out = out.replace(esc(orig), '<mark>' + esc(orig) + '</mark>'); }
    });
    return out;
  }
  function render(v) {
    var terms = norm(v).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      hits = index.slice(0, 8).map(function (p) { return { p: p, snip: p.blocks[0] || '' }; });
    } else {
      hits = index.map(function (p) {
        var score = 0, snip = '';
        terms.forEach(function (t) {
          if (norm(p.title).indexOf(t) > -1) score += 12;
          if (p.kw.indexOf(t) > -1) score += 6;
          for (var i = 0; i < p.nb.length; i++) if (p.nb[i].indexOf(t) > -1) { score += 1; if (!snip) snip = p.blocks[i]; }
        });
        var all = terms.every(function (t) { return p.kw.indexOf(t) > -1 || p.nb.some(function (b) { return b.indexOf(t) > -1; }); });
        return { p: p, score: all ? score : 0, snip: snip || p.blocks[0] || '' };
      }).filter(function (h) { return h.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 12);
    }
    sel = 0;
    sres.innerHTML = hits.length ? hits.map(function (h, i) {
      return '<a href="#/' + h.p.id + '" role="option" class="' + (i === 0 ? 'sel' : '') + '"><small>' + esc(h.p.group) + '</small><b>' + hl(h.p.title, terms) + '</b><span>' + hl(h.snip.slice(0, 160), terms) + '</span></a>';
    }).join('') : '<p class="empty">Nič som nenašiel. Skús iné slovo, napr. „logo“, „disclaimer“, „Instagram“.</p>';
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
    }, 60);
  }
  document.addEventListener('keydown', function (e) {
    var typing = e.target.closest && e.target.closest('input,textarea,select');
    if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape' && !sd.hidden) closeSearch();
  });

  /* ---------- kontrast ---------- */
  var fg = $('#cFg'), bg = $('#cBg'), cout = $('#cOut');
  if (fg) {
    HUB.colors.forEach(function (c, i) { fg.add(new Option(c.n + ' ' + c.h, c.h)); bg.add(new Option(c.n + ' ' + c.h, c.h)); });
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
    var boxes = $$('input', cl), KEY = 'alocano-checklist';
    var saved = []; try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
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
  /* \b a \w v JS nepoznajú diakritiku: prepíšeme na Unicode triedy */
  RULES.forEach(function (r) {
    var s = r.re.source.replace(/\\b\(/g, '(?<![\\p{L}\\d])(').replace(/\)\\b/g, ')(?![\\p{L}\\d])').replace(/\\w/g, '[\\p{L}\\d]').replace(/\\b/g, '');
    r.re = new RegExp(s, r.re.flags + 'u');
  });
  var ck = $('#ckIn');
  if (ck) {
    var EX = 'Využijte náš pokročilý nástroj pro uživatele! Tahle akcie je podhodnocená, kupte ji hned!!! Výnos až 30% ročně. 🚀🚀 #akcie #investice #burza #trading';
    $('#ckEx').addEventListener('click', function () { ck.value = EX; run(); });
    $('#ckRun').addEventListener('click', run);
    function run() {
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
      if (long) { out.push({ lvl: 'info', msg: long + '× veta dlhšia ako 25 slov. Píšeme krátke vety.', m: [] }); }
      if (!out.length) out.push({ lvl: 'ok', msg: 'Nenašiel som žiadny problém zo slovníka a regulácie. Ešte prejdi checklist pred publikovaním.', m: [] });
      var icon = { bad: '✕', warn: '!', info: 'i', ok: '✓' };
      $('#ckOut').innerHTML = out.map(function (o) {
        var uniq = o.m.filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 6);
        return '<div class="it ' + o.lvl + '"><em>' + icon[o.lvl] + '</em><div>' + esc(o.msg) + (uniq.length ? '<br>' + uniq.map(function (x) { return '<mark>' + esc(x) + '</mark>'; }).join(' ') : '') + '</div></div>';
      }).join('');
      $('#ckScore').innerHTML = bad ? '<span class="neg">' + bad + ' zásadné, ' + warn + ' upozornenia</span>' : warn ? '<span style="color:#9a6a00">' + warn + ' upozornenia</span>' : '<span class="pos">V poriadku</span>';
    }
  }

  route();
})();
