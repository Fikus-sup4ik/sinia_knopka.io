/*
 * ЗОРЯ ТВ: швидкий перегляд 1.1.1 — a Lampa plugin that works only inside Зоря ТВ. Strict ES5.
 *
 * 1. "Watch now" button and the opening animation of the player: a separate plugin,
 *    https://github.com/Fikus-sup4ik/lampa-divitisa-odrazu.
 *    It is loaded from here when it is not installed; it never runs twice.
 * 2. Ads before the player stay, but without the empty wait:
 *    - Lampa always holds a title for 3.8 s before the ad; here the ad starts when its player is loaded;
 *    - after an ad was really shown the next one comes not earlier than in 5 minutes. Lampa has this
 *      limit (VastManager.cooling), but its clock is never started for the ads before the player.
 *    If Lampa changes inside, nothing matches and its own behaviour stays.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.zorya_fast_loaded) return;
  window.zorya_fast_loaded = true;

  var BUTTON = 'https://fikus-sup4ik.github.io/lampa-divitisa-odrazu/odrazu.js';
  var COOLING_MS = 5 * 60000;
  var TITLE_MS = 3500;   // the wait inside Lampa (app.min.js, launch() of the preroll)
  var DARK_MS = 300;     // and the darkening after it
  var realTimeout = window.setTimeout;
  var lastAd = 0;

  function isZorya() { return !!window.zorya_tv; }

  // ------------------------------------------------------------------ «Дивитися одразу»
  function loadButton() {
    if (window.magic_button_loaded) return;
    var list = [];
    try { list = window.Lampa.Storage.get('plugins', '[]') || []; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      var p = list[i], url = typeof p === 'string' ? p : p && p.url;
      if (url && /lampa-divitisa-odrazu\/odrazu|sinia_knopka\.io\/magic_button/.test(url)) return; // Lampa loads it itself, or the user has switched it off
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = BUTTON;
    document.body.appendChild(s);
  }

  // ------------------------------------------------------------------ no empty title before the ad
  function scriptPending(part, ready) {
    var s = document.querySelector('script[src*="' + part + '"]');
    return !!s && !ready;
  }
  function adPlayerLoading() {
    return scriptPending('vender/vast/vast.js', window.VASTPlayer) || scriptPending('imasdk.googleapis.com', window.google && window.google.ima);
  }

  function startAd(fn) {
    var until = Date.now() + TITLE_MS;
    watchAd();
    (function wait() {
      if (adPlayerLoading() && Date.now() < until) { realTimeout(wait, 50); return; }
      inside = true;
      try { fn(); } finally { inside = false; }
    })();
  }

  var inside = false;
  function hookTimer() {
    window.setTimeout = function (fn, ms) {
      if (ms === TITLE_MS && typeof fn === 'function' && document.querySelector('.ad-preroll') &&
        String(fn).indexOf('ad-preroll__over') !== -1) return realTimeout(function () { startAd(fn); }, 0);
      if (inside && ms === DARK_MS) return realTimeout(fn, 0);
      return realTimeout.apply(window, arguments);
    };
  }

  // ------------------------------------------------------------------ once in 5 minutes
  // Lampa removes the loader of the ad window when the video of the ad really starts
  function watchAd() {
    var shown = false;
    var t = setInterval(function () {
      var block = document.querySelector('.ad-video-block');
      if (block && !block.querySelector('.ad-video-block__loader')) shown = true;
      if (shown) lastAd = Date.now(); // counted from the end of the ad
      if (!document.querySelector('.ad-preroll')) clearInterval(t);
    }, 150);
  }

  // Lampa shows no ad for what is marked as iptv. It writes ad_region and at once reads the mark (twice)
  // to decide; the mark is there only for this question, the player itself gets the data unchanged.
  function skipOnce(data) {
    if (!data || typeof data !== 'object' || data.iptv || data.ad_region !== undefined && !Object.getOwnPropertyDescriptor(data, 'ad_region').configurable) return;
    var had = Object.prototype.hasOwnProperty.call(data, 'iptv'), was = data.iptv, reads = 2, open = false;
    function restore() {
      if (!open) return;
      open = false;
      delete data.iptv;
      if (had) data.iptv = was;
    }
    Object.defineProperty(data, 'ad_region', {
      configurable: true, enumerable: true,
      get: function () { return undefined; },
      set: function (v) {
        Object.defineProperty(data, 'ad_region', { configurable: true, enumerable: true, writable: true, value: v });
        open = true;
        Object.defineProperty(data, 'iptv', {
          configurable: true, enumerable: false,
          get: function () { if (--reads <= 0) restore(); return true; },
          set: function (x) { had = true; was = x; restore(); }
        });
        realTimeout(restore, 0);
      }
    });
  }

  function hookPlayer() {
    window.Lampa.Player.listener.follow('create', function (e) {
      if (!lastAd || Date.now() - lastAd >= COOLING_MS) return;
      try { skipOnce(e && e.data); } catch (err) {}
    });
  }

  // ------------------------------------------------------------------ start
  function start() {
    if (!isZorya()) {
      if (window.Lampa.Noty) window.Lampa.Noty.show('Цей плагін працює лише в «Зорі ТВ»');
      return;
    }
    try { loadButton(); } catch (e) {}
    try { hookTimer(); } catch (e1) {}
    try { hookPlayer(); } catch (e2) {}
  }

  window.zorya_fast = { version: '1.1.1', _skipOnce: skipOnce };

  if (window.Lampa) {
    if (window.appready) start();
    else window.Lampa.Listener.follow('app', function (e) { if (e && e.type === 'ready') start(); });
  }
})();
