/*
 * «Дивитися одразу» moved to its own repository: https://github.com/Fikus-sup4ik/lampa-divitisa-odrazu
 * This old address only loads the plugin from there. Strict ES5.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.magic_button_loaded || window.magic_button_moved) return;
  window.magic_button_moved = true;
  var list = [];
  try { list = window.Lampa.Storage.get('plugins', '[]') || []; } catch (e) {}
  for (var i = 0; i < list.length; i++) {
    var p = list[i], url = typeof p === 'string' ? p : p && p.url;
    if (url && /lampa-divitisa-odrazu\/odrazu/.test(url) && (typeof p === 'string' || Number(p.status) !== 0)) return; // Lampa loads it itself
  }
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://fikus-sup4ik.github.io/lampa-divitisa-odrazu/odrazu.js';
  document.body.appendChild(s);
})();
