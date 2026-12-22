/* Restaurant lead pages (/v/<slug>) in the look of /restaurants. One file for every lead page, loaded after
   /site/booking.js: the fitted headings, the video player, the planner that opens on "Kies een moment", the cases
   and the questions under it, and the lead-engine beacons. Change the cases or the questions here and nowhere else.
   Each part stands on its own: if one fails, the others (the beacons above all) still run. */

/* ---------- 1. headings, player, planner ---------- */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches, wide = window.matchMedia('(min-width: 900px)');
  var v = document.getElementById('loom'), play = document.getElementById('play'), bar = document.getElementById('bar');
  var player = document.getElementById('player'), plan = document.getElementById('plan');

  /* Fitted type, as on /restaurants: a heading is cut into rows of about the same length, every row gets the same
     size and the same width (the font's width axis does the justifying). */
  var LH = parseFloat(getComputedStyle(root).getPropertyValue('--lh-shout')) || 0.76;
  function rowsFor(text) {
    var words = text.replace(/\s+/g, ' ').trim().split(' '), n = words.length, best = [words.join(' ')];
    function score(rows) {
      var len = rows.map(function (r) { return r.length; }), mx = Math.max.apply(null, len), mn = Math.min.apply(null, len);
      // long rows mean small type; a row less than half the longest would need stretched letters
      return mx + (mx / mn > 2.2 ? 6 : 0) + rows.length * 0.5 - (/^Welkom,( team)?$/.test(rows[0]) ? 0.25 : 0);
    }
    var cut = function (a, b) { return words.slice(a, b).join(' '); }, i, j, c;
    for (i = 1; i < n; i++) {
      c = [cut(0, i), cut(i, n)]; if (score(c) < score(best)) best = c;
      for (j = i + 1; j < n; j++) { c = [cut(0, i), cut(i, j), cut(j, n)]; if (score(c) < score(best)) best = c; }
    }
    return best;
  }
  function build(el) {
    if (el.getAttribute('data-built')) return;
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', text); el.setAttribute('data-built', '1'); el.textContent = '';
    rowsFor(text).forEach(function (t) { var s = document.createElement('span'); s.className = 'row'; s.setAttribute('aria-hidden', 'true'); s.textContent = t; el.appendChild(s); });
  }
  function em(row, w) { row.style.fontVariationSettings = '"wght" 900, "wdth" ' + w; return row.getBoundingClientRect().width / 100; }
  function fitEven(block, Hmax, Wmax) {
    build(block);
    var rows = [].slice.call(block.querySelectorAll('.row'));
    rows.forEach(function (r) { r.style.fontSize = '10px'; r.style.letterSpacing = ''; });   // so the block shows the width of its own column
    var W = Math.min(block.clientWidth, Wmax || 1e9);
    if (!rows.length || W <= 0) return;
    rows.forEach(function (r) { r.style.fontSize = '100px'; });
    var lo = rows.map(function (r) { return em(r, 62); }), hi = rows.map(function (r) { return em(r, 125); });
    var fs = W / Math.max.apply(null, lo);
    if (Hmax) fs = Math.min(fs, Hmax / (rows.length * LH));
    var target = Math.max(Math.min(W, fs * Math.min.apply(null, hi)), fs * Math.max.apply(null, lo));
    rows.forEach(function (r, i) {
      var a = 62, b = 125, n, m;
      if (lo[i] * fs >= target) b = 62; else if (hi[i] * fs <= target) a = 125;
      else for (n = 0; n < 10; n++) { m = (a + b) / 2; if (em(r, m) * fs > target) b = m; else a = m; }
      var w = Math.round((a + b) / 2 * 10) / 10, got = em(r, w) * fs, len = r.textContent.length;
      r.style.fontSize = fs.toFixed(2) + 'px';
      if (target - got > 1 && len > 1) r.style.letterSpacing = ((target - got) / len / fs).toFixed(4) + 'em';
    });
    block.classList.add('is-fit');
  }
  function fitAll() {
    var s1 = document.getElementById('shout'), s2 = document.getElementById('shout2'), s3 = document.getElementById('shout3');
    if (s1) fitEven(s1, innerHeight * (wide.matches ? 0.4 : 0.3));
    if (s2 && plan && !plan.hidden) fitEven(s2, innerHeight * (wide.matches ? 0.3 : 0.2));
    if (s3) fitEven(s3, innerHeight * 0.42, 1100);
  }
  window.swLeadFit = fitAll;
  var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(), fontsIn = false, rw = innerWidth, t;
  fonts.then(function () { fontsIn = true; });
  Promise.race([fonts, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () {
    fitAll(); window.leadReady = true;
    if (!fontsIn) fonts.then(fitAll);                      // slow connection: fit again once the real letters are in
  });
  // phones fire resize when the address bar slides away; only a new width changes the fit
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (Math.abs(innerWidth - rw) > 2 || !('ontouchstart' in window)) { rw = innerWidth; fitAll(); } }, 100); });

  /* The planner stays closed until someone asks for it. */
  function showPlan(scroll) {
    if (!plan) return;
    if (plan.hidden) { plan.hidden = false; plan.classList.add('is-reveal'); fitAll(); }
    if (scroll) plan.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start', inline: 'nearest' });
  }
  window.swLeadPlan = showPlan;
  document.addEventListener('click', function (e) {
    var go = e.target.closest && e.target.closest('[data-plan]');
    if (go) { e.preventDefault(); showPlan(true); }
  });
  // A link ending in #plan (/v/<slug>#plan) lands on the planner. Instant steps: a smooth scroll would be cancelled while the page still loads.
  if (plan && location.hash === '#plan') {
    showPlan(false);
    var toPlanTop = function () { window.scrollTo({ top: plan.getBoundingClientRect().top + window.scrollY - 12, behavior: 'instant' }); };
    toPlanTop();
    window.addEventListener('load', function () { if (Math.abs(plan.getBoundingClientRect().top - 12) > 40 && window.scrollY < 50) toPlanTop(); });
  }

  /* The video is ONE shared file (/v/media/jiang-vsl4.mp4) for every lead (23 Dec 2026; before that every lead had its
     own render of 6-12 MB, stored again with every Vercel deployment). What is personal is composed here, on the sizes
     of leadpage/loom_mac.py (1280x720): the screenshot of their website scrolls in a browser frame, Jiang talks in the
     bubble, the subtitles light up word by word. The page gives data-shot, data-domain and data-captions on the video. */
  if (v && player && v.getAttribute('data-shot')) (function () {
    var stage = document.createElement('div'), poster = v.getAttribute('poster');
    stage.className = 'stage'; stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<div class="stage__br"><div class="stage__bar"><i></i><i></i><i></i><span></span></div><div class="stage__view"><img alt="" decoding="async"></div></div>' +
      '<div class="stage__cap" hidden></div><img class="stage__still" alt="">';
    var view = stage.querySelector('.stage__view'), shot = view.querySelector('img'), cap = stage.querySelector('.stage__cap'), still = stage.querySelector('.stage__still');
    stage.querySelector('.stage__bar span').textContent = v.getAttribute('data-domain') || '';
    shot.src = v.getAttribute('data-shot');
    if (poster) still.src = poster; else still.hidden = true;
    v.removeAttribute('poster');
    player.insertBefore(stage, player.firstChild);
    player.classList.add('is-live');
    var caps = [], shown = -1, raf = 0;
    fetch(v.getAttribute('data-captions')).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) caps = j.captions; }).catch(function () {});
    function paint() {
      var now = v.currentTime || 0, travel = Math.max(0, shot.offsetHeight - view.clientHeight), i, n = -1;
      // hold on the top for 2.5 s, then one scroll down and back up per 64 s
      var y = reduce ? 0 : travel / 2 * (1 - Math.cos(2 * Math.PI * Math.max(0, now - 2.5) / 64));
      shot.style.transform = 'translate3d(0,' + (-y).toFixed(1) + 'px,0)';
      if (!v.ended) for (i = 0; i < caps.length; i++) if (now >= caps[i][0][0] && now < caps[i][caps[i].length - 1][1]) { n = i; break; }
      if (n !== shown) {
        shown = n; cap.hidden = n < 0; cap.textContent = '';
        if (n >= 0) caps[n].forEach(function (w) { var b = document.createElement('b'); b.textContent = w[2]; cap.appendChild(b); });
      }
      if (n >= 0) caps[n].forEach(function (w, k) { cap.children[k].className = now >= w[0] && now < w[1] ? 'is-now' : ''; });
    }
    function loop() { paint(); raf = v.paused || v.ended ? 0 : requestAnimationFrame(loop); }
    v.addEventListener('play', function () { still.hidden = true; player.classList.add('is-started'); if (!raf) raf = requestAnimationFrame(loop); });
    ['pause', 'seeked', 'ended'].forEach(function (n) { v.addEventListener(n, paint); });
    addEventListener('resize', paint);
    stage.addEventListener('click', function () { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
  })();

  /* The video: one tap plays, the next tap pauses. Never native controls, so no fullscreen button. */
  if (!v || !play || !player) return;
  v.controls = false;
  function toggle() { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
  play.addEventListener('click', toggle);
  v.addEventListener('click', function (e) { e.preventDefault(); toggle(); });
  v.addEventListener('dblclick', function (e) { e.preventDefault(); });
  v.addEventListener('play', function () { player.classList.add('is-on'); });
  v.addEventListener('pause', function () { player.classList.remove('is-on'); play.setAttribute('aria-label', v.ended ? 'Speel de video af' : 'Speel verder'); });
  v.addEventListener('webkitbeginfullscreen', function () { if (v.webkitExitFullscreen) v.webkitExitFullscreen(); });
  // Video length like Loom: '35 sec' or '1 min' before the start, 'nog 0:42' when paused halfway, a countdown in the corner while it plays.
  var len = document.getElementById('len'), left = document.getElementById('left'), total = len ? parseFloat(len.getAttribute('data-sec')) || 0 : 0;
  function clock(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function whole(s) { s = Math.round(s); return s < 60 ? s + ' sec' : Math.round(s / 60) + ' min'; }
  function showTime() {
    if (!len || !left) return;
    if (isFinite(v.duration) && v.duration > 0) total = v.duration;
    if (!total) { len.hidden = true; return; }
    var now = v.ended ? 0 : v.currentTime;
    len.hidden = false; len.textContent = now > 0.5 ? 'nog ' + clock(total - now) : whole(total);
    left.textContent = clock(total - now);
  }
  ['loadedmetadata', 'durationchange', 'timeupdate', 'pause', 'ended'].forEach(function (n) { v.addEventListener(n, showTime); });
  showTime();
  v.addEventListener('timeupdate', function () { if (bar && v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  v.addEventListener('ended', function () {
    player.classList.remove('is-on');
    [].forEach.call(document.querySelectorAll('.hero [data-plan]'), function (cta) { cta.classList.remove('is-nudge'); void cta.offsetWidth; cta.classList.add('is-nudge'); });
  });
})();

/* ---------- 2. cases and questions, right after the planner ---------- */
/* Akropolis Geleen, La Bodega Maastricht and Dé Wieëtsjaf Kerkrade, with the numbers from /restaurants.
   The questions are the doubts an owner has before booking. Never explain the method here. */
(function () {
  'use strict';
  try {
    var plan = document.getElementById('plan');
    if (!plan || document.getElementById('rcases')) return;
    var IMG = '/site/restaurants-poster/img/';
    var CASES = [
      { days: '12 dagen', name: 'Akropolis, Geleen', photo: 'akropolis.webp', w: 1280, h: 871, alt: 'Het interieur van Akropolis in Geleen',
        facts: [['14', 'extra reserveringen'], ['± €1.700', 'extra omzet, geschat'], ['+264', 'Google-reviews, van 812 naar 1.076']] },
      { days: '15 dagen', name: 'La Bodega, Maastricht', photo: 'labodega.webp', w: 1280, h: 721, alt: 'Het terras van La Bodega in Maastricht',
        facts: [['9', 'reserveringen voor Sangria Nights'], ['+300', 'Google-reviews, van 1.300 naar 1.600'], ['+598', 'Google-reviews sinds de start']] },
      { days: '10 dagen', name: 'Dé Wieëtsjaf, Kerkrade', photo: 'wieetsjaf.webp', w: 1280, h: 854, alt: 'De bar van Dé Wieëtsjaf in Kerkrade',
        facts: [['+174', 'Google-reviews, van 766 naar 940'], ['+23%', 'meer reviews in één keer'], ['4,6', 'sterren op Google']] }
    ];
    var FAQ = [
      ['Ga je mij duizenden euro’s per maand vragen?', 'Nee. Veel bureaus vragen duizenden euro’s per maand voor een paar foto’s en filmpjes. Zo werken wij niet: je betaalt een eerlijk bedrag dat in verhouding staat tot de resultaten die we voor je neerzetten.'],
      ['Gaan jullie advertenties draaien?', 'Nee, we draaien geen advertenties. Je hoeft dus ook geen advertentiebudget vrij te maken.'],
      ['Werkt dit ook voor mijn restaurant?', 'Dat zoeken we samen uit in het gesprek. Past het niet bij jouw zaak, dan zeg ik dat eerlijk.'],
      ['Ik heb al iemand voor social media of marketing.', 'Prima, dat kan gewoon blijven. Dit staat daar los van en zit niemand in de weg.'],
      ['Hoe snel merk ik er iets van?', 'Bij Akropolis in Geleen leverde het 14 extra reserveringen en 264 nieuwe Google-reviews op, binnen 12 dagen tijd.']
    ];
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    var s = document.createElement('section');
    s.className = 's g-ink results'; s.id = 'rcases'; s.setAttribute('aria-labelledby', 'shout3');
    s.innerHTML = '<div class="wrap">' +
      '<div class="results__head"><h2 class="fit" id="shout3">Dit deden we voor andere restaurants.</h2>' +
        '<p class="lead">Drie restaurants in Limburg, en wat tien tot vijftien dagen voor ze deden.</p></div>' +
      '<ul class="cases">' + CASES.map(function (c) {
        return '<li class="case"><figure class="case__ph"><img src="' + IMG + c.photo + '" width="' + c.w + '" height="' + c.h + '" alt="' + esc(c.alt) + '" loading="lazy" decoding="async"></figure>' +
          '<p class="case__days">' + esc(c.days) + '</p><h3 class="case__name">' + esc(c.name) + '</h3>' +
          '<ul class="case__facts">' + c.facts.map(function (f) { return '<li><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></li>'; }).join('') + '</ul></li>';
      }).join('') + '</ul>' +
      '<div class="more"><p>Meer dan 25 restaurants gingen jullie voor.</p><a class="btn btn--milk" href="#plan" data-plan>Kies een moment</a></div></div>';
    plan.parentNode.insertBefore(s, plan.nextSibling);

    var f = document.createElement('section');
    f.className = 's g-milk faq'; f.id = 'rfaq'; f.setAttribute('aria-labelledby', 'rfaqTitle');
    f.innerHTML = '<div class="wrap faq__in"><h2 id="rfaqTitle">Vragen?</h2><div>' +
      FAQ.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') +
      '<div class="more"><p>Nog een andere vraag? Stel hem gerust in het gesprek.</p><a class="btn btn--ink" href="#plan" data-plan>Kies een moment</a></div></div></div>';
    s.parentNode.insertBefore(f, s.nextSibling);
    if (window.leadReady && window.swLeadFit) window.swLeadFit();
  } catch (e) { /* the video and the planner stay as they are */ }
})();

/* ---------- 3. SW lead engine: page view, play, 50 %, end and plan-open beacons ---------- */
/* No cookies, no third parties. Skipped for Jiang himself: ?me=1 (or the SW Leads app) sets localStorage.sw_owner. */
(function () {
  'use strict';
  var ENDPOINT = 'https://urlpudzyeumiunaireeh.supabase.co/functions/v1/lead-signal';
  try {
    if (/[?&]me=1(&|$)/.test(location.search)) localStorage.setItem('sw_owner', '1');
    if (localStorage.getItem('sw_owner') === '1') return;
  } catch (e) {}
  var m = location.pathname.match(/\/v\/([a-z0-9-]+)/);
  if (!m || !navigator.sendBeacon) return;
  var slug = m[1], ua = /iPhone|iPad|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop', sent = {};
  function ping(type) {
    if (sent[type]) return;
    sent[type] = true;
    try { navigator.sendBeacon(ENDPOINT, JSON.stringify({ slug: slug, type: type, ua_hint: ua })); } catch (e) {}
  }
  ping('page_view');
  var v = document.getElementById('loom');
  if (v) {
    v.addEventListener('play', function () { ping('video_play'); });
    v.addEventListener('timeupdate', function () { if (v.duration && v.currentTime / v.duration >= 0.5) ping('video_50'); });
    v.addEventListener('ended', function () { ping('video_end'); });
  }
  var plan = document.getElementById('plan');
  if (plan) {
    var check = function () { if (!plan.hidden) ping('plan_open'); };
    new MutationObserver(check).observe(plan, { attributes: true, attributeFilter: ['hidden'] });
    check();
  }
})();
