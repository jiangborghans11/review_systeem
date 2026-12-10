/* Restaurant cases under the video on the restaurant lead pages (/v/<slug> with the booking widget's
   data-flow="restaurant"; Jiang, 4 Dec 2026): Akropolis Geleen, La Bodega Maastricht and Dé Wieëtsjaf Kerkrade,
   with the numbers from /restaurants. A new layout made for phones first: one card per restaurant, stacked
   (three columns from 980px), photo with logo and Google score, one big result, a before/after bar and two
   small tiles. No slideshow, no swiping. One file for every restaurant page: change it here and nowhere else.
   It adds itself right after the planner section (#plan) and never touches the video, the planner or tracking.
   Any error leaves the page as it was. */
(function () {
  'use strict';
  try {
    var plan = document.getElementById('plan');
    if (!plan || document.getElementById('rcases')) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var M = '/site/media/';
    var CASES = [
      { name: 'Akropolis', place: 'Geleen', photo: M + 'restaurants/akropolis.jpg', pos: '50% 55%', alt: 'Interieur van Akropolis in Geleen',
        logo: M + 'restaurants/logo-akropolis-heart.png', logoClass: 'rc__logo--dark', score: '4,4', total: '1.580',
        big: 264, bigLabel: 'nieuwe reviews op Google', from: 812, to: 1076, days: 12,
        tiles: [['14', 'extra reserveringen'], ['± €1.700', 'extra omzet, geschat']] },
      { name: 'La Bodega', place: 'Maastricht', photo: M + 'restaurants/labodega.jpg', pos: '50% 50%', alt: 'Het terras van La Bodega in Maastricht',
        logo: M + 'logo-labodega.png', score: '4,5', total: '1.898',
        big: 300, bigLabel: 'nieuwe reviews op Google', from: 1300, to: 1600, days: 15,
        tiles: [['9', 'reserveringen uit Sangria Nights'], ['+598', 'reviews sinds de start']] },
      { name: 'Dé Wieëtsjaf', place: 'Kerkrade', photo: M + 'restaurants/wieetsjaf.jpg', pos: '40% 50%', alt: 'De bar van Dé Wieëtsjaf in Kerkrade',
        logo: M + 'restaurants/logo-wieetsjaf.png', logoClass: 'rc__logo--round', score: '4,6', total: '1.267',
        big: 174, bigLabel: 'nieuwe reviews op Google', from: 766, to: 940, days: 10,
        tiles: [['+23%', 'meer reviews in één keer'], ['4,6 ★', 'score op Google']] }
    ];
    var nl = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    var css = '' +
      '.rc{width:100%;display:grid;justify-items:center;gap:28px;text-align:center}' +
      '.rc__head{max-width:640px;display:grid;gap:10px;padding:0 4px}' +
      '.rc__eyebrow{font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--blue,#0071e3)}' +
      '.rc__head h2{font-size:clamp(30px,6.4vw,46px);line-height:1.06;letter-spacing:-.035em;font-weight:700;margin:0;text-wrap:balance}' +
      '.rc__head p{margin:0;font-size:clamp(16px,2.2vw,19px);line-height:1.45;color:var(--muted,#6e6e73);text-wrap:pretty}' +
      '.rc__grid{width:min(1080px,100%);display:grid;grid-template-columns:minmax(0,1fr);gap:18px;justify-items:center;text-align:left}' +
      '.rc__card{width:min(560px,100%);background:#fff;border-radius:28px;overflow:hidden;' +
        'box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04),0 24px 60px rgba(30,60,120,.12)}' +
      '.rc__photo{position:relative;aspect-ratio:16/10;background:#1d1d1f;overflow:hidden}' +
      '.rc__photo>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.rc__photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.62))}' +
      '.rc__score{position:absolute;top:12px;right:12px;z-index:1;display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 11px;border-radius:980px;' +
        'background:rgba(255,255,255,.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-size:13px;font-weight:600;color:#1d1d1f;font-variant-numeric:tabular-nums}' +
      '.rc__score i{font-style:normal;color:#f5a623;font-size:14px}' +
      '.rc__id{position:absolute;left:14px;right:14px;bottom:14px;z-index:1;display:flex;align-items:center;gap:12px;color:#fff}' +
      '.rc__logo{flex:none;width:56px;height:56px;border-radius:15px;background:#fff;display:grid;place-items:center;padding:7px;overflow:hidden;' +
        'box-shadow:0 0 0 1px rgba(255,255,255,.18),0 4px 14px rgba(0,0,0,.3)}' +
      '.rc__logo img{max-width:100%;max-height:100%;object-fit:contain}' +
      '.rc__logo--dark{background:#0b0b0c;padding:11px}' +
      '.rc__logo--round{background:#0b0b0c;padding:0}.rc__logo--round img{width:100%;height:100%;max-width:none;max-height:none;transform:scale(1.04)}' +
      '.rc__id b{display:block;font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.15}' +
      '.rc__id span{display:block;font-size:14px;opacity:.85}' +
      '.rc__body{padding:20px 20px 22px;display:grid;gap:16px}' +
      '.rc__big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}' +
      '.rc__big b{font-size:52px;line-height:1;font-weight:700;letter-spacing:-.045em;color:var(--blue,#0071e3);font-variant-numeric:tabular-nums}' +
      '.rc__big span{font-size:16px;font-weight:600;line-height:1.3;color:#1d1d1f;max-width:15ch}' +
      '.rc__days{display:inline-flex;align-items:center;gap:6px;justify-self:start;height:30px;padding:0 12px;border-radius:980px;background:#eaf3ff;color:var(--blue,#0071e3);font-size:14px;font-weight:600;margin-top:-6px}' +
      '.rc__days svg{width:15px;height:15px}' +
      '.rc__bars{display:grid;gap:8px}' +
      '.rc__bar{display:grid;grid-template-columns:44px minmax(0,1fr) 54px;align-items:center;gap:10px;font-size:13px;color:var(--muted,#6e6e73);font-variant-numeric:tabular-nums}' +
      '.rc__bar em{font-style:normal;text-align:right;font-weight:600;color:#1d1d1f}' +
      '.rc__track{height:10px;border-radius:10px;background:#f2f2f7;overflow:hidden}' +
      '.rc__track i{display:block;height:100%;border-radius:10px;width:var(--w);background:#c7c7cc;transform-origin:left;transition:transform 1.1s cubic-bezier(.22,1,.36,1)}' +
      '.rc__bar--after .rc__track i{background:linear-gradient(90deg,#0a84ff,#0071e3)}' +
      '.rc__card.is-pre .rc__track i{transform:scaleX(0)}' +
      '.rc__tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.rc__tile{background:#f5f5f7;border-radius:16px;padding:13px 14px 14px;display:grid;gap:3px;align-content:start}' +
      '.rc__tile b{font-size:24px;font-weight:700;letter-spacing:-.03em;line-height:1.1;color:#1d1d1f;font-variant-numeric:tabular-nums}' +
      '.rc__tile span{font-size:13px;line-height:1.35;color:var(--muted,#6e6e73)}' +
      '.rc__more{display:grid;justify-items:center;gap:14px}' +
      '.rc__more p{margin:0;font-size:15px;color:var(--muted,#6e6e73)}' +
      '@media (min-width:980px){.rc__grid{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}.rc__card{width:100%}' +
        '.rc__big b{font-size:46px}.rc__body{padding:18px 18px 20px}}' +
      '@media (max-width:380px){.rc__big b{font-size:44px}.rc__tile b{font-size:21px}.rc__body{padding:18px 16px 20px}}' +
      '@media (prefers-reduced-motion:reduce){.rc__track i{transition:none}.rc__card.is-pre .rc__track i{transform:none}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var cards = CASES.map(function (c) {
      var max = Math.max(c.from, c.to);
      return '<article class="rc__card is-pre">' +
        '<div class="rc__photo"><img src="' + c.photo + '" alt="' + esc(c.alt) + '" loading="lazy" decoding="async" style="object-position:' + c.pos + '">' +
          '<span class="rc__score"><i aria-hidden="true">★</i>' + c.score + ' · ' + c.total + ' reviews</span>' +
          '<div class="rc__id"><span class="rc__logo ' + (c.logoClass || '') + '"><img src="' + c.logo + '" alt="" loading="lazy"></span>' +
            '<div><b>' + esc(c.name) + '</b><span>' + esc(c.place) + '</span></div></div></div>' +
        '<div class="rc__body">' +
          '<div class="rc__big"><b data-to="' + c.big + '">+' + c.big + '</b><span>' + c.bigLabel + '</span></div>' +
          (c.days ? '<div class="rc__days"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.75V8l2.25 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Binnen ' + c.days + ' dagen</div>' : '') +
          '<div class="rc__bars" aria-label="Google-reviews van ' + nl(c.from) + ' naar ' + nl(c.to) + '">' +
            '<div class="rc__bar"><span>Voor</span><span class="rc__track"><i style="--w:' + (c.from / max * 100).toFixed(1) + '%"></i></span><em>' + nl(c.from) + '</em></div>' +
            '<div class="rc__bar rc__bar--after"><span>Na</span><span class="rc__track"><i style="--w:100%"></i></span><em>' + nl(c.to) + '</em></div>' +
          '</div>' +
          '<div class="rc__tiles">' + c.tiles.map(function (t) { return '<div class="rc__tile"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>' +
        '</div></article>';
    }).join('');

    var s = document.createElement('section');
    s.className = 'rc'; s.id = 'rcases'; s.setAttribute('aria-labelledby', 'rcasesTitle');
    s.innerHTML =
      '<div class="rc__head"><div class="rc__eyebrow">Resultaten</div>' +
        '<h2 id="rcasesTitle">Dit deden we voor andere restaurants.</h2>' +
        '<p>Drie zaken uit Limburg. De cijfers komen rechtstreeks van Google.</p></div>' +
      '<div class="rc__grid">' + cards + '</div>' +
      '<div class="rc__more"><p>Meer dan 25 restaurants gingen jullie voor.</p>' +
        '<a class="btn btn--blue" href="#plan" data-rc-plan>Kies een moment</a></div>';
    plan.parentNode.insertBefore(s, plan.nextSibling);


    // FAQ under the cases (Jiang, 4 Dec 2026): the doubts an owner has before booking. Never explain the method here.
    var FAQ = [
      ['Ga je mij duizenden euro’s per maand vragen?', 'Nee. Veel bureaus vragen duizenden euro’s per maand voor een paar foto’s en filmpjes. Zo werken wij niet: je betaalt een eerlijk bedrag dat in verhouding staat tot de resultaten die we voor je neerzetten.'],
      ['Gaan jullie advertenties draaien?', 'Nee, we draaien geen advertenties. Je hoeft dus ook geen advertentiebudget vrij te maken.'],
      ['Werkt dit ook voor mijn restaurant?', 'Dat zoeken we samen uit in het gesprek. Past het niet bij jouw zaak, dan zeg ik dat eerlijk.'],
      ['Ik heb al iemand voor social media of marketing.', 'Prima, dat kan gewoon blijven. Dit staat daar los van en zit niemand in de weg.'],
      ['Hoe snel merk ik er iets van?', 'Bij Akropolis in Geleen leverde het 14 extra reserveringen en 264 nieuwe Google-reviews op, binnen 12 dagen tijd.']
    ];
    // One grouped card with hairlines; the answer slides open (grid rows 0fr -> 1fr), the chevron turns.
    var fcss = '' +
      '.rf{width:100%;display:grid;justify-items:center;gap:24px;text-align:center}' +
      '.rf__list{width:min(680px,100%);background:#fff;border-radius:24px;overflow:hidden;text-align:left;' +
        'box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04),0 18px 44px rgba(30,60,120,.10)}' +
      '.rf__item+.rf__item{box-shadow:inset 0 .5px 0 rgba(0,0,0,.12)}' +
      '.rf__q{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;align-items:center;gap:14px;padding:19px 20px;' +
        'font-size:17px;font-weight:600;line-height:1.3;letter-spacing:-.01em;color:#1d1d1f;-webkit-tap-highlight-color:transparent;transition:background .2s}' +
      '.rf__q:hover{background:#fafafc}' +
      '.rf__q:focus-visible{outline:2px solid var(--blue,#0071e3);outline-offset:-2px}' +
      '.rf__q span{flex:1}' +
      '.rf__q svg{flex:none;width:20px;height:20px;color:#aeaeb2;transition:transform .35s cubic-bezier(.22,1,.36,1),color .2s}' +
      '.rf__item.is-open .rf__q svg{transform:rotate(180deg);color:var(--blue,#0071e3)}' +
      '.rf__a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s cubic-bezier(.22,1,.36,1)}' +
      '.rf__item.is-open .rf__a{grid-template-rows:1fr}' +
      '.rf__a>div{overflow:hidden}' +
      '.rf__a p{margin:0;padding:0 20px 20px;font-size:16px;line-height:1.55;color:var(--muted,#6e6e73);text-wrap:pretty;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .35s}' +
      '.rf__item.is-open .rf__a p{opacity:1;transform:none;transition-delay:.05s}' +
      '@media (prefers-reduced-motion:reduce){.rf__a,.rf__a p,.rf__q svg{transition:none}}';
    var fst = document.createElement('style'); fst.textContent = fcss; document.head.appendChild(fst);
    var chev = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 7.5l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var f = document.createElement('section');
    f.className = 'rf'; f.id = 'rfaq'; f.setAttribute('aria-labelledby', 'rfaqTitle');
    f.innerHTML =
      '<div class="rc__head"><div class="rc__eyebrow">Goed om te weten</div>' +
        '<h2 id="rfaqTitle">Veelgestelde vragen.</h2></div>' +
      '<div class="rf__list">' + FAQ.map(function (q, i) {
        return '<div class="rf__item"><button type="button" class="rf__q" aria-expanded="false" aria-controls="rfa' + i + '"><span>' + esc(q[0]) + '</span>' + chev + '</button>' +
          '<div class="rf__a" id="rfa' + i + '" role="region"><div><p>' + esc(q[1]) + '</p></div></div></div>';
      }).join('') + '</div>' +
      '<div class="rc__more"><p>Nog een andere vraag? Stel hem gerust in het gesprek.</p>' +
        '<a class="btn btn--blue" href="#plan" data-rc-plan>Kies een moment</a></div>';
    [].forEach.call(f.querySelectorAll('.rf__q'), function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentNode, open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    s.parentNode.insertBefore(f, s.nextSibling);

    var cta = document.getElementById('toPlan');
    [].forEach.call(document.querySelectorAll('[data-rc-plan]'), function (go) {
      go.addEventListener('click', function (e) { if (cta) { e.preventDefault(); cta.click(); } });
    });

    // Bars grow and the big number counts up the first time a card comes into view.
    var list = [].slice.call(s.querySelectorAll('.rc__card'));
    function run(card) {
      card.classList.remove('is-pre');
      var b = card.querySelector('.rc__big b'), to = +b.getAttribute('data-to');
      if (reduce || !window.requestAnimationFrame) return;
      var t0 = null;
      (function step(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
        b.textContent = '+' + Math.round(to * e);
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    }
    if (reduce || !('IntersectionObserver' in window)) { list.forEach(function (c) { c.classList.remove('is-pre'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
    }, { threshold: 0.35 });
    list.forEach(function (c) { io.observe(c); });
  } catch (e) { /* leave the page as it was */ }
})();
