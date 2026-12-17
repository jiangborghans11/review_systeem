/* Boost Scan (/boost-scan): intro → scan → questions → result + free Boost session.
   Talks to the edge function boost-scan (Google Places through our key, the score is computed server-side).
   ?mock on localhost runs on made-up data; &stap=resultaat jumps to the result. */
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

  var S = { place: null, scanId: null, answers: { quietDays: [], pains: [], goals: [], risks: [], reservePct: 50, seats: 60 }, contact: {}, i: 0 };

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
    $('#stRating').textContent = '0,0'; $('#stReviews').textContent = '0'; $('#stPhotos').textContent = '0';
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
    countUp($('#stPhotos'), photos.length === 1 && !p.photos.length ? 0 : p.photoCount || photos.length, 1600, nlInt);
    countUp($('#stRating'), p.rating || 0, 1800, nl1);
    countUp($('#stReviews'), p.reviews || 0, 2000, nlInt);
    wait(1500).then(function () { check(1, 'is-done'); check(2, 'is-busy'); pct(60); return wait(900); })
      .then(function () { check(2, 'is-done'); check(3, 'is-busy'); pct(85); return wait(800); })
      .then(function () { check(3, 'is-done'); pct(100); $('#scanGo').classList.add('is-on'); $('#scanGo').focus({ preventScroll: true }); });
  }
  $('#scanGo').addEventListener('click', function () { enterFlow(); });

  /* ---------------- 2 · the questions ---------------- */
  var Q = [
    { key: 'pains', type: 'multi', eyebrow: 'Herkenning', title: 'Wat herken je het meest?', sub: 'Veel restaurants lopen hier tegenaan zonder dat het opvalt. Kies alles wat bij jullie past.',
      note: function () { return 'Je bent niet de enige. Bijna elk restaurant dat bij ons komt, begint met één van deze.'; },
      opts: [['doordeweeks', 'Rustige doordeweekse avonden'], ['eenmalig', 'Gasten komen één keer en dan nooit meer'], ['reviews', 'Te weinig nieuwe Google-reviews'], ['geentijd', 'Geen tijd voor marketing'], ['social', 'Social media kost tijd en levert weinig op'], ['gegevens', 'We hebben gastgegevens, maar doen er niks mee']] },
    { key: 'goals', type: 'multi', eyebrow: 'Ambitie', title: 'Waar wil je naartoe?', sub: 'Kies waar het voor jullie heen mag. Je score laat straks zien wat het snelst haalbaar is.',
      note: function () { return S.place && S.place.rating ? 'Met <b>' + nl1(S.place.rating) + ' sterren</b> heb je al iets waar gasten op afkomen. Nu nog zorgen dat ze terugkomen.' : 'Goed om te weten waar je heen wil. Daar stemmen we je score op af.'; },
      opts: [['doordeweeks', 'Vollere doordeweekse dagen'], ['vastegasten', 'Meer vaste gasten'], ['google', 'Hoger in Google'], ['reviews', 'Meer en betere reviews'], ['onafhankelijk', 'Minder afhankelijk van platforms'], ['events', 'Feestdagen en events vol']] },
    { key: 'years', type: 'one', eyebrow: 'Jouw restaurant', title: 'Hoelang bestaat het restaurant al?',
      note: function () { return 'Hoe langer je open bent, hoe meer gasten je al kent. Dat is goud voor e-mail.'; },
      opts: [['lt1', 'Korter dan een jaar'], ['1-3', '1 tot 3 jaar'], ['3-10', '3 tot 10 jaar'], ['10+', 'Langer dan 10 jaar']] },
    { key: 'guests', type: 'one', eyebrow: 'Je gasten', title: 'Wie zijn je gasten vooral?', sub: 'Toeristen die één keer komen, of gasten die vaak terugkomen en reserveren?',
      note: function () { return 'Vaste gasten openen een mail van hun eigen restaurant veel vaker dan welke advertentie ook.'; },
      opts: [['toeristen', 'Vooral toeristen en eenmalige gasten'], ['mix', 'Een mix van allebei'], ['vast', 'Vooral vaste gasten die vaak terugkomen']] },
    { key: 'reservePct', type: 'split', eyebrow: 'Je omzet', title: 'Reserveringen of binnenlopers?', sub: 'Schuif naar hoeveel van je omzet uit reserveringen komt, en hoeveel uit gasten die gewoon binnenlopen.',
      note: function () { return 'Elke online reservering is een e-mailadres. Samen is dat je gastenlijst.'; } },
    { key: 'system', type: 'one', eyebrow: 'Reserveren', title: 'Hoe reserveren gasten bij jou?',
      note: function () { return 'Zenchef, Formitable en de meeste andere systemen bewaren de e-mailadressen van je gasten al voor je.'; },
      opts: [['Zenchef', 'Zenchef'], ['Formitable', 'Formitable'], ['TheFork', 'TheFork'], ['Resengo', 'Resengo'], ['OpenTable', 'OpenTable'], ['Guestplan', 'Guestplan'], ['Anders', 'Een ander systeem'], ['telefoon', 'Telefoon of mail'], ['geen', 'Niet, alleen binnenlopen']] },
    { key: 'seats', type: 'range', eyebrow: 'Je zaak', title: 'Hoeveel zitplaatsen heb je?', sub: 'Binnen en buiten samen. Een schatting is goed.', min: 10, max: 300, step: 5, unit: 'zitplaatsen',
      note: function () { return 'Hiermee rekenen we straks uit hoeveel extra reserveringen realistisch zijn. Geen luchtfietserij.'; } },
    { key: 'list', type: 'one', eyebrow: 'Je gastenlijst', title: 'Hoeveel e-mailadressen van gasten heb je ongeveer?',
      note: function () { return 'Geen idee? Geen probleem. In je reserveringssysteem zie je het in één klik.'; },
      opts: [['geen', 'Geen'], ['lt500', 'Minder dan 500'], ['500-2000', '500 tot 2.000'], ['2000+', 'Meer dan 2.000'], ['weetniet', 'Geen idee']] },
    { key: 'mailing', type: 'one', eyebrow: 'E-mail', title: 'Mail je je gasten nu?',
      note: function () { return 'Een restaurant mailen is geen spam. Gasten die al eens geweest zijn, willen horen wat er nieuw is.'; },
      opts: [['nooit', 'Nooit'], ['soms', 'Af en toe', 'Bijvoorbeeld met kerst'], ['vast', 'Vast, elke maand of vaker']] },
    { key: 'quietDays', type: 'days', eyebrow: 'Je week', title: 'Wat zijn je rustigste dagen?', sub: 'Kies er één of meer. Zit je elke dag vol? Ga dan gewoon verder.',
      note: function () { return 'Juist de rustige dagen zijn het makkelijkst te vullen, met gasten die je al kent.'; },
      opts: [['ma', 'Ma'], ['di', 'Di'], ['wo', 'Wo'], ['do', 'Do'], ['vr', 'Vr'], ['za', 'Za'], ['zo', 'Zo']] },
    { key: 'risks', type: 'multi', eyebrow: 'Realiteit', title: 'Wat gebeurt er als je niks verandert?', sub: 'Stilstaan kost vaak meer dan je denkt. Wat speelt er bij jou?',
      note: function () { return 'Eerlijk antwoorden helpt. Je ziet zo precies wat er voor jou in zit.'; },
      opts: [['legetafels', 'Lege tafels blijven leeg'], ['concurrent', 'De zaak verderop pakt je gasten'], ['google', 'Je zakt verder weg in Google'], ['omzet', 'Omzet mislopen op rustige dagen'], ['uitoog', 'Vaste gasten raken je uit het oog'], ['commissie', 'Blijven betalen aan platforms']] },
    { key: 'contact', type: 'contact', eyebrow: 'Bijna klaar', title: 'Je scan is klaar.', sub: 'Laat je gegevens achter en zie direct je Boost Score, je plek in Google en hoeveel extra reserveringen erin zitten.',
      note: function () { var p = S.place || {}; return '<b>' + esc(p.name || 'Je restaurant') + '</b> is gescand. Je score staat klaar.'; } }
  ];

  var stepEl = $('#step'), nextBtn = $('#next'), backBtn = $('#back');
  function enterFlow() {
    scan.classList.remove('is-on'); document.body.style.overflow = '';
    $('#s-intro').hidden = true; $('#s-flow').hidden = false;
    var p = S.place;
    $('#sideName').textContent = p.name;
    $('#sideMeta').innerHTML = (p.rating ? '<span class="stars">★</span><span>' + nl1(p.rating) + '</span><span>' + nlInt(p.reviews) + ' reviews</span>' : '') + (p.city ? '<span>' + esc(p.city) + '</span>' : '') + (p.type ? '<span>' + esc(p.type) + '</span>' : '');
    $('#sideBy').textContent = p.photoBy && p.photoBy.length ? "Foto's via Google: " + p.photoBy.join(', ') : (p.photos.length ? "Foto's via Google" : '');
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
    var p = Math.round(i / Q.length * 100);
    $('#progLbl').textContent = 'Vraag ' + (i + 1) + ' van ' + Q.length;
    $('#progPct').textContent = p + '%';
    $('#progBar').style.width = Math.max(4, p) + '%';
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
      h += '<div class="slide"><div class="slide__val"><b id="sv">' + a[d.key] + '</b><span>' + esc(d.unit) + '</span></div>' +
        '<input class="range" id="rng" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + a[d.key] + '" aria-label="' + esc(d.title) + '">' +
        '<div class="slide__scale"><span>' + d.min + '</span><span>' + d.max + '+</span></div></div>';
    } else if (d.type === 'contact') {
      var c = S.contact;
      h += '<div class="teaser" aria-hidden="true"><b>7,4</b><p>Jouw Boost Score<small>Met je plek in Google en je groeipotentie</small></p></div>' +
        '<div class="contact"><input class="inp" id="cName" autocomplete="name" placeholder="Je naam" value="' + esc(c.name || '') + '">' +
        '<div class="contact__two"><input class="inp" id="cEmail" type="email" inputmode="email" autocomplete="email" placeholder="E-mailadres" value="' + esc(c.email || '') + '">' +
        '<input class="inp" id="cPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Telefoonnummer" value="' + esc(c.phone || '') + '"></div>' +
        '<p class="err" id="cErr" role="alert"></p>' +
        '<p class="fine">We gebruiken je gegevens alleen om je over deze scan te benaderen. Geen nieuwsbrief, geen spam. <a href="/privacy" target="_blank" rel="noopener">Privacy</a></p></div>';
    }
    stepEl.className = 'step' + (back ? ' is-back' : '');
    void stepEl.offsetWidth; // restart the slide-in
    stepEl.innerHTML = h;
    backBtn.style.visibility = i === 0 ? 'hidden' : '';
    nextBtn.innerHTML = (d.type === 'contact' ? 'Toon mijn Boost Score' : 'Volgende') + ' ' + ARROW;
    $('#kbd').hidden = !(d.opts && d.type !== 'days');
    var note = $('#sideNote'); note.classList.remove('is-on');
    setTimeout(function () { note.innerHTML = d.note ? d.note() : ''; if (note.innerHTML) note.classList.add('is-on'); }, 250);
    wire(d);
    update();
    if (d.type === 'contact') setTimeout(function () { var f = $('#cName'); if (f && innerWidth > 999) f.focus({ preventScroll: true }); }, 400);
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
        } else $('#sv').textContent = v >= +rng.max ? rng.max + '+' : v;
      };
      rng.addEventListener('input', paint); paint();
    }
    $$('.inp', stepEl).forEach(function (f) { f.addEventListener('input', function () { f.classList.remove('bad'); $('#cErr').textContent = ''; update(); }); });
  }

  function choose(d, b) {
    var a = S.answers, v = b.dataset.v;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (d.type === 'one') {
      a[d.key] = v;
      $$('.opt', stepEl).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      update();
      clearTimeout(choose.t); choose.t = setTimeout(go, RM ? 0 : 340);   // one answer: straight on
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
    return true;   // sliders have a value, days may stay empty, contact checks on submit
  }
  function update() { var d = Q[S.i]; nextBtn.disabled = !ready(d); }

  function go() {
    var d = Q[S.i];
    if (!ready(d)) return;
    if (d.type === 'contact') return submit();
    render(S.i + 1, false);
    if (innerWidth < 1000) scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }
  nextBtn.addEventListener('click', go);
  backBtn.addEventListener('click', function () { if (S.i > 0) render(S.i - 1, true); });
  stepEl.addEventListener('submit', function (e) { e.preventDefault(); go(); });
  document.addEventListener('keydown', function (e) {
    if ($('#s-flow').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var d = Q[S.i], inField = /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'range';
    if (e.key === 'Enter' && (!inField || d.type === 'contact')) { e.preventDefault(); go(); return; }
    if (inField || !d.opts) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= d.opts.length) { var b = $$('.opt', stepEl)[n - 1]; if (b) choose(d, b); }
  });

  /* ---------------- submit → result ---------------- */
  function submit() {
    var name = $('#cName'), email = $('#cEmail'), phone = $('#cPhone'), err = $('#cErr');
    S.contact = { name: name.value.trim(), email: email.value.trim(), phone: phone.value.trim() };
    var bad = [];
    if (S.contact.name.length < 2) bad.push(name);
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(S.contact.email)) bad.push(email);
    if (S.contact.phone.replace(/\D/g, '').length < 9) bad.push(phone);
    bad.forEach(function (f) { f.classList.add('bad'); });
    if (bad.length) { err.textContent = 'Vul je naam, een geldig e-mailadres en je telefoonnummer in.'; bad[0].focus(); return; }
    nextBtn.disabled = true; nextBtn.innerHTML = 'Je score wordt berekend…';
    var a = S.answers;
    api('submit', { scan_id: S.scanId, contact: S.contact, answers: a }).then(function (j) {
      nextBtn.disabled = false; nextBtn.innerHTML = 'Toon mijn Boost Score ' + ARROW;
      if (!j.ok) { err.textContent = j.message || 'Er ging iets mis. Probeer het opnieuw.'; return; }
      showResult(j.score, j.ranks);
    });
  }

  var GOAL_HOW = {
    doordeweeks: ['Vollere doordeweekse dagen', 'Een mail met een reden om dinsdag te komen, naar gasten die al eens geweest zijn.'],
    vastegasten: ['Meer vaste gasten', 'Na het bezoek een persoonlijke mail, en een uitnodiging als ze een tijdje niet geweest zijn.'],
    google: ['Hoger in Google', 'Meer verse reviews en een compleet profiel. Daar kijkt Google het meest naar.'],
    reviews: ['Meer en betere reviews', 'Een vriendelijke vraag om een review, op het moment dat de gast het meest tevreden is.'],
    onafhankelijk: ['Minder afhankelijk van platforms', 'Je eigen gastenlijst, zodat gasten direct bij jou reserveren, zonder commissie.'],
    events: ['Feestdagen en events vol', 'Kerst, Moederdag en je eigen events vullen via je eigen gastenlijst, weken van tevoren.']
  };
  var RISK = { legetafels: 'Lege tafels blijven leeg', concurrent: 'De zaak verderop pakt je gasten', google: 'Je zakt verder weg in Google', omzet: 'Omzet mislopen op rustige dagen', uitoog: 'Vaste gasten raken je uit het oog', commissie: 'Blijven betalen aan platforms' };

  function showResult(sc, ranks) {
    $('#s-flow').hidden = true; $('#s-intro').hidden = true; $('#s-res').hidden = false;
    clearInterval(showT);
    scrollTo(0, 0);
    var p = S.place || {};
    $('#resLbl').textContent = 'Boost Score · ' + (p.name || '');
    var t = sc.total >= 8 ? ['Sterk. Nu de laatste stappen naar de top.', 'Je staat er goed voor op Google. De winst zit nu in je eigen gasten vaker terug laten komen.']
      : sc.total >= 6 ? ['Goede basis. Maar je laat gasten liggen.', 'Gasten vinden je, maar er gaan nog te veel tafels naar de buren. Met een paar slimme stappen trek je dit omhoog.']
      : ['Hier zit veel meer in.', 'Je restaurant verdient meer gasten dan het nu krijgt. Het goede nieuws: dit is precies waar je de snelste winst haalt.'];
    $('#resTitle').textContent = t[0]; $('#resText').textContent = t[1];
    setTimeout(function () { countUp($('#resScore'), sc.total, 1800, nl1); }, 300);
    setTimeout(function () { countUp($('#resPot'), sc.potential, 1400, nl1); }, 1700);

    $('#pillars').innerHTML = sc.pillars.map(function (x) {
      return '<div class="pil"><div class="pil__top"><span>' + esc(x.label) + '</span><b>' + nl1(x.score) + '</b></div><div class="pil__bar"><i data-w="' + x.score * 10 + '"></i></div><p>' + esc(x.line) + '</p></div>';
    }).join('');
    var icon = { fix: '!', chance: '↗', good: '✓' };
    $('#finds').innerHTML = sc.findings.map(function (f) {
      return '<div class="find find--' + f.tone + '"><i aria-hidden="true">' + icon[f.tone] + '</i><b>' + esc(f.title) + '</b><p>' + esc(f.text) + '</p></div>';
    }).join('');
    $('#estNum').textContent = sc.estimate.low + '–' + sc.estimate.high;
    $('#estNote').textContent = sc.estimate.note;

    var a = S.answers;
    $('#echoGoals').innerHTML = (a.goals.length ? a.goals : ['vastegasten', 'doordeweeks']).map(function (g) {
      var x = GOAL_HOW[g]; return x ? '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>' : '';
    }).join('');
    var risks = a.risks.map(function (r) { return RISK[r]; }).filter(Boolean);
    $('#echoRisks').innerHTML = (risks.length ? risks : ['Lege tafels blijven leeg', 'Omzet mislopen op rustige dagen']).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');

    // bars grow when they come into view
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; io.unobserve(e.target); } }); }, { threshold: .4 });
    $$('.pil__bar i').forEach(function (i) { io.observe(i); });

    $('#sessLead').textContent = 'Een kwartier met Jiang, online. We lopen je score van ' + nl1(sc.total) + ' samen door en je gaat weg met een concreet plan om naar de ' + nl1(sc.potential) + ' te gaan. Ook als je daarna niet met ons verder gaat.';
    mountBooking();
    fitAll();
  }

  function mountBooking() {
    var card = $('#sessCard'); if (card.querySelector('[data-booking]')) return;
    var p = S.place || {}, c = S.contact;
    var w = document.createElement('div');
    w.className = 'wgt';
    var attrs = { 'data-booking': '', 'data-icon': '/site/restaurants-poster/img/sw-icon.png', 'data-title': 'Gratis Boost-sessie met Jiang',
      'data-name': c.name || '', 'data-company': p.name || '', 'data-site': p.website || p.mapsUrl || '', 'data-email': c.email || '', 'data-phone': c.phone || '',
      'data-source': 'boost-scan', 'data-source-note': 'off' };
    Object.keys(attrs).forEach(function (k) { w.setAttribute(k, attrs[k]); });
    card.appendChild(w);
    var s = document.createElement('script'); s.src = '/site/booking.js?v=9'; document.body.appendChild(s);
  }

  /* ---------------- start ---------------- */
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(fitAll);
  if (MOCK && qs.get('stap') === 'resultaat') {
    mock('place', {}).then(function (j) {
      S.place = j.place; S.scanId = j.scan_id;
      Object.assign(S.answers, { years: '3-10', guests: 'mix', reservePct: 65, system: 'Zenchef', seats: 80, list: '500-2000', mailing: 'nooit', quietDays: ['di', 'wo'], pains: ['doordeweeks', 'gegevens'], goals: ['doordeweeks', 'vastegasten', 'google'], risks: ['legetafels', 'concurrent'] });
      S.contact = { name: 'Test Persoon', email: 'test@example.com', phone: '0612345678' };
      return mock('submit', {});
    }).then(function (j) { showResult(j.score, j.ranks); });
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
        if (action === 'submit') return res({ ok: true, ranks: { cityQuery: 'restaurant Sittard', cityRank: 9 }, score: {
          total: 6.4, potential: 8.7,
          pillars: [{ key: 'google', label: 'Google-reputatie', score: 7.6, line: '4,5 sterren, 312 reviews' }, { key: 'vindbaar', label: 'Vindbaarheid', score: 5.1, line: 'Plek 9 bij "restaurant Sittard"' }, { key: 'potentie', label: 'Potentie e-mail', score: 8.8, line: 'Veel ruimte voor extra reserveringen' }],
          findings: [
            { tone: 'fix', title: 'Plek 9 op Google', text: 'Bij "restaurant Sittard" sta je buiten de top 3. De top 3 krijgt de meeste klikken en reserveringen.' },
            { tone: 'fix', title: 'Profiel niet compleet', text: 'Op je Google-profiel ontbreekt: beschrijving. Een compleet profiel wordt vaker getoond.' },
            { tone: 'chance', title: 'Je grootste kans', text: 'Via Zenchef heb je al de e-mailadressen van je gasten. Je mailt ze nu niet: daar liggen extra reserveringen voor het oprapen.' },
            { tone: 'chance', title: 'Rustige dagen vullen', text: 'Een mail met een reden om op dinsdag en woensdag te komen, naar gasten die al eens geweest zijn.' },
            { tone: 'good', title: '4,5 sterren', text: 'Uit 312 reviews. Gasten zijn duidelijk blij met je.' }],
          estimate: { low: 7, high: 15, note: 'Voorzichtige schatting per maand, op basis van je zitplaatsen, je gasten en hoe je nu reserveringen krijgt.' } } });
        res({ ok: false });
      }, action === 'place' ? 900 : 250);
    });
  }
})();
