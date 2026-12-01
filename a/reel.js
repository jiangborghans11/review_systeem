/* The lead's own intro video on the Apollo lead page (/a/<slug>), exactly as on the Lead Engine pages (/v/<slug>):
   the section "Alvast voor jullie gemaakt · Jullie eigen introvideo" with the 9:16 reel and a "Download video"
   button at the bottom of the page, and the floating card "Jullie video staat klaar" that shows after 1.5 s and
   only goes away through its close button. The reels are made in advance per lead and live in the Supabase bucket
   apollo-reels, served here as /a/r/<slug>.mp4 (+ .jpg cover). A lead without a reel gets nothing of this.
   a/index.html calls window.__apReel(lead, slug) once the page has rendered. Any error leaves the page as it was. */
(function () {
  'use strict';
  window.__apReel = function (d, slug) {
    try {
      if (!d || !slug || document.getElementById('cadeau')) return;
      var params = new URLSearchParams(location.search);
      var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      var base = LOCAL && params.get('reel') ? params.get('reel') : '/a/r/' + slug;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      fetch(base + '.mp4', { method: 'HEAD' }).then(function (r) { if (r.ok) build(); }).catch(function () {});

      function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

      function build() {
        var company = d.company || 'jullie';
        var css = '' +
          '.lp-eyebrow{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--blue)}' +
          '.lp-gift h2{font-size:clamp(30px,5vw,44px);font-weight:700;letter-spacing:-0.04em;line-height:1.05;text-wrap:balance}' +
          '.lp-gift p{font-size:17px;color:var(--muted);max-width:44ch;margin-top:8px;margin-inline:auto}' +
          '.lp-gift{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,300px);grid-template-areas:"text reel" "dl reel";column-gap:48px;row-gap:20px;align-items:center;max-width:860px;margin:0 auto;width:100%;scroll-margin-top:24px}' +
          '.lp-gift__text{grid-area:text;align-self:end;min-width:0}.lp-reel{grid-area:reel}.lp-gift__dl{grid-area:dl;align-self:start}' +
          '.lp-gift__text p{margin-inline:0}' +
          '.lp-reel{position:relative;width:100%;max-width:300px;justify-self:center}' +
          '.lp-reel video{width:100%;aspect-ratio:9/16;border-radius:30px;background:#000;display:block;object-fit:cover;box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 26px 70px rgba(30,60,120,.18)}' +
          '.lp-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;border:0;padding:0;cursor:pointer;display:grid;place-items:center;background:rgba(255,255,255,.94);color:#0071e3;box-shadow:0 0 0 10px rgba(255,255,255,.28),0 14px 40px rgba(0,0,0,.25);transition:transform .3s var(--spring),opacity .3s var(--ease)}' +
          '.lp-play svg{width:30px;height:30px;fill:currentColor;margin-left:5px}' +
          '.lp-play:hover{transform:translate(-50%,-50%) scale(1.06)}.lp-play:focus-visible{outline:3px solid var(--blue);outline-offset:6px}.lp-play[hidden]{display:none}' +
          '.ap-foot{padding-bottom:120px}' +
          '.lp-float{position:fixed;z-index:5;left:50%;bottom:max(16px,calc(env(safe-area-inset-bottom,0px) + 12px));display:flex;align-items:center;gap:8px;width:min(380px,calc(100vw - 32px));padding:8px;border-radius:22px;background:rgba(255,255,255,.9);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 18px 50px rgba(30,60,120,.22);transform:translate(-50%,calc(100% + 40px));opacity:0;pointer-events:none;transition:transform .7s var(--spring),opacity .35s var(--ease)}' +
          '.lp-float.is-on{transform:translate(-50%,0);opacity:1;pointer-events:auto;animation:lpWiggle 2s ease-in-out .8s infinite}' +
          '@keyframes lpWiggle{0%,45%,100%{translate:0 0;rotate:0deg;scale:1}8%{translate:-7px 0;rotate:-1.5deg;scale:1.04}16%{translate:7px 0;rotate:1.5deg;scale:1.04}24%{translate:-5px 0;rotate:-1deg;scale:1.03}32%{translate:4px 0;rotate:.6deg;scale:1.02}40%{translate:-1px 0;rotate:0deg;scale:1}}' +
          '.lp-float__go{display:flex;align-items:center;gap:12px;flex:1;min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
          '.lp-float__thumb{position:relative;width:40px;height:64px;flex:none;border-radius:10px;overflow:hidden;background:#000}' +
          '.lp-float__thumb img{width:100%;height:100%;object-fit:cover;display:block}' +
          '.lp-float__thumb::after{content:"";position:absolute;left:50%;top:50%;width:0;height:0;margin:-7px 0 0 -4px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #fff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.4))}' +
          '.lp-float__txt{min-width:0;flex:1;display:grid;gap:2px}' +
          '.lp-float__txt b{font-size:14.5px;font-weight:600;letter-spacing:-0.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
          '.lp-float__txt small{font-size:13px;color:#6e6e73;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
          '.lp-float__cta{flex:none;height:34px;padding:0 14px;border-radius:980px;display:grid;place-items:center;background:#0071e3;color:#fff;font-size:14px;font-weight:600}' +
          '.lp-float__x{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:#f2f2f7;color:#6e6e73;display:grid;place-items:center;cursor:pointer;font-size:18px;line-height:1}' +
          '.lp-float__go:focus-visible,.lp-float__x:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:14px}' +
          '@media (prefers-color-scheme:dark){.lp-float{background:rgba(44,44,46,.92);color:#f5f5f7;box-shadow:0 0 0 .5px rgba(255,255,255,.1),0 18px 50px rgba(0,0,0,.5)}.lp-float__txt small{color:#a1a1a6}.lp-float__x{background:#3a3a3c;color:#d1d1d6}.lp-gift .btn--dark{background:#f5f5f7;color:#1d1d1f}}' +
          '@media (max-width:760px){.lp-gift{grid-template-columns:1fr;grid-template-areas:"text" "reel" "dl";row-gap:24px;text-align:center}.lp-gift__text p{margin-inline:auto}.lp-gift__dl{justify-self:center}}' +
          '@media (prefers-reduced-motion:reduce){.lp-play,.lp-float,.lp-float.is-on{transition:none;animation:none}}';
        var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

        var play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
        var sec = document.createElement('section');
        sec.className = 'lp-gift'; sec.id = 'cadeau';
        sec.innerHTML =
          '<div class="lp-gift__text"><div class="lp-eyebrow">Alvast voor jullie gemaakt</div>' +
            '<h2 style="margin-top:8px">Jullie eigen introvideo.</h2><p>Speciaal voor jullie gemaakt. Gratis, en helemaal van jullie.</p></div>' +
          '<div class="lp-reel"><video id="gift" src="' + esc(base) + '.mp4" poster="' + esc(base) + '.jpg" playsinline preload="none"></video>' +
            '<button class="lp-play" id="giftPlay" type="button" aria-label="Speel de video voor ' + esc(company) + ' af">' + play + '</button></div>' +
          '<div class="lp-gift__dl"><a class="btn btn--dark" href="' + esc(base) + '.mp4" download="' + esc(company) + ' - Social Wave.mp4">Download video</a></div>';
        var main = document.querySelector('main') || document.body;
        main.appendChild(sec);

        var fl = document.createElement('div');
        fl.className = 'lp-float'; fl.id = 'giftFloat'; fl.setAttribute('aria-hidden', 'true');
        fl.innerHTML =
          '<button class="lp-float__go" id="giftGo" type="button" tabindex="-1"><span class="lp-float__thumb"><img src="' + esc(base) + '.jpg" alt=""></span>' +
            '<span class="lp-float__txt"><b>Jullie video staat klaar</b><small>Speciaal voor jullie gemaakt</small></span><span class="lp-float__cta">Bekijk</span></button>' +
          '<button class="lp-float__x" id="giftX" type="button" tabindex="-1" aria-label="Sluiten">&times;</button>';
        document.body.appendChild(fl);
        fl.querySelector('img').addEventListener('error', function () { this.style.display = 'none'; });

        var gift = document.getElementById('gift'), giftPlay = document.getElementById('giftPlay'), flDone = false;
        function mainVideo() { return document.querySelector('#frame video'); }
        function startGift() {
          var m = mainVideo(); if (m && !m.paused) m.pause();
          giftPlay.hidden = true; gift.controls = true;
          var p = gift.play(); if (p && p.catch) p.catch(function () { giftPlay.hidden = false; gift.controls = false; });
        }
        giftPlay.addEventListener('click', startGift);
        gift.addEventListener('ended', function () { gift.controls = false; giftPlay.hidden = false; });

        function flShow(on) {
          on = on && !flDone;
          fl.classList.toggle('is-on', on); fl.setAttribute('aria-hidden', on ? 'false' : 'true');
          [].forEach.call(fl.querySelectorAll('button'), function (b) { b.tabIndex = on ? 0 : -1; });
        }
        setTimeout(function () { flShow(true); }, 1500);
        document.getElementById('giftX').addEventListener('click', function () { flDone = true; flShow(false); });
        /* Own scroll animation in instant steps, as on /v/: a native smooth scroll can be cancelled by the video starting. */
        function scrollToVideo() {
          var r = gift.getBoundingClientRect(), from = window.scrollY;
          var to = Math.max(0, Math.min(from + r.top - Math.max(16, (window.innerHeight - r.height) / 2), document.documentElement.scrollHeight - window.innerHeight));
          if (reduce || Math.abs(to - from) < 4) { window.scrollTo({ top: to, behavior: 'instant' }); return; }
          var t0 = null, dur = 700;
          function frame(t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
            if (k < 1) requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
          setTimeout(function () { if (Math.abs(window.scrollY - to) > 8) window.scrollTo({ top: to, behavior: 'instant' }); }, dur + 300);
        }
        document.getElementById('giftGo').addEventListener('click', function () { startGift(); scrollToVideo(); });
      }
    } catch (e) {}
  };
})();
