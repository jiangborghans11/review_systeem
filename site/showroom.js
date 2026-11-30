/* The case under the video on every lead page (/a/<slug> of the Apollo Engine and /v/<slug> of the Lead
   Engine): De Stille Tuin (Limburg), with the three photos of the shoot there and what Social Wave got for
   them within 30 days: 26 requests, 9 appointments, 4 renovation projects now running (Jiang, 30 Nov 2026).
   One light card: a fixed photo mosaic (no slideshow, no swiping) next to the story, the three steps and the
   button. No logo. One file so both page types show the same block: change it here and nowhere else. It adds
   itself right after the planner section (#plan) and never touches the video, the planner or tracking. Any
   error leaves the page as it was. */
(function () {
  'use strict';
  try {
    var plan = document.getElementById('plan');
    if (!plan || document.getElementById('showroom')) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var STEPS = [
      [26, 'aanvragen', ''],
      [9, 'afspraken', ''],
      [4, 'verbouwingstrajecten', 'Vier klanten laten nu hun interieur verbouwen.']
    ];
    /* [file number, alt, object-position]; the first one is the large photo */
    var SHOTS = [[3, 'De Stille Tuin van binnen', '50% 40%'], [1, 'Jiang filmt bij De Stille Tuin', '50% 42%'], [2, 'Opname aan de bar van De Stille Tuin', '50% 58%']];

    var css = '' +
      '.sr{width:100%;grid-column:1/-1;display:grid;justify-items:center}' +
      '.sr__card{width:min(1000px,100%);border-radius:34px;background:var(--card,#fff);text-align:left;overflow:hidden;' +
        'display:grid;grid-template-columns:minmax(0,.96fr) minmax(0,1fr);' +
        'box-shadow:0 0 0 .5px var(--edge,rgba(0,0,0,.06)),0 2px 6px rgba(0,0,0,.04),0 30px 80px rgba(30,60,120,.14)}' +
      '.sr__shots{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:8px;padding:14px 0 14px 14px;min-height:520px}' +
      '.sr__shot{position:relative;margin:0;border-radius:20px;overflow:hidden;background:var(--frame,#ececf0);min-height:0}' +
      '.sr__shot:first-child{grid-row:1/3}' +
      '.sr__shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.sr__body{display:flex;flex-direction:column;padding:40px 44px 40px 40px}' +
      '.sr__eyebrow{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--blue,#0071e3)}' +
      '.sr h2{font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-0.045em;line-height:1.04;margin-top:10px;color:var(--ink,#1d1d1f);text-wrap:balance}' +
      '.sr__story{font-size:17px;line-height:1.45;color:var(--muted,#6e6e73);margin-top:12px;text-wrap:pretty}' +
      /* the numbers: two small tiles next to each other, and the result as one wide blue tile under them */
      '.sr__steps{margin:24px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}' +
      '.sr__step{border-radius:20px;background:rgba(120,130,150,.11);padding:18px 20px 16px}' +
      '.sr__step b{display:block;font-size:56px;font-weight:700;letter-spacing:-0.055em;line-height:.95;font-variant-numeric:tabular-nums;color:var(--ink,#1d1d1f)}' +
      '.sr__step strong{display:block;margin-top:6px;font-size:16px;font-weight:600;letter-spacing:-0.015em;color:var(--ink,#1d1d1f);overflow-wrap:anywhere}' +
      '.sr__step span{display:block;margin-top:2px;font-size:14px;line-height:1.35;color:var(--muted,#6e6e73)}' +
      '.sr__step:last-child{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:18px;align-items:center;' +
        'background:linear-gradient(135deg,#0a84ff,#0064d2);padding:18px 22px}' +
      '.sr__step:last-child b{font-size:68px;color:#fff}' +
      '.sr__step:last-child strong{margin-top:0;font-size:18px;color:#fff}' +
      '.sr__step:last-child span{color:rgba(255,255,255,.86)}' +
      '.sr__foot{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-top:auto;padding-top:26px}' +
      '.sr__foot .btn{height:52px;padding:0 28px;font-size:17px;font-weight:600}' +
      '.sr__foot small{font-size:13px;color:var(--muted,#6e6e73)}' +
      '@media (max-width:820px){' +
        '.sr__card{grid-template-columns:minmax(0,1fr);border-radius:26px}' +
        '.sr__shots{padding:10px 10px 0;min-height:0;aspect-ratio:1/1.02;gap:6px}.sr__shot{border-radius:18px}' +
        '.sr__body{padding:24px 22px 26px}' +
        '.sr__step{padding:16px 16px 14px}.sr__step:last-child{padding:16px 18px;column-gap:14px}.sr__step:last-child b{font-size:60px}' +
        '.sr__foot .btn{width:100%}.sr__foot small{width:100%;text-align:center}}';
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var s = document.createElement('section');
    s.className = 'sr';
    s.id = 'showroom';
    s.innerHTML =
      '<div class="sr__card">' +
        '<div class="sr__shots">' + SHOTS.map(function (x) {
          return '<figure class="sr__shot"><img src="/site/media/showroom-' + x[0] + '.jpg" alt="' + x[1] + '" loading="lazy" decoding="async" style="object-position:' + x[2] + '"></figure>';
        }).join('') + '</div>' +
        '<div class="sr__body">' +
          '<div class="sr__eyebrow">Resultaat · Limburg</div>' +
          '<h2>De Stille Tuin</h2>' +
          '<p class="sr__story">Wij maakten de content en zorgden voor nieuwe aanvragen. Dit kwam er binnen 30 dagen uit.</p>' +
          '<ul class="sr__steps">' + STEPS.map(function (x) {
            return '<li class="sr__step"><b data-n="' + x[0] + '">' + x[0] + '</b><div><strong>' + x[1] + '</strong>' + (x[2] ? '<span>' + x[2] + '</span>' : '') + '</div></li>';
          }).join('') + '</ul>' +
          '<div class="sr__foot"><a class="btn btn--blue" href="#plan" id="srPlan">Kies een moment</a><small>15 min · videocall · vrijblijvend</small></div>' +
        '</div>' +
      '</div>';
    plan.parentNode.insertBefore(s, plan.nextSibling);

    /* The button does what the page's own "Kies een moment" does (opens the planner and scrolls to it). */
    document.getElementById('srPlan').addEventListener('click', function (e) {
      var main = document.getElementById('toPlan');
      if (main) { e.preventDefault(); main.click(); }
    });

    /* The numbers count up once, when they come into view (not with reduced motion). */
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (!en.some(function (x) { return x.isIntersecting; })) return;
        io.disconnect();
        [].forEach.call(s.querySelectorAll('.sr__step b'), function (b, i) {
          var n = +b.getAttribute('data-n'), t0 = null, dur = 1000 + i * 150;
          b.textContent = '0';
          (function tick(t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / dur);
            b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(tick);
          })(performance.now());
        });
      }, { threshold: 0.5 });
      io.observe(s.querySelector('.sr__steps'));
    }
  } catch (e) {}
})();
