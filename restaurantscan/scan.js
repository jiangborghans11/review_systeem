/* The free restaurant scan (/restaurantscan): intro → scan → questions → outcome → the choice of a free session.
   Talks to the edge function boost-scan (Google Places through our key, the score is computed server-side).
   Rule for every word (Jiang, 17 Dec 2026): the destination (more guests, a full room, guests who come back),
   never the vehicle (reviews, e-mail, Google). No contact form: the outcome comes first, the session is a choice.
   ?mock on localhost runs on made-up data; &stap=vragen or &stap=resultaat jumps ahead. */
(function () {
  'use strict';
  var ENDPOINT = 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/boost-scan';
  var qs = new URLSearchParams(location.search);
  var MOCK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && qs.has('mock');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var nl1 = function (x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); };
  var nlInt = function (x) { return Math.round(x).toLocaleString('nl-NL'); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? 0 : ms); }); };
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var session = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function (b) { return 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]; }).join('');

  var S = { place: null, scanId: null, answers: { quietDays: [], pains: [], goals: [], risks: [], reservePct: 50 }, score: null, i: 0 };

  /* ---------------- api ---------------- */
  function api(action, body) {
    if (MOCK) return mock(action, body);
    return fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ action: action, session: session }, body)) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .catch(function () { return { ok: false, message: 'Geen verbinding. Probeer het opnieuw.' }; });
  }

  /* ---------------- fitted poster type (same idea as the homepage) ---------------- */
  function fit(block, W, base, Hmax) {
    var rows = $$(':scope > .row', block); if (!rows.length || W <= 0) return;
    var em = function (r, w) { r.style.fontVariationSettings = '"wght" 900, "wdth" ' + w; return r.getBoundingClientRect().width / 100; };
    rows.forEach(function (r) { r.style.fontSize = '100px'; r.style.letterSpacing = ''; });
    var lo = rows.map(function (r) { return em(r, 62); });
    var fs = W / em(rows[lo.indexOf(Math.max.apply(null, lo))], base || 70);
    if (Hmax) fs = Math.min(fs, Hmax / (rows.length * 0.8));
    rows.forEach(function (r) {
      var a = 62, b = 125;
      if (em(r, 62) * fs >= W) b = 62; else if (em(r, 125) * fs <= W) a = 125;
      else for (var n = 0; n < 10; n++) { var m = (a + b) / 2; if (em(r, m) * fs > W) b = m; else a = m; }
      em(r, (a + b) / 2);
      r.style.fontSize = fs.toFixed(2) + 'px';
    });
  }
  function fitAll() {
    var ip = $('#introPoster'); if (ip && !$('#s-intro').hidden) fit(ip, Math.min(ip.clientWidth, 1100), 70, Math.max(150, innerHeight * 0.34));
    var sn = $('#scanName'); if (sn.children.length) fit(sn, Math.min(innerWidth * 0.9, 1100), 70, innerHeight * 0.26);
    $$('.sess .fit').forEach(function (f) { fit(f, f.parentElement.clientWidth, 74); });
  }
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fitAll, 120); });

  /* ---------------- 0 · search ---------------- */
  var q = $('#q'), sug = $('#sug'), results = [], sel = -1, timer, lastQ = '';
  function showSug(html) { sug.innerHTML = html; sug.hidden = !html; q.setAttribute('aria-expanded', String(!!html)); }
  function renderSug() {
    if (!results.length) return showSug(lastQ.length > 2 ? '<p>Niets gevonden. Probeer de naam met je plaats erbij.</p>' : '');
    showSug(results.map(function (r, i) {
      return '<button type="button" role="option" data-i="' + i + '" aria-selected="' + (i === sel) + '"><i>' + esc((r.name || '?').charAt(0).toUpperCase()) + '</i><b>' + esc(r.name) + '</b><span>' + esc(r.sub) + '</span></button>';
    }).join('') + '<span class="sug__by">Resultaten van Google</span>');
  }
  // the name on the paper report follows what they type
  var repName = $('#repName');
  q.addEventListener('input', function () { if (repName) repName.textContent = q.value.trim() || 'Jouw restaurant'; });
  q.addEventListener('input', function () {
    clearTimeout(timer);
    var v = q.value.trim(); lastQ = v;
    if (v.length < 2) { results = []; return showSug(''); }
    timer = setTimeout(function () {
      api('search', { q: v }).then(function (j) {
        if (v !== lastQ) return;
        if (!j.ok) return showSug('<p>' + esc(j.message || 'Zoeken lukt even niet. Probeer het zo opnieuw.') + '</p>');
        results = j.results || []; sel = results.length ? 0 : -1; renderSug();
      });
    }, 220);
  });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!results.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length; renderSug(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    else if (e.key === 'Escape') showSug('');
  });
  sug.addEventListener('mousedown', function (e) { e.preventDefault(); });
  sug.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); });
  $('#qGo').addEventListener('click', function () { if (results.length) pick(Math.max(0, sel)); else q.focus(); });
  q.addEventListener('blur', function () { setTimeout(function () { showSug(''); }, 120); });
  q.addEventListener('focus', function () { if (results.length) renderSug(); });

  function pick(i) {
    var r = results[i]; if (!r) { q.focus(); return; }
    showSug(''); q.blur();
    if (repName) repName.textContent = r.name;
    startScan(r);
  }

  /* ---------------- 1 · the scan ---------------- */
  var scan = $('#s-scan');
  function countUp(el, to, ms, f) {
    if (RM) { el.textContent = f(to); return; }
    var t0 = performance.now();
    (function tick(t) { var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = f(to * e); if (p < 1) requestAnimationFrame(tick); })(t0);
    setTimeout(function () { el.textContent = f(to); }, ms + 80);   // a throttled tab still ends on the right number
  }
  function pct(n) { $('#scanPct').textContent = n + '%'; }
  function check(i, state) { var li = $$('#checks li')[i]; if (li) { li.className = state; } }

  function startScan(r) {
    $('#deck').innerHTML = ''; $('#scanName').innerHTML = ''; scan.classList.remove('is-named');
    $$('#checks li').forEach(function (li) { li.className = ''; });
    $('#scanGo').classList.remove('is-on'); pct(0);
    scan.classList.add('is-on'); document.body.style.overflow = 'hidden';
    check(0, 'is-busy');
    var t0 = Date.now();
    api('place', { id: r.id }).then(function (j) {
      if (!j.ok) {
        scan.classList.remove('is-on'); document.body.style.overflow = '';
        showSug('<p>' + esc(j.message || 'Dit restaurant konden we niet scannen. Probeer het opnieuw.') + '</p>');
        q.focus();
        return;
      }
      S.place = j.place; S.scanId = j.scan_id;
      playScan(j.place, Date.now() - t0);
    });
  }

  function playScan(p, spent) {
    check(0, 'is-done'); check(1, 'is-busy'); pct(25);
    // the name, as a poster
    var words = String(p.name).split(/\s+/), rows = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > 14 && cur) { rows.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) rows.push(cur);
    $('#scanName').innerHTML = rows.slice(0, 3).map(function (t) { return '<span class="row">' + esc(t) + '</span>'; }).join('');
    fitAll();
    requestAnimationFrame(function () { scan.classList.add('is-named'); });
    // the photos fly in as a fanned stack
    var deck = $('#deck'), photos = p.photos.length ? p.photos : ['/site/restaurants-poster/img/still-cherries.webp'];
    var spots = [[-38, 6, -9], [36, -4, 8], [-18, -10, -4], [22, 10, 5], [-4, 4, -2], [0, 0, 1]];
    photos.slice(0, 6).forEach(function (src, i) {
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = src;
      var s = spots[i] || [0, 0, 0];
      im.style.setProperty('--x', s[0] + '%'); im.style.setProperty('--y', s[1] + '%'); im.style.setProperty('--r', s[2] + 'deg');
      deck.appendChild(im);
      setTimeout(function () { im.classList.add('is-in'); }, (RM ? 0 : 250 + i * 260));
    });
    wait(1500).then(function () { check(1, 'is-done'); check(2, 'is-busy'); pct(60); return wait(900); })
      .then(function () { check(2, 'is-done'); check(3, 'is-busy'); pct(85); return wait(800); })
      .then(function () { check(3, 'is-done'); pct(100); $('#scanGo').classList.add('is-on'); $('#scanGo').focus({ preventScroll: true }); });
  }
  $('#scanGo').addEventListener('click', function () { enterFlow(); });

  /* ---------------- 2 · the questions ---------------- */
  var Q = [
    { key: 'pains', type: 'multi', eyebrow: 'Herkenning', title: 'Wat herken je?', sub: 'Kies alles wat bij jullie past.',
      note: function () { return 'Je bent niet de enige. Bijna elk restaurant dat bij ons komt, begint hier.'; },
      opts: [['leeg', 'Tafels blijven leeg, vooral doordeweeks'], ['eenmalig', 'Gasten komen één keer en dan nooit meer'], ['toeval', 'Hoe druk het wordt, hangt af van toeval'], ['jagen', 'Elke maand opnieuw op zoek naar nieuwe gasten']] },
    { key: 'goals', type: 'multi', eyebrow: 'Je doel', title: 'Waar wil je naartoe?', sub: 'Kies wat je het liefst ziet gebeuren.',
      note: function () { return 'Goed om te weten waar je heen wil. Daar stemmen we je uitkomst op af.'; },
      opts: [['vol', 'Elke avond een volle zaak'], ['vast', 'Vaste gasten die steeds terugkomen'], ['doordeweeks', 'Ook doordeweeks druk'], ['omzet', 'Meer omzet zonder harder te werken']] },
    { key: 'years', type: 'one', eyebrow: 'Je restaurant', title: 'Hoelang ben je al open?',
      note: function () { return 'Hoe langer je open bent, hoe meer gasten je al kent. Die komen het makkelijkst terug.'; },
      opts: [['lt1', 'Korter dan een jaar'], ['1-3', '1 tot 3 jaar'], ['3-10', '3 tot 10 jaar'], ['10+', 'Langer dan 10 jaar']] },
    { key: 'guests', type: 'one', eyebrow: 'Je gasten', title: 'Wie zijn je gasten vooral?',
      note: function () { return 'Gasten die je al kent, zijn de snelste weg naar een vollere zaak.'; },
      opts: [['toeristen', 'Vooral toeristen en eenmalige gasten'], ['mix', 'Een mix van allebei'], ['vast', 'Vooral vaste gasten']] },
    { key: 'reservePct', type: 'split', eyebrow: 'Je omzet', title: 'Reserveren of binnenlopen?', sub: 'Schuif naar wat het meest klopt.',
      note: function () { return 'Bijna klaar. Nog één vraag.'; } },
    { key: 'risks', type: 'multi', eyebrow: 'Laatste vraag', title: 'Wat gebeurt er als je niks verandert?', sub: 'Stilstaan kost meer dan je denkt.',
      note: function () { return 'Hierna zie je meteen je uitkomst.'; },
      opts: [['leeg', 'De lege tafels blijven leeg'], ['buren', 'Gasten gaan naar de zaak verderop'], ['omzet', 'Elke maand omzet mislopen'], ['toeval', 'Blijven hopen op een drukke avond']] }
  ];

  var stepEl = $('#step'), nextBtn = $('#next'), backBtn = $('#back');
  function enterFlow() {
    scan.classList.remove('is-on'); document.body.style.overflow = '';
    $('#s-intro').hidden = true; $('#s-flow').hidden = false;
    var p = S.place;
    $('#sideName').textContent = p.name;
    $('#sideMeta').innerHTML = (p.city ? '<span>' + esc(p.city) + '</span>' : '') + (p.type ? '<span>' + esc(p.type) + '</span>' : '');
    $('#sideBy').textContent = p.photos.length ? "Foto's: " + (p.photoBy && p.photoBy.length ? p.photoBy.join(', ') + ' via ' : '') + 'Google' : '';
    slideshow(p.photos);
    scrollTo(0, 0);
    render(0, false);
  }

  var showT;
  function slideshow(photos) {
    var box = $('#sidePh'); box.innerHTML = ''; clearInterval(showT);
    if (!photos.length) photos = ['/site/restaurants-poster/img/still-cherries.webp'];
    var ims = photos.map(function (src) { var im = new Image(); im.src = src; im.alt = ''; box.appendChild(im); return im; });
    var i = 0; ims[0].classList.add('is-on');
    if (ims.length > 1 && !RM) showT = setInterval(function () { ims[i].classList.remove('is-on'); i = (i + 1) % ims.length; ims[i].classList.add('is-on'); }, 4200);
  }

  function opt(o, i, on, single) {
    return '<button type="button" class="opt" data-v="' + esc(o[0]) + '" ' + (single ? 'role="radio" aria-checked' : 'aria-pressed') + '="' + on + '"><span class="opt__n">' + String(i + 1).padStart(2, '0') + '</span><span class="opt__t">' + esc(o[1]) + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</span><span class="opt__c" aria-hidden="true"></span></button>';
  }

  function render(i, back) {
    S.i = i;
    var d = Q[i], a = S.answers, h = '';
    // starts half full, so the finish always feels close (Jiang)
    $('#progBar').style.width = (50 + i / Q.length * 50) + '%';
    h += '<p class="eyebrow">' + esc(d.eyebrow) + '</p><h2 id="qh">' + esc(d.title) + '</h2>' + (d.sub ? '<p class="sub">' + esc(d.sub) + '</p>' : '');
    if (d.type === 'multi') h += '<p class="multi">Meerdere antwoorden mogelijk</p>';
    if (d.type === 'multi' || d.type === 'days') {
      var list = a[d.key] || [];
      h += '<div class="opts' + (d.type === 'days' ? ' opts--days' : '') + '" role="group" aria-labelledby="qh">' + d.opts.map(function (o, k) { return opt(o, k, list.indexOf(o[0]) >= 0, false); }).join('') + '</div>';
    } else if (d.type === 'one') {
      h += '<div class="opts opts--single' + (d.opts.length <= 3 ? ' opts--one' : '') + '" role="radiogroup" aria-labelledby="qh">' + d.opts.map(function (o, k) { return opt(o, k, a[d.key] === o[0], true); }).join('') + '</div>';
    } else if (d.type === 'split') {
      h += '<div class="slide"><div class="slide__val"><b id="sv">' + a.reservePct + '%</b><span>uit reserveringen</span></div>' +
        '<div class="split" aria-hidden="true"><div class="split__a" id="spA">Reserveringen</div><div class="split__b" id="spB">Binnenlopers</div></div>' +
        '<input class="range" id="rng" type="range" min="0" max="100" step="5" value="' + a.reservePct + '" aria-label="Procent van de omzet uit reserveringen">' +
        '<div class="slide__scale"><span>Alles binnenlopers</span><span>Alles gereserveerd</span></div></div>';
    } else if (d.type === 'range') {
      h += '<div class="slide"><div class="slide__val"><b id="sv">' + (d.pre || '') + a[d.key] + '</b><span>' + esc(d.unit) + '</span></div>' +
        '<input class="range" id="rng" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + a[d.key] + '" aria-label="' + esc(d.title) + '">' +
        '<div class="slide__scale"><span>' + (d.pre || '') + d.min + '</span><span>' + (d.pre || '') + d.max + '+</span></div></div>';
    }
    stepEl.className = 'step' + (back ? ' is-back' : '');
    void stepEl.offsetWidth; // restart the slide-in
    stepEl.innerHTML = h;
    backBtn.style.visibility = i === 0 ? 'hidden' : '';
    nextBtn.innerHTML = (i === Q.length - 1 ? 'Bekijk mijn uitkomst' : 'Volgende') + ' ' + ARROW;
    var note = $('#sideNote'); note.classList.remove('is-on');
    setTimeout(function () { note.innerHTML = d.note ? d.note() : ''; if (note.innerHTML) note.classList.add('is-on'); }, 250);
    wire(d);
    update();
  }

  function wire(d) {
    var a = S.answers;
    $$('.opt', stepEl).forEach(function (b) {
      b.addEventListener('click', function () { choose(d, b); });
    });
    var rng = $('#rng');
    if (rng) {
      var paint = function () {
        var v = +rng.value, pc = (v - rng.min) / (rng.max - rng.min) * 100;
        rng.style.setProperty('--p', pc + '%');
        a[d.key] = v;
        if (d.type === 'split') {
          $('#sv').textContent = v + '%';
          $('#spA').style.flexBasis = v + '%'; $('#spB').style.flexBasis = (100 - v) + '%';
          $('#spA').textContent = v >= 18 ? 'Reserveringen ' + v + '%' : '';
          $('#spB').textContent = v <= 82 ? 'Binnenlopers ' + (100 - v) + '%' : '';
        } else $('#sv').textContent = (d.pre || '') + (v >= +rng.max ? rng.max + '+' : v);
      };
      rng.addEventListener('input', paint); paint();
    }
  }

  function choose(d, b) {
    var a = S.answers, v = b.dataset.v;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (d.type === 'one') {
      a[d.key] = v;
      $$('.opt', stepEl).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      update();
      // never move on by itself: they always press Volgende (Jiang, 17 Dec 2026)
    } else {
      var list = a[d.key] = a[d.key] || [], k = list.indexOf(v);
      if (k >= 0) list.splice(k, 1); else list.push(v);
      b.setAttribute('aria-pressed', String(k < 0));
      update();
    }
  }

  function ready(d) {
    var a = S.answers;
    if (d.type === 'multi') return (a[d.key] || []).length > 0;
    if (d.type === 'one') return !!a[d.key];
    return true;   // sliders have a value, days may stay empty
  }
  function update() { var d = Q[S.i]; nextBtn.disabled = !ready(d); }

  function go() {
    var d = Q[S.i];
    if (!ready(d)) return;
    if (S.i === Q.length - 1) return finish();
    render(S.i + 1, false);
    if (innerWidth < 1000) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }
  nextBtn.addEventListener('click', go);
  backBtn.addEventListener('click', function () { if (S.i > 0) render(S.i - 1, true); });
  stepEl.addEventListener('submit', function (e) { e.preventDefault(); go(); });
  document.addEventListener('keydown', function (e) {
    if ($('#s-flow').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var d = Q[S.i], inField = /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'range';
    if (e.key === 'Enter' && !inField) { e.preventDefault(); go(); return; }
    if (inField || !d.opts) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= d.opts.length) { var b = $$('.opt', stepEl)[n - 1]; if (b) choose(d, b); }
  });

  /* ---------------- the outcome, straight away ---------------- */
  // The wait is a moment of its own (Jiang, 17 Dec 2026): their own report fills in row by row with the real scores,
  // the number rolls and lands, then the page floods cherry into the outcome.
  function finish() {
    if (finish.busy) return;
    finish.busy = true; nextBtn.disabled = true;
    var box = $('#s-wait'), say = $('#waitSay'), num = $('#waitNum'), rows = $$('#waitRows li'), bar = $('#waitBar'), roll;
    function tell(t) { say.classList.remove('is-in'); void say.offsetWidth; say.textContent = t; say.classList.add('is-in'); }
    function stop() { clearInterval(roll); box.hidden = true; box.className = 'wait'; document.body.style.overflow = ''; finish.busy = false; nextBtn.disabled = false; }
    $('#waitName').textContent = (S.place && S.place.name) || 'Jouw restaurant';
    rows.forEach(function (li) { li.className = ''; $('b', li).style.width = '0'; });
    num.classList.remove('is-set'); num.textContent = '?,?'; bar.style.width = '8%';
    box.className = 'wait'; box.hidden = false; document.body.style.overflow = 'hidden';
    tell('We verwerken je antwoorden');
    if (!RM) roll = setInterval(function () { num.textContent = (2 + Math.floor(Math.random() * 7)) + ',' + Math.floor(Math.random() * 10); }, 70);

    var lines = ['Vinden nieuwe gasten je?', 'Kiezen ze ook voor je?', 'Komen ze terug?'];
    function row(k, sc) {
      if (k === rows.length) return Promise.resolve();
      tell(lines[k]); bar.style.width = (30 + k * 25) + '%';
      rows[k].className = 'is-busy';
      $('b', rows[k]).style.width = Math.round(sc.pillars[k].score * 10) + '%';
      return wait(1600).then(function () { rows[k].className = 'is-done'; return row(k + 1, sc); });
    }
    Promise.all([api('score', { scan_id: S.scanId, answers: S.answers }), wait(1600)]).then(function (r) {
      var j = r[0];
      if (!j.ok) { stop(); alert(j.message || 'Er ging iets mis. Probeer het opnieuw.'); return; }
      return row(0, j.score).then(function () {
        clearInterval(roll); num.textContent = nl1(j.score.total); num.classList.add('is-set');
        tell('Je uitkomst is klaar'); bar.style.width = '100%';
        return wait(1600);
      }).then(function () {
        var b = num.getBoundingClientRect();
        box.style.setProperty('--fx', (b.left + b.width / 2) + 'px'); box.style.setProperty('--fy', (b.top + b.height / 2) + 'px');
        box.classList.add('is-flood');
        return wait(720);
      }).then(function () {
        showResult(j.score); box.classList.add('is-out'); document.body.style.overflow = '';
        return wait(380);
      }).then(stop);
    });
  }

  var PAIN = { leeg: 'Tafels blijven leeg, vooral doordeweeks', eenmalig: 'Gasten komen één keer en dan nooit meer', toeval: 'Hoe druk het wordt, hangt af van toeval', jagen: 'Elke maand opnieuw op zoek naar nieuwe gasten' };
  var GOAL = { vol: 'elke avond een volle zaak', vast: 'vaste gasten die steeds terugkomen', doordeweeks: 'ook doordeweeks druk', omzet: 'meer omzet zonder harder te werken' };
  var RISK = { leeg: 'De lege tafels blijven leeg', buren: 'Gasten gaan naar de zaak verderop', omzet: 'Elke maand omzet mislopen', toeval: 'Blijven hopen op een drukke avond' };
  var euro = function (x) { return '€' + nlInt(x); };

  function segs(el, score, delay) {
    el.innerHTML = new Array(21).join('<i></i>');
    var on = Math.round(score * 2), ims = $$('i', el);
    ims.forEach(function (x, k) { if (k < on) setTimeout(function () { x.classList.add('on'); }, RM ? 0 : delay + k * 55); });
  }

  // Remember the outcome on this device: a returning visitor lands on it (and the session button) straight away,
  // like Mr Boost does (Jiang, 17 Dec 2026). Kept 30 days, the same as the Google data on our side.
  var KEEP = 'sw-restaurantscan', KEEP_DAYS = 30;
  function remember() {
    try { localStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), scanId: S.scanId, place: { name: S.place.name, city: S.place.city, website: S.place.website, mapsUrl: S.place.mapsUrl }, answers: S.answers, score: S.score })); } catch (e) {}
  }
  function recall() {
    try {
      var x = JSON.parse(localStorage.getItem(KEEP) || 'null');
      if (x && x.score && x.place && Date.now() - x.at < KEEP_DAYS * 864e5) return x;
      localStorage.removeItem(KEEP);
    } catch (e) {}
    return null;
  }
  function forget() { try { localStorage.removeItem(KEEP); } catch (e) {} }

  function showResult(sc, fromMemory) {
    S.score = sc;
    if (!fromMemory) remember();
    $('#s-flow').hidden = true; $('#s-intro').hidden = true; $('#s-res').hidden = false;
    clearInterval(showT);
    scrollTo(0, 0);
    var p = S.place || {}, a = S.answers, e = sc.estimate;
    $('#resLbl').textContent = 'Jouw uitkomst · ' + (p.name || '');
    $('#resTitle').textContent = sc.total >= 8 ? 'Sterk. Maar er zit nog meer in.' : sc.total >= 6 ? 'Je laat gasten liggen' : 'Hier zit veel meer in';
    // no guest or euro numbers: we no longer ask seats or spend, so we would only be guessing (Jiang, 17 Dec 2026)
    $('#resLine').innerHTML = 'In ' + esc(p.name || 'je restaurant') + ' zit <b>meer dan je nu haalt</b>. Elke week gaan er gasten naar de buren die net zo goed bij jou hadden kunnen zitten.';
    var up = Math.round((sc.potential - sc.total) / sc.total * 100);
    $('#resPct').textContent = '+' + up + '%';
    segs($('#segNow'), sc.total, 300); segs($('#segPot'), sc.potential, 1300);
    setTimeout(function () { countUp($('#resNow'), sc.total, 1100, nl1); }, 300);
    setTimeout(function () { countUp($('#resPot'), sc.potential, 1100, nl1); }, 1300);

    var said = a.pains.map(function (k) { return PAIN[k]; }).filter(Boolean);
    if (a.goals.length) said.push('Je wilt ' + a.goals.map(function (k) { return GOAL[k]; }).filter(Boolean).join(', '));
    $('#said').innerHTML = said.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('#pillars').innerHTML = sc.pillars.map(function (x) {
      return '<div class="pil"><div class="pil__top"><span>' + esc(x.label) + '</span><b>' + nl1(x.score) + '</b></div><div class="pil__bar"><i data-w="' + x.score * 10 + '"></i></div></div>';
    }).join('');
    var icon = { fix: '!', chance: '↗', good: '✓' };
    $('#finds').innerHTML = sc.findings.map(function (f) {
      return '<div class="find find--' + f.tone + '"><i aria-hidden="true">' + icon[f.tone] + '</i><b>' + esc(f.title) + '</b><p>' + esc(f.text) + '</p></div>';
    }).join('');
    var risks = a.risks.map(function (k) { return RISK[k]; }).filter(Boolean);
    $('#riskBox').hidden = !risks.length;
    $('#risks').innerHTML = risks.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    $('#more').addEventListener('toggle', function () { $$('.pil__bar i').forEach(function (i) { i.style.width = i.dataset.w + '%'; }); });

    $('#sessLead').textContent = 'Een kwartier met ons, online. We laten je zien hoe je die gasten binnenhaalt, en je gaat weg met een concreet plan. Ook als je daarna niet met ons verder gaat.';
    mountBooking();
    fitAll();
  }

  function mountBooking() {
    var card = $('#sessCard'); if (card.querySelector('[data-booking]')) return;
    var p = S.place || {};
    var w = document.createElement('div');
    w.className = 'wgt';
    var attrs = { 'data-booking': '', 'data-icon': '/site/restaurants-poster/img/sw-icon.png', 'data-title': 'Gratis groeisessie met Social Wave',
      'data-company': p.name || '', 'data-site': p.website || p.mapsUrl || '', 'data-source': 'boost-scan', 'data-source-note': 'off' };
    Object.keys(attrs).forEach(function (k) { w.setAttribute(k, attrs[k]); });
    // a booked session: the scan gets the contact and the team gets a push
    w.addEventListener('sw:booked', function (ev) {
      var d = ev.detail || {}; if (d.demo || !S.scanId) return;
      api('book', { scan_id: S.scanId, contact: { name: d.name, email: d.email, phone: d.phone }, start: d.start });
    });
    card.appendChild(w);
    var s = document.createElement('script'); s.src = '/site/booking.js?v=10'; document.body.appendChild(s);
  }

  // No visible way to scan another restaurant (Jiang, 17 Dec 2026). For us: /restaurantscan?opnieuw starts over.
  if (qs.has('opnieuw')) forget();
  // The team can always start over: a device is "team" once it opened /restaurantscan?team, or came back on our own wifi.
  // It is only a convenience flag on that device; nothing is protected by it.
  var TEAM = 'sw-scan-team';
  function isTeam() { try { return localStorage.getItem(TEAM) === '1'; } catch (e) { return false; } }
  function setTeam() { try { localStorage.setItem(TEAM, '1'); } catch (e) {} }
  if (qs.has('team')) { setTeam(); try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  if (isTeam()) forget();

  /* ---------------- start ---------------- */
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(fitAll);
  var kept = !qs.has('opnieuw') && !(MOCK && qs.get('stap')) ? recall() : null;
  if (kept) {
    S.place = kept.place; S.scanId = kept.scanId; Object.assign(S.answers, kept.answers || {});
    $('#s-intro').hidden = true;
    showResult(kept.score, true);
    api('hello', {}).then(function (j) { if (j && j.team) { setTeam(); forget(); location.reload(); } });
  } else if (MOCK && qs.get('stap') === 'resultaat') {
    mock('place', {}).then(function (j) {
      S.place = j.place; S.scanId = j.scan_id;
      Object.assign(S.answers, { years: '3-10', guests: 'mix', reservePct: 65, pains: ['leeg', 'eenmalig'], goals: ['vast', 'doordeweeks'], risks: ['leeg', 'buren'] });
      return mock('score', {});
    }).then(function (j) { showResult(j.score); });
  } else if (MOCK && qs.get('stap') === 'vragen') {
    mock('place', {}).then(function (j) { S.place = j.place; S.scanId = j.scan_id; enterFlow(); });
  }

  /* ---------------- made-up data for ?mock ---------------- */
  function mock(action, b) {
    var img = '/site/restaurants-poster/img/';
    var place = { id: 'mock', name: 'Trattoria Da Mario', address: 'Markt 12, 6131 EK Sittard', city: 'Sittard', rating: 4.5, reviews: 312, type: 'Italiaans restaurant',
      photos: [img + 'labodega.webp', img + 'akropolis.webp', img + 'wieetsjaf.webp', img + 'wonyip.webp'], photoBy: ['Anna de Vries', 'Mark J.'], photoCount: 10,
      website: 'https://example.com', mapsUrl: null, newestReviewDays: 12 };
    return new Promise(function (res) {
      setTimeout(function () {
        if (action === 'search') return res({ ok: true, results: [
          { id: 'm1', name: 'Trattoria Da Mario', sub: 'Markt 12, Sittard' }, { id: 'm2', name: 'Brasserie De Markt', sub: 'Markt 3, Sittard' }, { id: 'm3', name: 'Mario Pizza & Pasta', sub: 'Stationsstraat 8, Geleen' }] });
        if (action === 'place') return res({ ok: true, scan_id: '00000000-0000-0000-0000-000000000000', place: place });
        if (action === 'score') return res({ ok: true, score: {
          total: 6.1, potential: 8.6,
          pillars: [{ key: 'gevonden', label: 'Nieuwe gasten vinden je', score: 5.1 }, { key: 'kiezen', label: 'Nieuwe gasten kiezen voor je', score: 7.8 }, { key: 'terug', label: 'Gasten komen terug', score: 4.9 }],
          findings: [
            { tone: 'fix', title: 'Nieuwe gasten zien je niet als eerste', text: 'Wie in Sittard een restaurant zoekt, ziet jou pas op plek 9. De eerste drie krijgen de meeste tafels.' },
            { tone: 'chance', title: 'Je grootste kans: gasten die al geweest zijn', text: 'Wie één keer bij je at, komt het makkelijkst terug. Je nodigt ze nu niet uit, dus elke maand blijven er tafels leeg die gevuld hadden kunnen zijn.' },
            { tone: 'chance', title: 'Rustige dagen vullen', text: 'Op dinsdag en woensdag staan stoelen leeg. Juist die dagen vul je het snelst met gasten die je al kennen.' },
            { tone: 'good', title: 'Gasten zijn blij met je', text: 'Gemiddeld een 9,0 van je gasten. Je eten en je zaak zijn het probleem niet, je bereik wel.' }],
          estimate: { guestsLow: 25, guestsHigh: 50, euroLow: 1000, euroHigh: 2000, note: '' } } });
        res({ ok: false });
      }, action === 'place' ? 900 : 250);
    });
  }
})();
