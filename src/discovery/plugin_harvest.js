// ==================== MODULE: src/discovery/plugin_harvest.js ====================
/*
 * BLUE-BUTTON NEXT 2.9.1 — Harvest results of installed online plugins into the common list
 * Strict ES5.
 *
 * Approved by the owner on 2026-11-29 ("собрать их результаты в общий список"): the code of
 * installed video plugins is RUN (Lampa already runs it when the plugin is enabled), but in a
 * hidden window that is never shown and never takes the remote/keyboard.
 *
 * Facts this module relies on (checked in Lampa Desktop 1.8.0 / lampa.mx 3.4.8, 2026-11-29):
 *  - Online Mod (nb557, component 'online_mod') reads the balancer in its constructor from
 *    Storage.get('online_mod_balanser') / Storage.cache('online_mod_last_balanser')[movie.id]
 *    and searches in create(). 2.7.0 switched balancers with filter.onSelect('sort') — the first
 *    search was still running in the same window, so its rows leaked into the other balancer
 *    (AniLibria window showed CDNVideoHub rows). 2.7.1 builds each balancer window with that
 *    balancer already chosen (Storage reads patched only while the constructor runs).
 *  - Lampac clones (FilmUA 'lampackinohub', Cinema 'cinema_online') read the balancer later,
 *    asynchronously, from Storage.cache('online_last_balanser')[movie.id] and then write
 *    Storage.set('active_balanser', name). Both plugins share these keys, so their windows are
 *    started one by one through a global gate: preset key -> create -> wait for active_balanser.
 *  - Lampac rows: .online-prestige--full (title, __info, __quality); .online-prestige-watched is
 *    the "history" row, not a variant. Errors: .online-empty__title / __time (accsdb message).
 *  - UAFresh (UAKino ofresh, component 'uakino_online') has no Manifest entry: it adds a button
 *    to the card and pushes {url:'', title:'UAFresh', component:'uakino_online', movie, page:1}.
 *    Rows: .uakino-online__item (__title, __info), data in $(row).data('item').
 *  - 'blacklist_add' (content_hiding_context) is type 'video' with onContextLauch that toggles
 *    the card in the blacklist: it is NOT a source and must never be called.
 *  - ZORIO (IPTV catalog) and KinoBaza (catalog/trailers) have no onContextLauch: not sources.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var EXCLUDE_NAME_RE = /iptv|спорт|sport|torrent|торрент|трейлер|trailer|youtube|community|watch\s*together|радио|radio|blue[\s_-]*button|blacklist|content_hiding|hide|скры|прихов|lumio|nexusonline|sisi|xsena|adult|18\+|porn|xxx/i;
  var RESTORE_KEY_RE = /balanser|balancer|_choice|choice_|_filter$|last_bls|clarification_search/i;
  var MAX_EXTRA_BALANCERS = 8;      // other balancers of one plugin (Online Mod style)
  var MAX_EXTRA_LAMPAC = 4;         // Lampac windows start one by one, keep it short
  var MAX_WINDOWS_PER_PLUGIN = 24;  // all windows of one plugin in one search
  var MAX_SEASONS = 12;
  var MAX_VOICES = 6;
  var CONCURRENCY = 4;              // hidden windows of one plugin open at the same time

  // 2.8.6: phones and TVs have little memory — a Poco phone restarted Lampa at the end of the
  // search (owner's report). There far fewer hidden windows are opened.
  var LIGHT = { extra: 2, extraLampac: 1, windows: 6, seasons: 3, voices: 1, concurrency: 2 };
  function isLightDevice() {
    try {
      var P = L().Platform;
      if (P && typeof P.is === 'function' && (P.is('android') || P.is('tizen') || P.is('webos') || P.is('orsay') || P.is('netcast'))) return true;
    } catch (e) {}
    var nav = root.navigator || {};
    if (nav.deviceMemory && nav.deviceMemory <= 4) return true;
    return /android|smart-?tv|tizen|web0s|webos/i.test(String(nav.userAgent || ''));
  }
  function limits() {
    if (isLightDevice()) return LIGHT;
    return { extra: MAX_EXTRA_BALANCERS, extraLampac: MAX_EXTRA_LAMPAC, windows: MAX_WINDOWS_PER_PLUGIN, seasons: MAX_SEASONS, voices: MAX_VOICES, concurrency: CONCURRENCY };
  }
  var QUIET_MS = 1100;              // 2.8.0: 1800 -> 1100 (rows of a settled window are read sooner)
  var MIN_EMPTY_MS = 9000;          // "nothing found" only after this long without an error text
  var FOLDER_FOLLOW_MAX = 2;
  var INPLACE_QUIET_MS = 3000;      // no new source for this long = the plugin has them all
  var LAMPAC_GATE_MS = 4000;        // 2.8.3: 8 -> 4 s, the whole search now has 12 s

  // Plugins that open from a card button instead of the Manifest (facts: see header)
  var BUTTON_PLUGINS = [
    { component: 'uakino_online', name: 'UAFresh (UAKino)', params: function (movie) {
      return { url: '', title: 'UAFresh', component: 'uakino_online', movie: movie, page: 1 };
    } }
  ];

  // 2.9.1: plugins that load their sources one by one into ONE window and switch source / voice
  // inside it (no storage key to preset, as Online Mod has). Facts per component, read in the code:
  // UAFilms (films.aartzz.pp.ua/l, component 'uafilms', 2026-12-24):
  //  - filter 'sort' = sources ({title:'★ name', source:'name'}), first entry is "loading" with source '';
  //    filter.onSelect('sort', {source}) redraws the film rows at once; row title = voice;
  //  - series: rows are the episodes of a season ([data-episode]), the voices of the chosen source
  //    are in filter 'filter' (stype 'voice', switched with {index}); the season is read from
  //    Storage.cache('uafilms_choice')[movie.id].season when the window starts;
  //  - its server wants a proof-of-work token: the plugin gets it itself, we never talk to the server;
  //  - before the first run it shows its own notice (key 'uafilms_anti_scam_v1'). The notice is for
  //    the user: we neither press OK nor skip it, we ask to open the plugin once.
  var INPLACE = {
    uafilms: { choiceKey: 'uafilms_choice', noticeKey: 'uafilms_anti_scam_v1', lang: 'uk' } // its server marks every source lang:"uk"
  };
  function noticePending(component) {
    var spec = INPLACE[component];
    if (!spec || !spec.noticeKey) return false;
    try { return !L().Storage.get(spec.noticeKey, false); } catch (e) { return false; }
  }

  var state = {
    firstRun: {},      // component -> plugin name: its own notice has not been confirmed yet
    seq: 0,
    winSeq: 0,
    rows: {},          // hid -> { el, win }
    instances: [],     // live hidden windows (kept for playback until the next search)
    pluginIds: {},     // adapterId -> plugin descriptor
    searching: 0,
    guard: null,       // Storage.set wrapper { orig, wrapper, before }
    setHooks: [],
    restoreTimer: null,
    notyOrig: null,
    notyWrapper: null,
    gate: { busy: false, queue: [] },
    gen: 0,
    lampacOrig: null,  // raw 'online_last_balanser' before the first Lampac window
    lampacForce: null, // { movieId, bal } while one Lampac window starts
    summary: {},       // pluginId -> { name, items, windows, notes: [] }
    skipped: [],
    card: null,        // 2.8.5: { render, movie } of the film card BLUE-BUTTON was opened from
    log: []
  };

  function L() { return root.Lampa || {}; }
  function jq() { return root.jQuery || root.$; }
  function now() { return Date.now(); }

  function log(msg) {
    state.log.push(new Date().toISOString().substr(11, 8) + ' ' + msg);
    if (state.log.length > 160) state.log.shift();
  }

  function safeId(s) {
    var id = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').substr(0, 40);
    if (id.length >= 3) return id;
    var h = 0, str = String(s || '');
    for (var i = 0; i < str.length; i++) { h = ((h << 5) - h + str.charCodeAt(i)) | 0; }
    return (id ? id + '_' : 'p') + (h >>> 0).toString(36);
  }

  function getCtor(name) {
    var Lm = L();
    try { return Lm.Component && Lm.Component.get ? Lm.Component.get(name) : null; } catch (e) { return null; }
  }

  // Lampac family: balancer is read asynchronously from shared Storage keys (see header)
  function isLampacCtor(Ctor) {
    if (typeof Ctor !== 'function') return false;
    var src = '';
    try { src = Function.prototype.toString.call(Ctor); } catch (e) { return false; }
    return src.indexOf('requestParams') !== -1 && src.indexOf('getChoice') !== -1 && src.indexOf('active_balanser') !== -1;
  }

  // ------------------------------------------------------------------ plugin list
  function listVideoPlugins() {
    var out = [];
    var skipped = [];
    var mp = L().Manifest && L().Manifest.plugins;
    var arr = mp ? (Array.isArray(mp) ? mp : (typeof mp === 'object' ? objValues(mp) : [mp])) : [];
    var seen = {};
    var seenComp = {};
    for (var i = 0; i < arr.length; i++) {
      var p = arr[i];
      if (!p || p.type !== 'video') continue;
      var name = String(p.name || p.component || 'plugin').replace(/<[^>]*>/g, '');
      var clean = name.replace(/\s+-\s+[\d.]+$/, '').trim() || name;
      if (p.component && p.component === BB.COMPONENT_ID) continue;
      var both = name + ' ' + String(p.component || '');
      if (EXCLUDE_NAME_RE.test(both)) {
        var why = /lumio|nexusonline/i.test(both) ? 'выключен владельцем (не трогаем)'
          : /blacklist|content_hiding|hide|скры|прихов/i.test(both) ? 'не источник: скрывает карточки, вызов изменил бы чёрный список'
          : /sisi|xsena|adult|18\+|porn|xxx/i.test(both) ? 'взрослый контент — не ищем'
          : 'не источник фильмов (IPTV/спорт/трейлеры/сообщество)';
        skipped.push(clean + ': ' + why);
        continue;
      }
      if (typeof p.onContextLauch !== 'function') {
        skipped.push(clean + ': нет поиска по карточке (каталог/IPTV)');
        continue;
      }
      // a source must have a registered component; otherwise onContextLauch may do anything
      if (!p.component || typeof getCtor(p.component) !== 'function') {
        skipped.push(clean + ': компонент ' + (p.component || '?') + ' не зарегистрирован');
        continue;
      }
      var dedupKey = String(p.component || '') + '|' + clean;
      if (seen[dedupKey]) continue;
      seen[dedupKey] = true;
      seenComp[p.component] = true;
      var id = 'harv_' + safeId(p.component || name);
      if (seen[id]) id += '_' + i;
      seen[id] = true;
      out.push({ id: id, name: clean, entry: p, kind: 'manifest' });
    }
    for (var b = 0; b < BUTTON_PLUGINS.length; b++) {
      var bp = BUTTON_PLUGINS[b];
      if (seenComp[bp.component] || typeof getCtor(bp.component) !== 'function') continue;
      seenComp[bp.component] = true;
      out.push({ id: 'harv_' + safeId(bp.component), name: bp.name, entry: { component: bp.component }, kind: 'button', buildParams: bp.params });
    }
    // 2.8.5: any other plugin that only puts its own button on the film card (owner: "чому воно
    // не шукає серед тих, які в мене встановлено") — found by pressing that button in a sandbox
    var found = probeCardButtons(seenComp);
    for (var c = 0; c < found.length; c++) {
      if (seenComp[found[c].component]) continue;
      seenComp[found[c].component] = true;
      (function (fb) {
        out.push({ id: 'harv_' + safeId(fb.component), name: fb.name, entry: { component: fb.component }, kind: 'button',
          buildParams: function (movie) { var p = {}; for (var k in fb.params) if (Object.prototype.hasOwnProperty.call(fb.params, k)) p[k] = fb.params[k]; if (movie) p.movie = movie; return p; } });
      })(found[c]);
    }
    state.skipped = skipped;
    return out;
  }

  // ------------------------------------------------------------------ card buttons (2.8.5)
  // The film card the user came from (set by the BLUE-BUTTON button on that card).
  function setCardContext(render, movie) {
    state.card = { render: render, movie: movie || null, probedFor: null, found: [] };
  }

  // Buttons that change something (bookmarks, likes, subscriptions, menus) are never pressed;
  // only buttons that look like "watch / online / a source" are.
  // 2.8.6: Lampa's own buttons are never pressed — its "Смотреть" (button--play) opened the
  // "install an extension" screen for real when no source plugin was there (owner's report).
  // Only a plugin's own button counts: a view--… class, or "онлайн / online" in its text.
  var BTN_SKIP_RE = /button--bb3|button--play|torrent|trailer|book|bookmark|subscribe|reaction|option|rate|like|share|favo|closed|extension|install|store|закладк|избран|обран|трейлер|торрент|подпис|підпис|реакц|оцен|нравит|расширен|розширен|установ|встанов|магазин/i;
  function isSourceButton(cls, text) { return /(?:^|\s)view--/.test(cls) || /онлайн|online/i.test(text); }
  // components that are not online sources
  var DENY_COMP_RE = /^(?:full|torrents?|trailers?|iptv|actor|actors|person|category|category_full|favorite|bookmarks|settings|search|main|feed|timetable|relise|subscribes|mytorrents|about|shots|shots_card|shots_main|reels|clips)$/i; // shots = CUB short clips, not a film source (seen live)

  // every function of an object replaced by noop (for the button sandbox)
  function allFunctions(obj) {
    var list = [];
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return list;
    for (var k in obj) {
      try { if (typeof obj[k] === 'function') list.push({ obj: obj, key: k, fn: noop }); } catch (e) {}
    }
    return list;
  }

  // 2.8.6: hidden windows never need pictures (only row texts are read); pictures of dozens of
  // windows used up the memory of phones and Lampa restarted.
  function stripImages(win) {
    var $ = jq();
    if (!$ || !win || !win.comp || win.dead) return;
    try {
      var r = $(win.comp.render(true));
      r.find('img').each(function () {
        if (this.getAttribute('src')) this.removeAttribute('src');
        if (this.getAttribute('srcset')) this.removeAttribute('srcset');
      });
      r.find('[style*="background-image"]').css('background-image', 'none');
    } catch (e) {}
  }

  function probeCardButtons(known) {
    var ctx = state.card;
    var $ = jq();
    if (!ctx || !ctx.render || !$) return [];
    var movieId = ctx.movie && ctx.movie.id;
    if (ctx.probedFor === movieId && ctx.probedFor !== null) return ctx.found;
    ctx.probedFor = movieId;
    ctx.found = [];
    var Lm = L();
    var seenBtn = [];
    var $btns = $(ctx.render).find('.full-start__button, .full-start-new__buttons .selector, .full-start__buttons .selector');
    $btns.each(function () {
      var el = this;
      if (seenBtn.indexOf(el) !== -1) return;
      seenBtn.push(el);
      var cls = String(el.className || '');
      // the button of a plugin that is already in the list tells nothing new; pressing it could
      // start that plugin's own first-run notice (UAFilms toggles the 'modal' controller 5 s later)
      var vm = /(?:^|\s)view--([\w-]+)/.exec(cls);
      if (vm && ((known && known[vm[1]]) || INPLACE[vm[1]])) return;
      var text = String($(el).text() || '').replace(/\s+/g, ' ').trim();
      var probe = cls + ' ' + text;
      if (BTN_SKIP_RE.test(probe) || EXCLUDE_NAME_RE.test(probe) || !isSourceButton(cls, text)) return;
      var pushes = [], selects = [];
      var label = '';
      var capture = function (params) { if (params && params.component) { params.__bbLabel = label; pushes.push(params); } };
      var patches = controllerPatches(null);
      patches.push({ obj: Lm.Activity, key: 'push', fn: capture });
      patches.push({ obj: Lm.Activity, key: 'replace', fn: capture });
      if (Lm.Select) patches.push({ obj: Lm.Select, key: 'show', fn: function (p) { selects.push(p); } });
      if (Lm.Player) patches.push({ obj: Lm.Player, key: 'play', fn: noop }, { obj: Lm.Player, key: 'playlist', fn: noop });
      if (Lm.Noty) patches.push({ obj: Lm.Noty, key: 'show', fn: noop });
      if (Lm.Loading) patches.push({ obj: Lm.Loading, key: 'start', fn: noop });
      // 2.8.6: every other way out of the card is blocked while a button is tried
      patches = patches.concat(allFunctions(Lm.Extensions), allFunctions(Lm.Router), allFunctions(Lm.Android), allFunctions(Lm.Settings));
      if (Lm.Activity) patches.push({ obj: Lm.Activity, key: 'backward', fn: noop });
      if (Lm.Utils && typeof Lm.Utils.openLink === 'function') patches.push({ obj: Lm.Utils, key: 'openLink', fn: noop });
      if (typeof root.open === 'function') patches.push({ obj: root, key: 'open', fn: noop });
      try {
        withPatches(patches, function () { press(el); });
        // a button that first asks "which source?" (Lampa.Select): each choice that opens a source
        if (!pushes.length && selects.length && selects[0] && Array.isArray(selects[0].items) && typeof selects[0].onSelect === 'function') {
          var items = selects[0].items;
          for (var i = 0; i < items.length && i < 8; i++) {
            if (!items[i] || items[i].separator || BTN_SKIP_RE.test(String(items[i].title || ''))) continue;
            (function (it) {
              label = String(it.title || '').replace(/<[^>]*>/g, '').trim();
              withPatches(patches, function () { selects[0].onSelect(it); });
              label = '';
            })(items[i]);
          }
        }
      } catch (e) { log('кнопка «' + text + '»: ' + (e && e.message)); }
      for (var p = 0; p < pushes.length; p++) {
        var prm = pushes[p];
        var comp = String(prm.component);
        if (DENY_COMP_RE.test(comp) || comp === BB.COMPONENT_ID || typeof getCtor(comp) !== 'function') continue;
        var dup = false;
        for (var d = 0; d < ctx.found.length; d++) if (ctx.found[d].component === comp) dup = true;
        if (dup) continue;
        var movieTitle = ctx.movie && (ctx.movie.title || ctx.movie.name);
        // name: the menu item ("UAFresh") > a source-like push title > the button text > component
        var generic = /^(?:смотреть|дивитися|watch|play|онлайн|online|смотреть онлайн|дивитися онлайн)$/i;
        var pTitle = prm.title && prm.title !== movieTitle && !generic.test(String(prm.title)) ? prm.title : '';
        var bText = text && !generic.test(text) ? text : '';
        var name = String(prm.__bbLabel || pTitle || bText || text || comp).replace(/<[^>]*>/g, '').trim().substr(0, 40) || comp;
        var clean = {};
        for (var pk in prm) if (Object.prototype.hasOwnProperty.call(prm, pk) && pk !== '__bbLabel') clean[pk] = prm[pk];
        ctx.found.push({ component: comp, name: name, params: clean });
        log('кнопка на карточке: «' + name + '» -> ' + comp);
      }
    });
    return ctx.found;
  }

  function objValues(o) { var r = []; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r.push(o[k]); return r; }

  // 2.8.1: also off when "Ваши плагины Lampa" is switched off in the settings
  function isEnabled() { return BB.Storage.get('harvest_on', true) !== false && !(BB.SourceManager && BB.SourceManager.useInstalled && !BB.SourceManager.useInstalled()); }

  // ------------------------------------------------------------------ guarded calls
  function withPatches(patches, fn) {
    var saved = [];
    var i;
    for (i = 0; i < patches.length; i++) {
      var p = patches[i];
      if (!p.obj) continue;
      saved.push({ obj: p.obj, key: p.key, val: p.obj[p.key] });
      try { p.obj[p.key] = p.fn; } catch (e) {}
    }
    try { return fn(); }
    finally {
      for (i = saved.length - 1; i >= 0; i--) {
        try { saved[i].obj[saved[i].key] = saved[i].val; } catch (e2) {}
      }
    }
  }

  function noop() {}

  function controllerPatches(fakeActive) {
    var Lm = L();
    var list = [];
    if (Lm.Controller) {
      list.push({ obj: Lm.Controller, key: 'add', fn: noop });
      list.push({ obj: Lm.Controller, key: 'toggle', fn: noop });
      list.push({ obj: Lm.Controller, key: 'enable', fn: noop });
      list.push({ obj: Lm.Controller, key: 'collectionSet', fn: noop });
      list.push({ obj: Lm.Controller, key: 'collectionFocus', fn: noop });
    }
    if (Lm.Background) list.push({ obj: Lm.Background, key: 'immediately', fn: noop }, { obj: Lm.Background, key: 'change', fn: noop });
    if (Lm.Activity) {
      list.push({ obj: Lm.Activity, key: 'replace', fn: noop });
      list.push({ obj: Lm.Activity, key: 'push', fn: noop });
      if (fakeActive) list.push({ obj: Lm.Activity, key: 'active', fn: function () { return fakeActive; } });
    }
    if (Lm.Select) list.push({ obj: Lm.Select, key: 'show', fn: noop });
    if (Lm.Modal) list.push({ obj: Lm.Modal, key: 'open', fn: noop });
    return list;
  }

  // Storage reads of the balancer while a constructor runs (Online Mod style)
  function balancerPatches(bal) {
    var S = L().Storage;
    if (!S || !bal) return [];
    var oGet = S.get, oField = S.field, oCache = S.cache;
    var isBalKey = function (n) { n = String(n || ''); return /(^|_)balanser$/.test(n) && !/active|last/.test(n) && !/^bb\d*_/.test(n); };
    var list = [];
    if (typeof oGet === 'function') list.push({ obj: S, key: 'get', fn: function (n) { if (isBalKey(n)) return bal; return oGet.apply(S, arguments); } });
    if (typeof oField === 'function') list.push({ obj: S, key: 'field', fn: function (n) { if (/save_last_balanser/.test(String(n))) return false; if (isBalKey(n)) return bal; return oField.apply(S, arguments); } });
    if (typeof oCache === 'function') list.push({ obj: S, key: 'cache', fn: function (n) { if (/last_balanser/.test(String(n))) return {}; return oCache.apply(S, arguments); } });
    return list;
  }

  // ------------------------------------------------------------------ storage guard
  // Keys the hidden windows change are put back when a search ends, again 1.5 s after any late
  // write while BLUE-BUTTON is on screen, and finally when the windows are destroyed.
  function ensureGuard() {
    if (state.guard) return;
    var S = L().Storage;
    if (!S || typeof S.set !== 'function') return;
    var g = { orig: S.set, before: {}, wrapper: null };
    g.wrapper = function (name, value) {
      var key = String(name);
      var tracked = RESTORE_KEY_RE.test(key) && !/^bb\d*_/.test(key);
      try {
        if (tracked && !Object.prototype.hasOwnProperty.call(g.before, key) && (state.searching > 0 || state.instances.length)) {
          g.before[key] = root.localStorage ? root.localStorage.getItem(key) : null;
        }
      } catch (e) {}
      var r = g.orig.apply(this, arguments);
      for (var h = 0; h < state.setHooks.length; h++) { try { state.setHooks[h](key, value); } catch (eH) {} }
      if (tracked && state.searching === 0 && state.instances.length && bbOnScreen()) scheduleRestore();
      return r;
    };
    S.set = g.wrapper;
    // reads of the Lampac balancer key while a Lampac window starts (see forcedLastBalanser)
    g.origCache = S.cache;
    g.origGet = S.get;
    if (typeof g.origCache === 'function') {
      g.cacheWrapper = function (name) {
        var r = g.origCache.apply(this, arguments);
        return (state.lampacForce && String(name) === 'online_last_balanser') ? forcedLastBalanser(r) : r;
      };
      S.cache = g.cacheWrapper;
    }
    if (typeof g.origGet === 'function') {
      g.getWrapper = function (name) {
        var r = g.origGet.apply(this, arguments);
        return (state.lampacForce && String(name) === 'online_last_balanser') ? forcedLastBalanser(r) : r;
      };
      S.get = g.getWrapper;
    }
    state.guard = g;
  }

  function bbOnScreen() {
    try { var a = L().Activity.active(); return !!(a && a.component === BB.COMPONENT_ID); } catch (e) { return false; }
  }

  function scheduleRestore() {
    clearTimeout(state.restoreTimer);
    state.restoreTimer = setTimeout(restoreStorage, 1500);
  }

  function restoreStorage() {
    var g = state.guard;
    if (!g) return;
    var S = L().Storage;
    for (var k in g.before) {
      if (!Object.prototype.hasOwnProperty.call(g.before, k)) continue;
      try {
        var cur = root.localStorage ? root.localStorage.getItem(k) : null;
        if (cur === g.before[k]) continue;
        // Lampa also keeps a copy in memory (seen live: the choice stayed there after removeItem)
        if (g.before[k] === null) { g.orig.call(S, k, '', true); if (root.localStorage) root.localStorage.removeItem(k); }
        else {
          var v = g.before[k];
          try { v = JSON.parse(v); } catch (eP) {}
          g.orig.call(S, k, v, true);
        }
      } catch (e2) {}
    }
  }

  function dropGuard() {
    clearTimeout(state.restoreTimer);
    restoreStorage();
    var g = state.guard;
    state.guard = null;
    state.lampacOrig = null;
    state.lampacForce = null;
    var S = L().Storage;
    if (g && S && S.set === g.wrapper) S.set = g.orig;
    if (g && S && g.cacheWrapper && S.cache === g.cacheWrapper) S.cache = g.origCache;
    if (g && S && g.getWrapper && S.get === g.getWrapper) S.get = g.origGet;
  }

  // Noty toasts from hidden windows are collected, not shown
  function beginNotyGuard() {
    var N = L().Noty;
    if (!N || state.notyOrig) return;
    state.notyOrig = N.show;
    state.notyWrapper = function (msg) {
      if (state.searching > 0) { log('Noty: ' + String(msg).replace(/<[^>]*>/g, '').substr(0, 140)); return; }
      return state.notyOrig.apply(this, arguments);
    };
    N.show = state.notyWrapper;
    // Lampac calls setTimeout(Lampa.Select.close, 10) after a filter choice; with no Select open
    // Lampa throws "Cannot read properties of undefined (reading 'onBack')" (seen live). While
    // hidden windows search, close() runs only when a Select is really open.
    var Sel = L().Select;
    if (Sel && typeof Sel.close === 'function' && !state.selCloseOrig) {
      state.selCloseOrig = Sel.close;
      state.selCloseWrapper = function () {
        var open = root.document && root.document.body && /selectbox--open/.test(root.document.body.className || '');
        if (!open && state.searching > 0) return;
        return state.selCloseOrig.apply(this, arguments);
      };
      Sel.close = state.selCloseWrapper;
    }
  }
  function endNotyGuard() {
    var N = L().Noty;
    if (N && state.notyOrig && state.searching === 0) {
      if (N.show === state.notyWrapper) N.show = state.notyOrig;
      state.notyOrig = null;
      state.notyWrapper = null;
    }
    var Sel = L().Select;
    if (state.searching === 0 && state.selCloseOrig) {
      // late setTimeout(Select.close) calls of the last windows still land in the wrapper
      var orig = state.selCloseOrig, wrap = state.selCloseWrapper;
      state.selCloseOrig = null;
      state.selCloseWrapper = null;
      setTimeout(function () { if (Sel && Sel.close === wrap) Sel.close = orig; }, 200);
    }
  }

  // ------------------------------------------------------------------ activity params
  function launchParams(plugin, movie) {
    if (plugin.kind === 'button') return [plugin.buildParams(movie)];
    var Lm = L();
    var pushes = [];
    var selects = [];
    var capture = function (params) { if (params && params.component) pushes.push(params); };
    var patches = controllerPatches(null);
    patches.push({ obj: Lm.Activity, key: 'push', fn: capture });
    patches.push({ obj: Lm.Activity, key: 'replace', fn: capture });
    if (Lm.Select) patches.push({ obj: Lm.Select, key: 'show', fn: function (p) { selects.push(p); } });
    try {
      withPatches(patches, function () { plugin.entry.onContextLauch(movie); });
    } catch (e) {
      log(plugin.name + ': onContextLauch error ' + (e && e.message));
    }
    if (!pushes.length && selects.length && selects[0] && Array.isArray(selects[0].items) && typeof selects[0].onSelect === 'function') {
      var items = selects[0].items;
      for (var i = 0; i < items.length && pushes.length < 4; i++) {
        if (!items[i] || items[i].separator) continue;
        try { withPatches(patches, function () { selects[0].onSelect(items[i]); }); } catch (e3) {}
      }
    }
    return pushes;
  }

  // ------------------------------------------------------------------ hidden window
  function makeFakeActivity(win) {
    var $ = jq();
    var slide = $ ? $('<div class="activity"><div class="activity__body"></div></div>') : null;
    return {
      loader: function (status) { win.loading = !!status; win.lastChange = now(); },
      toggle: noop,
      render: function (js) { return js && slide ? slide[0] : slide; },
      refresh: noop,
      canRefresh: function () { return false; },
      needRefresh: noop,
      is_started: false,
      is_stopped: false,
      component: null
    };
  }

  function createWindow(params, opts) {
    var Lm = L();
    var o = opts || {};
    var Ctor = getCtor(params.component);
    if (typeof Ctor !== 'function') return null;
    var win = { id: ++state.winSeq, params: params, loading: true, lastChange: now(), startedAt: now(), comp: null, filter: null, sort: [], filterItems: null, dead: false, balancerKey: o.balancer || '', balancerTitle: o.balancerTitle || '' };
    var activity = makeFakeActivity(win);
    win.activity = activity;
    var fakeActive = { activity: activity, component: params.component, card: params.movie };

    var FilterOrig = Lm.Filter;
    var patches = controllerPatches(fakeActive).concat(balancerPatches(o.preBalancer)).concat(o.patches || []);
    if (typeof FilterOrig === 'function') {
      patches.push({ obj: Lm, key: 'Filter', fn: function (obj) {
        var f = new FilterOrig(obj);
        if (!win.filter) {
          win.filter = f;
          var origSet = f.set;
          f.set = function (type, items) {
            if (type === 'sort' && Array.isArray(items)) win.sort = items.slice();
            if (type === 'filter' && Array.isArray(items)) win.filterItems = items.slice();
            win.lastChange = now();
            return origSet.apply(this, arguments);
          };
        }
        return f;
      } });
    }

    try {
      withPatches(patches, function () {
        var comp = new Ctor(params);
        comp.activity = activity;
        activity.component = comp;
        win.comp = comp;
        comp.create();
        try { win.root = jq()(comp.render(true)); } catch (eR) { win.root = null; }
        if (typeof comp.initialize === 'function') comp.initialize();
      });
    } catch (e) {
      log(params.component + ': create error ' + (e && e.message));
      return null;
    }
    stripImages(win);
    state.instances.push(win);
    return win;
  }

  function destroyWindow(win) {
    if (!win || win.dead) return;
    win.dead = true;
    try {
      withPatches(controllerPatches(null), function () { if (win.comp && typeof win.comp.destroy === 'function') win.comp.destroy(); });
    } catch (e) {}
  }

  function destroyAll() {
    for (var i = 0; i < state.instances.length; i++) destroyWindow(state.instances[i]);
    state.instances = [];
    state.rows = {};
    state.gen++;       // queued Lampac starts of the old search give up (their tasks still end)
    state.setHooks = [];
    if (state.searching === 0) dropGuard();
    else restoreStorage();
  }

  // ------------------------------------------------------------------ Lampac gate
  function gateRun(fn) {
    state.gate.queue.push(fn);
    gateNext();
  }
  function gateNext() {
    var g = state.gate;
    if (g.busy || !g.queue.length) return;
    g.busy = true;
    var fn = g.queue.shift();
    var released = false;
    try {
      fn(function () { if (released) return; released = true; g.busy = false; setTimeout(gateNext, 0); });
    } catch (e) { if (!released) { released = true; g.busy = false; setTimeout(gateNext, 0); } }
  }

  // While one Lampac window starts, reads of 'online_last_balanser' see the balancer chosen for
  // it (or the user's own value for the default window). Nothing is written to Storage: running
  // Lampac windows rewrite this key from saveChoice() -> updateBalanser(), so a written preset
  // was overwritten before the next window read it (seen live 2026-11-29).
  function snapshotLampac() {
    if (state.lampacOrig !== null) return;
    try { state.lampacOrig = root.localStorage ? (root.localStorage.getItem('online_last_balanser') || '') : ''; } catch (e) { state.lampacOrig = ''; }
  }

  function forcedLastBalanser(result) {
    var f = state.lampacForce;
    if (!f || f.movieId === undefined || f.movieId === null) return result;
    var copy = {};
    var k;
    if (result && typeof result === 'object') for (k in result) if (Object.prototype.hasOwnProperty.call(result, k)) copy[k] = result[k];
    if (f.bal) copy[f.movieId] = f.bal;
    else {
      var orig = {};
      try { orig = JSON.parse(state.lampacOrig || '{}') || {}; } catch (e) { orig = {}; }
      if (Object.prototype.hasOwnProperty.call(orig, f.movieId)) copy[f.movieId] = orig[f.movieId];
      else delete copy[f.movieId];
    }
    return copy;
  }

  // Opens a window with the balancer chosen. cb(win|null) right after it is created.
  function openWindow(params, lampac, bal, cb) {
    var gen = state.gen;
    if (!lampac) {
      cb(createWindow(params, { preBalancer: bal ? bal.source : '', balancer: bal ? bal.source : '', balancerTitle: bal ? (bal.title || bal.source) : '' }));
      return;
    }
    gateRun(function (release) {
      if (gen !== state.gen) { release(); cb(null); return; }
      state.lampacForce = { movieId: params.movie && params.movie.id, bal: bal ? bal.source : '' };
      var free = function () { state.lampacForce = null; release(); };
      var w = createWindow(params, { balancer: bal ? bal.source : '' });
      if (!w) { free(); cb(null); return; }
      // The next preset may only be written after THIS window has read its balancer: Lampac
      // marks it in its own sort list (selected: e == balanser) right after startSource.
      var t0 = now();
      var poll = setInterval(function () {
        var sel = sortSelected(w);
        if (sel || w.dead || emptyReason(w) || now() - t0 > LAMPAC_GATE_MS || gen !== state.gen) {
          clearInterval(poll);
          if (sel) w.balancerKey = sel.source;
          free();
        }
      }, 200);
      cb(w);
    });
  }

  // ------------------------------------------------------------------ reading rows
  function textOf($el, sel) {
    var f = $el.find(sel).first();
    if (!f.length) return '';
    var c = f.clone();
    c.find('.time-line-details, .time-line, svg, style').remove();
    return String(c.text() || '').replace(/\s+/g, ' ').trim();
  }

  var QUALITY_RE = /\b(2160|1440|1080|720|576|480|360)\s*[pр]?\b|\b4k\b|\buhd\b/i;
  var QUALITY_RE_G = /\b(2160|1440|1080|720|576|480|360)\s*[pр]?\b|\b4k\b|\buhd\b/gi;
  // no \b here: in JS \b does not see Cyrillic letters as word characters
  var VIEWED_RE = /\s*\/?\s*(?:просмотрено|переглянуто|viewed|watched)(?![а-яёa-z]).*$/i;
  var ERROR_ROW_RE = /заблокирован|правообладател|недоступн|не\s*найден|ничего\s*не\s*найдено|нічого\s*не\s*знайдено|ошибка|помилка|blocked|unavailable|not\s*found/i;
  var AUTH_RE = /аккаунт|акаунт|увійдіть|войдите|авториз|вход|увійти|login|sign\s*in|реєстрац|регистрац|підписк|подписк/i;
  var SKIP_ROW_SEL = '.ob-filters, .explorer__files-head, .explorer__left, .explorer-card, .filter, .torrent-filter, .head, .menu, .empty, .online-empty, .online-prestige-watched, .simple-button, [class*="__filter"], [class*="__tabs"], [class*="__login"], [class*="__actions"], [class*="__empty"]';

  function rowRoot(win) {
    var $ = jq();
    if (!$ || !win.comp) return null;
    var $r;
    try { $r = $(win.comp.render(true)); } catch (e) { $r = win.root; }
    if (!$r) return null;
    var body = $r.find('.explorer__files-body');
    return body.length ? body : $r;
  }

  function maxQuality(text) {
    var best = 0, m;
    QUALITY_RE_G.lastIndex = 0;
    while ((m = QUALITY_RE_G.exec(String(text || ''))) !== null) {
      var n = /4k|uhd/i.test(m[0]) ? 2160 : Number(m[1]);
      if (n > best) best = n;
    }
    return best ? best + 'p' : '';
  }

  function readRows(win) {
    var $r = rowRoot(win);
    if (!$r) return [];
    var $ = jq();
    var out = [];
    $r.find('.selector').each(function () {
      var el = this;
      var $el = $(el);
      if ($el.closest(SKIP_ROW_SEL).length) return;
      var json = null;
      var dj = $el.attr('data-json');
      if (dj) { try { json = JSON.parse(dj); } catch (e) { json = null; } }
      var item = null;
      try { item = $el.data('item'); } catch (eD) { item = null; }
      if (item && typeof item === 'object' && !json) json = { s: item.season, e: item.episode, title: item.title };
      var title = textOf($el, '[class*="__title"], .ob-card-title') || (json && json.title) || String($el.text() || '').replace(/\s+/g, ' ').trim();
      if (!title) return;
      var qText = textOf($el, '[class*="quality"]').replace(VIEWED_RE, '');
      var info = textOf($el, '[class*="__info"]');
      var isFolder = !!(json && (json.method === 'link' || json.similar)) ||
        $el.find('svg[viewBox="0 0 128 112"]').length > 0 || /folder/i.test(el.className || '');
      var prestige = /online-prestige/.test(el.className || '');
      // Lampac series rows: <div class="online-prestige__episode-number">01</div> (seen live)
      var epNum = parseInt(textOf($el, '[class*="episode-number"]'), 10) || 0;
      out.push({ el: el, json: json, title: title, qText: qText, info: info, epNum: epNum, folder: isFolder, prestige: prestige, error: !isFolder && ERROR_ROW_RE.test(title) });
    });
    return out;
  }

  // Explicit "nothing / error / login" text in the window, '' while it is still loading
  function emptyReason(win) {
    var $r = rowRoot(win);
    if (!$r) return '';
    var parts = [];
    $r.find('.online-empty__title, .online-empty__time, .empty__title, .empty__descr, [class*="__empty"]').each(function () {
      var t = String(jq()(this).text() || '').replace(/\s+/g, ' ').trim();
      if (t && parts.indexOf(t) === -1) parts.push(t);
    });
    // Lampac's own countdown ("Источник будет переключен автоматически через 4 секунд.") never
    // runs in a hidden window (it checks Activity.active()), so it is not shown as a reason
    var text = parts.join(' — ').replace(/\s*—?\s*Источник будет переключен[^.]*\.?/i, '').replace(/\s*—?\s*Джерело буде[^.]*\.?/i, '').trim();
    if (!text && $r.find('.broadcast__scan').length) return '';
    return text.substr(0, 200);
  }

  function selectedOf(group) {
    if (!group || !Array.isArray(group.items)) return null;
    for (var i = 0; i < group.items.length; i++) if (group.items[i] && group.items[i].selected) return group.items[i];
    return null;
  }

  function filterGroup(win, stype) {
    var f = win.filterItems || [];
    for (var i = 0; i < f.length; i++) if (f[i] && f[i].stype === stype && Array.isArray(f[i].items)) return f[i];
    return null;
  }

  function sortSelected(win) {
    var sort = win.sort || [];
    for (var s = 0; s < sort.length; s++) if (sort[s] && sort[s].selected && sort[s].source) return sort[s];
    return null;
  }

  function cleanBalancerTitle(t) {
    return String(t || '').replace(/\s*~.*$/, '').replace(/\s+-\s+\d{3,4}p$/i, '').replace(/\s+-\s+4k$/i, '').trim();
  }

  // The balancer the window really shows (its own sort list) wins over the one we asked for
  function filterTitle(win, stype) {
    var sel = selectedOf(filterGroup(win, stype));
    return sel ? String(sel.title || '').replace(/\s+/g, ' ').trim() : '';
  }

  function balancerTitleOf(win) {
    var sel = sortSelected(win);
    if (sel) return cleanBalancerTitle(sel.title || sel.source);
    return cleanBalancerTitle(win.balancerTitle);
  }

  function cleanVoice(s) {
    return String(s || '').replace(VIEWED_RE, '').replace(/\bid:\s*\d+/gi, '').replace(QUALITY_RE_G, '').replace(/\s*~\s*/g, ' ')
      .replace(/\b(?:hdr|sdr|hevc|h\.?265|h\.?264|avc|web-?dl|bdrip|ts|camrip|\d+(?:[.,]\d+)?\s*(?:gb|гб|mb|мб))(?![a-zа-яё0-9])/gi, '')
      .replace(/^[\s\/|•·●,-]+|[\s\/|•·●,-]+$/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  // Per-component facts (see header): UAFresh rows carry the film title, the voice is on its
  // own "Озвучка: <name>" button.
  var ROW_HINTS = {
    uakino_online: { titleIsVoice: false, voiceFromWindow: true, voiceButtonSel: '.uakino-online__filter', voiceButtonRe: /^\s*Озвучка:?\s*/i },
    // 2.11.1 Обрій TV (seen live): .ob-filters are its controls (source, voice, continue, refresh,
    // help), .ob-card are the videos; the quality stands once, in the header ("HD 1080p")
    obrij_tv_watch: { titleIsVoice: false, voiceFromWindow: true, voiceButtonSel: '.ob-filter', voiceButtonRe: /^\s*Озвучка:?\s*/i, qualitySel: '.ob-meta-badge' }
  };

  function windowVoice(win, hint) {
    var $r = rowRoot(win);
    if (!$r || !hint.voiceButtonSel) return '';
    var v = '';
    $r.find(hint.voiceButtonSel).each(function () {
      var t = String(jq()(this).text() || '').replace(/\s+/g, ' ').trim();
      if (!v && hint.voiceButtonRe.test(t)) v = t.replace(hint.voiceButtonRe, '').replace(/[\s▾★]+$/, '').trim();
    });
    return v;
  }

  function windowQuality(win, hint) {
    var $r = hint.qualitySel ? rowRoot(win) : null;
    return $r ? maxQuality($r.find(hint.qualitySel).text()) : '';
  }

  function isFilmTitle(t, query) {
    var n = BB.Utils.normalizeTitle(String(t || '').replace(/\(?\b(19|20)\d{2}\b\)?/g, ''));
    if (!n) return true;
    var list = [query.title, query.originalTitle].concat(query.titleVariants || []);
    for (var i = 0; i < list.length; i++) if (list[i] && BB.Utils.normalizeTitle(list[i]) === n) return true;
    return false;
  }

  function parseRow(row, win, plugin, query) {
    var json = row.json || {};
    var quality = maxQuality([row.qText, row.prestige ? '' : row.info, json.maxquality || ''].join(' ')) || maxQuality(row.title);
    if (!quality && json.quality && typeof json.quality === 'object') {
      var best = 0;
      for (var qk in json.quality) if (Object.prototype.hasOwnProperty.call(json.quality, qk)) { var n = parseInt(qk, 10); if (n > best) best = n; }
      if (best) quality = best + 'p';
    }

    var isSerial = !!query.isSerial;
    var hint = ROW_HINTS[win.params && win.params.component] || {};
    var voice = json.translate || json.voice_name || '';
    if (!quality) quality = windowQuality(win, hint);
    if (!voice && hint.voiceFromWindow) voice = windowVoice(win, hint);
    // Series: the voice chosen in the plugin's own filter applies to every episode row
    if (!voice && isSerial) voice = win.voice || filterTitle(win, 'voice');
    // Movie rows of Online Mod / Lampac: the row title IS the translation ("Многоголосый",
    // "Дубляж [Rus, 4K, SDR]" seen live), unless it is just the film title or a bare quality
    if (!voice && !isSerial && hint.titleIsVoice !== false && row.title && !isFilmTitle(row.title, query) && !/^\s*(?:\d{3,4}\s*p|4k|uhd)\s*$/i.test(row.title)) {
      voice = String(row.title).replace(VIEWED_RE, '').replace(/\bid:\s*\d+/gi, '').trim();
    }
    if (!voice) {
      var parts = String(row.qText + (row.prestige ? '' : ' / ' + row.info)).split(/\s*[\/|•·●]\s*/);
      var vs = [];
      for (var i = 0; i < parts.length; i++) {
        var pt = cleanVoice(parts[i]);
        if (pt && pt.length > 1 && !/^\d+$/.test(pt) && !/^(?:серия|серія|сезон|episode|season|s\d+|e\d+)(?![a-zа-яё])/i.test(pt) && !/\b(19|20)\d{2}\b/.test(pt) && vs.indexOf(pt) === -1) vs.push(pt);
      }
      voice = vs.join(', ');
    }
    if (!voice && win.voice) voice = win.voice;

    var season = null, episode = null;
    if (isSerial) {
      season = Number(json.s || json.season || 0) || null;
      episode = Number(json.e || json.episode || 0) || row.epNum || null;
      var t = row.title + ' ' + row.info + ' ' + row.qText;
      if (!episode) { var em = /(?:серия|серія|episode|эпизод|епізод|ep\.?)\s*(\d{1,4})|(\d{1,4})\s*(?:серия|серія|эпизод|епізод)|\bs\d{1,3}\s*[\/:]?\s*e\s*(\d{1,4})/i.exec(t); if (em) episode = Number(em[1] || em[2] || em[3]); }
      if (!season) { var sm = /(?:сезон|season)\s*(\d{1,3})|(\d{1,3})\s*сезон|\bs(\d{1,3})\s*[\/:]?\s*e\s*\d/i.exec(t); if (sm) season = Number(sm[1] || sm[2] || sm[3]); }
      if (!season) { var fs = /(\d{1,3})/.exec(filterTitle(win, 'season')); season = win.season || (fs ? Number(fs[1]) : 0) || Number(query.season || 0) || 1; }
    }

    var bal = balancerTitleOf(win);
    var hid = 'h' + (++state.seq);
    state.rows[hid] = { el: row.el, win: win };
    var item = {
      sourceId: plugin.id,
      sourceName: plugin.name + (bal ? ' [' + bal + ']' : ''),
      sourceGroup: 'installed',
      title: isSerial ? row.title : (query.title || row.title),
      mediaType: isSerial ? 'tv' : 'movie',
      season: season,
      episode: episode,
      voice: voice || 'Default',
      quality: quality || 'Unknown',
      format: 'hls',
      resolveUrl: 'https://plugin-harvest.invalid/' + hid,
      resolveType: 'plugin_harvest',
      resolveParams: { hid: hid },
      harvested: true
    };
    if (json.method === 'play' && json.url && /^https?:\/\//i.test(json.url) && !json.stream && !json.headers) {
      item.url = json.url;
      item.trustedStream = true;
      if (json.quality && typeof json.quality === 'object') item.qualities = json.quality;
    }
    return item;
  }

  // Folder rows look like "Начало 2010 / Inception" or "Начало 2018 / Origin / Сезонов: 1" (Online Mod, seen live)
  var SERIES_MARK_RE = /сезон|сезонів|эпизод|епізод|season|episodes/i;
  function folderScore(row, query) {
    var full = [row.title, row.qText, row.info].join(' / ');
    if (query.isSerial) {
      var want = Number(query.season || 1);
      var sm = /^(?:сезон|season)\s*(\d{1,3})$|^(\d{1,3})\s*сезон/i.exec(row.title);
      if (sm) return Number(sm[1] || sm[2]) === want ? 100 : 0;
    } else if (SERIES_MARK_RE.test(full)) {
      return 0;
    }
    var bonus = 0;
    var years = full.match(/\b(19\d{2}|20\d{2})\b/g);
    if (query.year && years && years.length) {
      var ok = false;
      for (var y = 0; y < years.length; y++) if (Math.abs(Number(years[y]) - Number(query.year)) <= 1) ok = true;
      if (!ok) return 0;
      bonus = 30;
    }
    var names = full.split(/\s*\/\s*/);
    var best = 0;
    for (var i = 0; i < names.length; i++) {
      var n = names[i].replace(/\(?\b(19|20)\d{2}\b\)?/g, '').trim();
      if (!n) continue;
      best = Math.max(best, BB.Utils.scoreTitleMatch(n, query.title), BB.Utils.scoreTitleMatch(n, query.originalTitle || ''));
    }
    return best >= 60 ? best + bonus : 0;
  }

  var EPISODE_ROW_RE = /^\s*s\d{1,3}\s*[\/:e]|(?:серия|серія|episode|эпизод|епізод)\s*\d/i;

  function press(el) {
    try {
      var ev = root.document.createEvent('Event');
      ev.initEvent('hover:enter', false, true);
      el.dispatchEvent(ev);
      return true;
    } catch (e) { return false; }
  }

  // Wait until the window settles: rows stable for QUIET_MS (or an explicit empty/error text),
  // folders followed. onSort(win) is called once when the balancer list is known.
  function watchWindow(win, plugin, query, ctx, deadline, hooks, onDone) {
    var follows = 0;
    var lastCount = -1;
    var stableSince = now();
    var finished = false;
    var sortSeen = false;
    var timer = null;

    function finish(reason) {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      var rows = win.dead ? [] : readRows(win);
      var items = [];
      var errors = [];
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].folder) continue;
        if (rows[i].error) { errors.push(rows[i].title); continue; }
        if (!query.isSerial && EPISODE_ROW_RE.test(rows[i].title)) continue; // a series opened for a film = wrong match
        items.push(parseRow(rows[i], win, plugin, query));
      }
      var why = items.length ? '' : (errors.length ? errors[0] : (win.dead ? '' : emptyReason(win)));
      if (!items.length && !why && reason === 'лимит времени') why = 'не ответил до конца лимита времени';
      if (!items.length && !why && reason === 'пусто') why = rows.length ? 'показал только похожие названия, этого фильма среди них нет' : 'нет строк';
      var label = plugin.name + (balancerTitleOf(win) ? ' [' + balancerTitleOf(win) + ']' : '') + (win.season && query.isSerial ? ' s' + win.season : '') + (win.voice ? ' {' + win.voice + '}' : '');
      log(label + ': ' + items.length + ' вариантов (' + reason + (why ? ': ' + why : '') + ')');
      onDone(items, why, label);
    }

    function tick() {
      if (win.dead) { finish('окно закрыто'); return; }
      if (ctx.cancelToken && ctx.cancelToken.cancelled) { finish('отменено'); return; }
      if (!sortSeen && win.sort && win.sort.length && hooks.onSort) { sortSeen = true; try { hooks.onSort(win); } catch (eS) {} }
      if (now() > deadline) { finish('лимит времени'); return; }
      stripImages(win);
      var rows = readRows(win);
      if (rows.length !== lastCount) { lastCount = rows.length; stableSince = now(); return; }
      var quiet = now() - Math.max(stableSince, win.lastChange) >= QUIET_MS;
      if (!quiet || win.loading) return;
      var playable = 0, folders = [];
      for (var i = 0; i < rows.length; i++) { if (rows[i].folder) folders.push(rows[i]); else if (!rows[i].error) playable++; }
      if (!playable && folders.length && follows < FOLDER_FOLLOW_MAX) {
        var best = null, bestSc = -1;
        for (var f = 0; f < folders.length; f++) { var sc = folderScore(folders[f], query); if (sc > bestSc) { bestSc = sc; best = folders[f]; } }
        if (best && bestSc >= 60) {
          follows++;
          if (query.isSerial) { var smm = /(\d{1,3})/.exec(best.title); if (smm && /сезон|season/i.test(best.title)) win.season = Number(smm[1]); }
          win.lastChange = now();
          lastCount = -1;
          withPatches(controllerPatches(null), function () { press(best.el); });
          return;
        }
      }
      if (playable) { finish('готово'); return; }
      var why = emptyReason(win);
      if (why || rows.length) { finish('пусто'); return; }
      if (now() - win.startedAt >= MIN_EMPTY_MS) finish('пусто');
    }

    timer = setInterval(tick, 250);
  }

  // Small task pool: tasks can be added while it runs
  function makePool(limit, onIdle) {
    var p = { active: 0, queue: [], closed: false };
    function next() {
      while (p.active < limit && p.queue.length) {
        var fn = p.queue.shift();
        p.active++;
        (function (task) {
          var called = false;
          var done = function () { if (called) return; called = true; p.active--; next(); };
          try { task(done); } catch (e) { done(); }
        })(fn);
      }
      if (!p.active && !p.queue.length && !p.closed) { p.closed = true; onIdle(); }
    }
    p.add = function (fn) { if (p.closed) return false; p.queue.push(fn); return true; };
    p.run = function () { setTimeout(next, 0); };
    p.kick = next;
    return p;
  }

  // ------------------------------------------------------------------ search
  function searchPlugin(plugin, query, ctx, done) {
    var movie = query.rawCard;
    if (!movie || !movie.id) { done({ items: [], error: { code: BB.STATUS.EMPTY, message: 'Нет карточки фильма' } }); return; }
    var deadline = now() + Math.max(4000, Number(ctx.timeoutMs || 30000) - 1500);
    state.searching++;
    snapshotLampac();
    ensureGuard();
    beginNotyGuard();
    var all = [];
    var reasons = [];
    var windows = 0;
    var perBalancer = {};
    var ended = false;
    var sum = state.summary[plugin.id] = { name: plugin.name, items: 0, windows: 0, notes: [] };

    function end() {
      if (ended) return;
      ended = true;
      state.searching = Math.max(0, state.searching - 1);
      if (state.searching === 0) { restoreStorage(); endNotyGuard(); }
      sum.items = all.length;
      sum.windows = windows;
      var err = null;
      if (!all.length) {
        var text = reasons.join(' | ');
        if (AUTH_RE.test(text)) err = { code: BB.STATUS.AUTH_REQUIRED, message: 'Нужен вход в аккаунт ' + plugin.name + (text ? ' (' + text.substr(0, 120) + ')' : '') };
        else err = { code: BB.STATUS.EMPTY, message: text ? ('Плагин ничего не нашёл: ' + text.substr(0, 160)) : 'Плагин ничего не нашёл' };
        sum.notes.push(err.message);
      }
      done({ items: all, error: err });
    }

    function collect(items, why, label) {
      // rows are never merged by their text: rows without a URL are different videos even when
      // they look the same (VK Видео in Cinema lists several "Начало (2010)" uploads)
      var fresh = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        all.push(it);
        fresh.push(it);
        perBalancer[it.sourceName] = (perBalancer[it.sourceName] || 0) + 1;
      }
      if (!items.length && why) { reasons.push(label + ': ' + why); sum.notes.push(label + ' — ' + why); }
      if (fresh.length && typeof ctx.onPartial === 'function') { try { ctx.onPartial(fresh); } catch (e) {} }
    }

    var comp0 = plugin.entry && plugin.entry.component;
    delete state.firstRun[comp0];
    if (noticePending(comp0)) {
      state.firstRun[comp0] = plugin.name;
      reasons.push('откройте плагин один раз на карточке фильма и подтвердите его сообщение');
      end();
      return;
    }

    var pushes = launchParams(plugin, movie);
    if (pushes.length && pushes[0].component === OBRIJ) {
      searchObrij(plugin, pushes[0], query, ctx, deadline, collect, function (n) { windows = n; }, end);
      return;
    }
    if (pushes.length && INPLACE[pushes[0].component]) {
      searchInplace(plugin, pushes[0], query, ctx, deadline, collect, function (n) { windows = n; }, end);
      return;
    }
    if (!pushes.length) {
      reasons.push('плагин не открыл окно для этой карточки');
      end();
      return;
    }

    var LIM = limits();
    if (LIM === LIGHT) log(plugin.name + ": лёгкий режим (телефон/ТВ): меньше скрытых окон");
    var pool = makePool(LIM.concurrency, end);
    var spawnedBal = {};
    var shownBal = {};

    function budgetLeft() { return windows < LIM.windows && now() < deadline - 3000 && !(ctx.cancelToken && ctx.cancelToken.cancelled); }

    // one task = one hidden window; sel = { stype, index, title } for season/voice windows
    function addWindowTask(params, lampac, bal, sel, isRoot) {
      if (!budgetLeft()) return;
      windows++;
      pool.add(function (taskDone) {
        if (!budgetLeft() && !isRoot) { taskDone(); return; }
        openWindow(params, lampac, bal, function (w) {
          if (!w) { log(plugin.name + ': компонент ' + params.component + ' не создан'); taskDone(); return; }
          var start = function () {
            watchWindow(w, plugin, query, ctx, deadline, {
              onSort: function (win) { if (isRoot && !bal) spawnBalancers(params, lampac, win); }
            }, function (items, why, label) {
              // a Lampac window may still end up on a balancer another window already showed
              var actual = sortSelected(w);
              var key = (actual ? actual.source : (w.balancerKey || 'default')) + (sel ? '|' + sel.stype + ':' + sel.index : '');
              if (shownBal[key]) {
                log(label + ': дубль балансера ' + key + ', строки не добавлены');
                items = [];
                why = '';
              }
              shownBal[key] = true;
              collect(items, why, label);
              if (query.isSerial && !sel && !w.dead) spawnFilters(params, lampac, bal, w);
              taskDone();
            });
          };
          if (!sel) { start(); return; }
          // season/voice window: wait for the plugin's own filter, then choose like the user would
          var waited = 0;
          var poll = setInterval(function () {
            waited += 300;
            var grp = filterGroup(w, sel.stype);
            if (grp && grp.items.length > sel.index && w.filter && typeof w.filter.onSelect === 'function') {
              clearInterval(poll);
              if (sel.stype === 'season') { var sn = /(\d{1,3})/.exec(String(sel.title)); w.season = sn ? Number(sn[1]) : (sel.index + 1); }
              if (sel.stype === 'voice') w.voice = String(sel.title || '').replace(/\s+/g, ' ').trim();
              w.lastChange = now();
              try { withPatches(controllerPatches(null), function () { w.filter.onSelect('filter', grp, grp.items[sel.index]); }); } catch (eF) { log(plugin.name + ': filter error ' + (eF && eF.message)); }
              start();
              return;
            }
            if (waited > 15000 || w.dead || now() > deadline) { clearInterval(poll); taskDone(); }
          }, 300);
        });
      });
      pool.kick();
    }

    function spawnBalancers(params, lampac, win) {
      var sort = win.sort || [];
      var limit = lampac ? LIM.extraLampac : LIM.extra;
      var count = 0;
      if (!win.balancerKey) for (var s0 = 0; s0 < sort.length; s0++) if (sort[s0] && sort[s0].selected) win.balancerKey = sort[s0].source;
      spawnedBal[win.balancerKey || '?'] = true;
      for (var b = 0; b < sort.length && count < limit; b++) {
        var bal = sort[b];
        if (!bal || bal.selected || bal.ghost || !bal.source || spawnedBal[bal.source]) continue;
        spawnedBal[bal.source] = true;
        count++;
        addWindowTask(params, lampac, { source: bal.source, title: String(bal.title || bal.source).replace(/\s*~.*$/, '').trim() }, null, false);
      }
    }

    // Series: other seasons (current voice) and other voices (current season) of this balancer
    function spawnFilters(params, lampac, bal, win) {
      var balObj = bal || (win.balancerKey ? { source: win.balancerKey, title: balancerTitleOf(win) } : null);
      var types = [["season", LIM.seasons], ["voice", LIM.voices]];
      for (var t = 0; t < types.length; t++) {
        var grp = filterGroup(win, types[t][0]);
        if (!grp || grp.items.length < 2) continue;
        var sel = selectedOf(grp);
        if (types[t][0] === 'season' && sel) { var sn = /(\d{1,3})/.exec(String(sel.title)); if (sn && !win.season) win.season = Number(sn[1]); }
        var made = 0;
        for (var j = 0; j < grp.items.length && made < types[t][1]; j++) {
          var it = grp.items[j];
          if (!it || it.selected) continue;
          made++;
          addWindowTask(params, lampac, balObj, { stype: types[t][0], index: j, title: it.title }, false);
        }
      }
    }

    for (var p = 0; p < pushes.length; p++) {
      var params = pushes[p];
      var lampac = isLampacCtor(getCtor(params.component));
      addWindowTask(params, lampac, null, null, true);
    }
    pool.run();
  }

  // ------------------------------------------------------------------ one window, many sources (2.9.1)
  function sourcesOf(win) {
    var out = [];
    for (var i = 0; i < (win.sort || []).length; i++) if (win.sort[i] && win.sort[i].source) out.push(String(win.sort[i].source));
    return out;
  }

  // Choose a source (and a voice) in the hidden window, the way its own menu does
  function selectInplace(win, source, voiceIndex) {
    if (win.dead || !win.filter || typeof win.filter.onSelect !== 'function') return false;
    try {
      withPatches(controllerPatches(null), function () {
        win.filter.onSelect('sort', { source: source, title: source });
        if (voiceIndex !== null && voiceIndex !== undefined) win.filter.onSelect('filter', { stype: 'voice' }, { index: voiceIndex });
      });
      return true;
    } catch (e) { log('выбор источника «' + source + '»: ' + (e && e.message)); return false; }
  }

  function findRow(win, title, episode) {
    var rows = readRows(win);
    for (var i = 0; i < rows.length; i++) {
      if (episode ? Number(rows[i].el.getAttribute('data-episode')) === episode : rows[i].title === title) return rows[i].el;
    }
    // the server may have renamed the voice meanwhile: still the source the user chose
    return !episode && rows.length ? rows[0].el : null;
  }

  // Episodes that have not come out yet are in the plugin's list too
  function isAired(card, season, episode) {
    var last = card && card.last_episode_to_air;
    if (!last || !last.season_number) return true;
    return season < last.season_number || (season === last.season_number && episode <= last.episode_number);
  }

  function inplaceItem(row, win, plugin, query, source, voice, voiceIndex, episode) {
    var item = parseRow(row, win, plugin, query);
    item.sourceName = plugin.name + ' [' + source + ']';
    if (voice) item.voice = voice;
    if (INPLACE[win.params.component].lang) item.language = INPLACE[win.params.component].lang;
    if (episode) { item.episode = episode; item.season = win.season; item.episodeTitle = row.title.replace(/^\d+\.\s*/, ''); }
    // another source may be shown in the window by the time the user presses OK
    state.rows[item.resolveParams.hid].locate = function () {
      return selectInplace(win, source, voiceIndex) ? findRow(win, row.title, episode) : null;
    };
    return item;
  }

  function seasonPatch(component, movieId, season) {
    var S = L().Storage, key = INPLACE[component].choiceKey, orig = S && S.cache;
    if (!season || typeof orig !== 'function') return [];
    return [{ obj: S, key: 'cache', fn: function (name) {
      var r = orig.apply(S, arguments);
      if (String(name) !== key) return r;
      var copy = {}, k;
      for (k in r || {}) if (Object.prototype.hasOwnProperty.call(r, k)) copy[k] = r[k];
      copy[movieId] = { season: season };
      return copy;
    } }];
  }

  function searchInplace(plugin, params, query, ctx, deadline, collect, setWindows, end) {
    var LIM = limits();
    var card = params.movie || {};
    var seasons = [null];
    if (query.isSerial) {
      seasons = [];
      var total = Math.max(1, Number(card.number_of_seasons || (card.seasons && card.seasons.length)) || 1);
      for (var s = 1; s <= total && seasons.length < LIM.seasons; s++) if (isAired(card, s, 1)) seasons.push(s);
    }
    var opened = 0;
    var pool = makePool(LIM.concurrency, end);

    function task(season) {
      return function (taskDone) {
        if (now() > deadline - 1500 || (ctx.cancelToken && ctx.cancelToken.cancelled)) { taskDone(); return; }
        var win = createWindow(params, { patches: seasonPatch(params.component, card.id, season) });
        if (!win) { collect([], 'компонент не создан', plugin.name); taskDone(); return; }
        win.season = season;
        setWindows(++opened);
        var label = plugin.name + (season ? ' s' + season : '');
        var known = '', changedAt = now(), taken = {}, got = 0;

        // read every source that has arrived so far and was not read yet; the last time (final)
        // all of them once more, for voices a source got later
        function take(final) {
          var src = sourcesOf(win), items = [];
          for (var i = 0; i < src.length; i++) {
            if (taken[src[i]] && (!final || query.isSerial)) continue;
            if (!selectInplace(win, src[i], null)) continue;
            var rows = readRows(win), j, v;
            if (!query.isSerial) {
              if (rows.length && !taken[src[i]]) taken[src[i]] = {};
              for (j = 0; j < rows.length; j++) {
                if (rows[j].folder || rows[j].error || taken[src[i]][rows[j].title]) continue;
                taken[src[i]][rows[j].title] = true;
                items.push(inplaceItem(rows[j], win, plugin, query, src[i], '', null, 0));
              }
              continue;
            }
            var voices = filterGroup(win, 'voice');
            if (!voices || !voices.items.length || !rows.length) continue;
            taken[src[i]] = true;
            for (v = 0; v < voices.items.length; v++) {
              for (j = 0; j < rows.length; j++) {
                var en = Number(rows[j].el.getAttribute('data-episode')) || 0;
                if (en && isAired(card, season, en)) items.push(inplaceItem(rows[j], win, plugin, query, src[i], String(voices.items[v].title || ''), v, en));
              }
            }
          }
          got += items.length;
          if (items.length) collect(items, '', label);
        }

        var timer = setInterval(function () {
          if (win.dead || (ctx.cancelToken && ctx.cancelToken.cancelled)) { clearInterval(timer); taskDone(); return; }
          stripImages(win);
          var cur = sourcesOf(win).join('|');
          if (cur !== known) { known = cur; changedAt = now(); }
          var late = now() > deadline;
          var settled = known && now() - changedAt >= INPLACE_QUIET_MS;
          var why = known ? '' : emptyReason(win);
          if (known) take();
          if (!late && !settled && !why) return;
          clearInterval(timer);
          if (known) take(true);
          log(label + ': ' + got + ' вариантов, источники: ' + (known || '-') + (late ? ' (лимит времени)' : ''));
          if (!got) collect([], why || (late ? 'не ответил до конца лимита времени' : 'нет строк'), label);
          taskDone();
        }, 300);
      };
    }
    for (var i = 0; i < seasons.length; i++) pool.add(task(seasons[i]));
    pool.run();
  }

  // ------------------------------------------------------------------ Обрій TV (2.12.1)
  // One window with up to 11 Ukrainian sites (UASerials, Eneyida, UAFlix, UAFilm...). Read in its
  // code and seen live 2026-12-26: the sites are checked first ("Джерело: … (2/5…)"), then source and
  // voice are chosen in its own Select menus and season / range of episodes with tabs; every choice
  // redraws the window at once, because the checked pages are kept. Its choice is stored under
  // 'obrij_…_choice_<id>': our choices are not written there, the user's own one stays.
  var OBRIJ = 'obrij_tv_watch';

  function obFind(win, sel) { var $r = rowRoot(win); return $r ? $r.find(sel) : jq()([]); }
  function obClean(s) { return String(s || '').replace(/★/g, '').replace(/\(\d+\/\d+…?\)/g, '').replace(/\s+/g, ' ').trim(); }

  // Runs fn so that nothing of the hidden window is seen or remembered; onMenu gets its Select menus
  function obQuiet(fn, onMenu) {
    var Lm = L(), S = Lm.Storage, oSet = S && S.set;
    var p = controllerPatches(null);
    if (Lm.Select) p.push({ obj: Lm.Select, key: 'show', fn: onMenu || noop });
    if (Lm.Noty) p.push({ obj: Lm.Noty, key: 'show', fn: noop });
    if (typeof oSet === 'function') p.push({ obj: S, key: 'set', fn: function (name) { if (/_choice_\d+$/.test(String(name))) return undefined; return oSet.apply(S, arguments); } });
    return withPatches(p, fn);
  }

  function obPill(win, label) {
    var hit = null;
    obFind(win, '.ob-filter').each(function () {
      var $l = jq()(this).find('.ob-label');
      if (!hit && $l.length && String($l.text()).indexOf(label) === 0) hit = this;
    });
    return hit;
  }
  function obValue(win, label) { var b = obPill(win, label); return b ? String(jq()(b).find('strong').text() || '') : ''; }
  function obMenu(win, label) {
    var menu = null, b = obPill(win, label);
    if (b) obQuiet(function () { press(b); }, function (m) { menu = m; });
    return menu && Array.isArray(menu.items) ? menu : null;
  }
  function obChoose(win, label, name) {
    if (!name || obClean(obValue(win, label)) === name) return true;
    var menu = obMenu(win, label);
    for (var i = 0; menu && i < menu.items.length; i++) {
      if (obClean(menu.items[i].title) !== name) continue;
      (function (it) { obQuiet(function () { menu.onSelect(it); }); })(menu.items[i]);
      return obClean(obValue(win, label)) === name;
    }
    return false;
  }

  // Tabs: [{ el, text, on }]; seasons, or ranges of episodes of a long season
  function obTabs(win, ranges) {
    var out = [];
    obFind(win, ranges ? '.ob-ranges .ob-filter' : '.ob-tabs .ob-filter').each(function () {
      var $e = jq()(this);
      if (!ranges && $e.closest('.ob-ranges').length) return;
      out.push({ el: this, text: String($e.find('strong').text() || '').trim(), on: $e.hasClass('ob-active') });
    });
    return out;
  }
  function obTab(win, ranges, text) {
    if (!text) return true;
    var tabs = obTabs(win, ranges);
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].text !== text) continue;
      if (!tabs[i].on) (function (el) { obQuiet(function () { press(el); }); })(tabs[i].el);
      return true;
    }
    return false;
  }
  function obBusy(win) { return obFind(win, '.ob-skel-card').length > 0; }

  function obGo(win, at) {
    if (win.dead) return false;
    try { return obChoose(win, 'Джерело', at.source) && !obBusy(win) && obTab(win, false, at.season) && obChoose(win, 'Озвучка', at.voice) && obTab(win, true, at.range); }
    catch (e) { log('Обрій: ' + (e && e.message)); return false; }
  }

  function obCards(win) {
    var out = [], rows = readRows(win);
    for (var i = 0; i < rows.length; i++) {
      var $e = jq()(rows[i].el);
      if (!$e.hasClass('ob-card') || $e.find('.ob-soon-badge').length) continue;
      rows[i].epNum = parseInt($e.find('.ob-tile-num').text(), 10) || 0;
      out.push(rows[i]);
    }
    return out;
  }

  // Sources of the menu that have a video. "немає відео" = checked, empty; "перевіряємо…" = not ready;
  // "інша назва" / "інший рік" = another film; "Всі джерела" repeats the same sites
  function obSources(menu) {
    var out = [];
    for (var i = 0; menu && i < menu.items.length; i++) {
      var it = menu.items[i], sub = String(it.subtitle || '');
      if (/^(?:★\s*)?(?:Торенти|Всі джерела)/.test(it.title) || /немає відео|перевіряємо|інша назва|інший рік/.test(sub)) continue;
      out.push({ name: obClean(it.title), quality: maxQuality(sub.split(' · ').slice(0, 3).join(' ')) });
    }
    return out;
  }

  function obItem(row, win, plugin, query, at, quality) {
    var item = parseRow(row, win, plugin, query);
    item.sourceName = plugin.name + ' [' + at.source + ']';
    if (at.voice) item.voice = at.voice;
    if (item.quality === 'Unknown' && quality) item.quality = quality;
    item.language = BB.Utils.detectLanguageFromText(item.voice, 'uk'); // Ukrainian sites only
    if (query.isSerial) {
      var sm = /Сезон\s*(\d+)/.exec(at.season || textOf(jq()(row.el), '.ob-card-sub'));
      item.episode = row.epNum || item.episode;
      item.season = sm ? Number(sm[1]) : item.season;
      item.episodeTitle = row.title.replace(/^\d+\.\s*/, '');
    }
    state.rows[item.resolveParams.hid].locate = function () {
      if (!obGo(win, at)) return null;
      var cards = obCards(win);
      for (var i = 0; i < cards.length; i++) if (cards[i].epNum === row.epNum) return cards[i].el;
      return null;
    };
    return item;
  }

  function searchObrij(plugin, params, query, ctx, deadline, collect, setWindows, end) {
    var LIM = limits();
    var win = createWindow(params, {});
    if (!win) { collect([], 'компонент не создан', plugin.name); end(); return; }
    setWindows(1);
    var got = 0, seen = {};
    function stopped() { return win.dead || (ctx.cancelToken && ctx.cancelToken.cancelled); }

    function read(sources) {
      var steps = [];
      function next() {
        if (stopped()) { end(); return; }
        var step = steps.shift();
        if (!step || now() > deadline + 800) {
          log(plugin.name + ': ' + got + ' вариантов, источники: ' + sources.map(function (s) { return s.name; }).join('|'));
          if (!got) collect([], 'нет строк', plugin.name);
          end();
          return;
        }
        try { step(); } catch (e) { log(plugin.name + ': ' + (e && e.message)); }
        setTimeout(next, 0);
      }
      function cards(at, quality) {
        return function () {
          if (!obGo(win, at)) return;
          var ranges = at.range === undefined ? obTabs(win, true) : [];
          if (ranges.length > 1) {
            for (var r = ranges.length - 1; r >= 0; r--) steps.unshift(cards({ source: at.source, season: at.season, voice: at.voice, range: ranges[r].text }, quality));
            return;
          }
          var rows = obCards(win), items = [];
          for (var i = 0; i < rows.length; i++) {
            var key = [at.source, at.season, at.voice, rows[i].epNum, rows[i].epNum ? '' : i].join('|');
            if (seen[key]) continue;
            seen[key] = true;
            items.push(obItem(rows[i], win, plugin, query, at, quality));
          }
          got += items.length;
          if (items.length) collect(items, '', plugin.name + ' [' + at.source + ']');
        };
      }
      function voices(at, quality) {
        return function () {
          if (!obGo(win, at)) return;
          var menu = obMenu(win, 'Озвучка');
          var list = menu ? menu.items.slice(0, Math.max(LIM.voices, 1)) : [];
          if (!list.length) { steps.unshift(cards(at, quality)); return; }
          for (var v = list.length - 1; v >= 0; v--) {
            steps.unshift(cards({ source: at.source, season: at.season, voice: obClean(list[v].title) }, maxQuality(list[v].subtitle) || quality));
          }
        };
      }
      function source(s) {
        return function () {
          var at = { source: s.name };
          if (!obGo(win, at)) return;
          var tabs = query.isSerial ? obTabs(win, false).filter(function (t) { return /^(?:✓\s*)?Сезон\s*\d+$/.test(t.text); }).slice(0, LIM.seasons) : [];
          if (!tabs.length) { steps.unshift(voices(at, s.quality)); return; }
          for (var t = tabs.length - 1; t >= 0; t--) steps.unshift(voices({ source: s.name, season: tabs[t].text }, s.quality));
        };
      }
      for (var i = 0; i < sources.length; i++) steps.push(source(sources[i]));
      next();
    }

    var timer = setInterval(function () {
      if (stopped()) { clearInterval(timer); end(); return; }
      stripImages(win);
      var late = now() > deadline - 1000;
      var label = obValue(win, 'Джерело');
      var empty = obFind(win, '.ob-empty');
      var ready = !obBusy(win) && !/\(\d+\/\d+/.test(label) && (obCards(win).length > 0 || empty.length > 0);
      if (!ready && !late) return;
      clearInterval(timer);
      var sources = obSources(obMenu(win, 'Джерело'));
      if (!sources.length) {
        collect([], String(empty.first().text() || '').trim() || (late ? 'не ответил до конца лимита времени' : 'нет видео'), plugin.name);
        end();
        return;
      }
      read(sources);
    }, 300);
  }

  // ------------------------------------------------------------------ registration
  function refreshAdapters() {
    if (!BB.SourceManager || !isEnabled()) return [];
    var list = listVideoPlugins();
    for (var i = 0; i < list.length; i++) {
      (function (plugin) {
        state.pluginIds[plugin.id] = plugin;
        if (BB.SourceManager.get(plugin.id)) return;
        BB.SourceManager.register({
          id: plugin.id,
          name: plugin.name + ' (плагин)',
          origin: 'installed',
          group: 'installed',
          protocol: 'plugin_harvest',
          priority: 70,
          enabledByDefault: true,
          authRequired: false,
          supportsMovies: true,
          supportsSeries: true,
          isCustomConnection: true,
          attribution: 'Installed Lampa plugin "' + plugin.name + '": results collected from its own hidden window',
          search: function (query, ctx, done) {
            var live = state.pluginIds[plugin.id];
            searchPlugin(live || plugin, query, ctx, done);
          }
        });
      })(list[i]);
    }
    return list;
  }

  // Play a harvested row: press the hidden row, the plugin starts Lampa.Player itself
  // opts.limitMs (2.10.0, magic button): how long to wait for the plugin, 25 s by default
  function play(item, onOk, onErr, opts) {
    var hid = item && item.resolveParams && item.resolveParams.hid;
    var row = hid && state.rows[hid];
    if (!row || !row.el || (row.win && row.win.dead)) {
      onErr({ code: BB.STATUS.EMPTY, message: 'Окно плагина уже закрыто — нажмите «Повторить»' });
      return;
    }
    var P = L().Player;
    var started = false;
    var origPlay = P && P.play;
    var t = null;
    if (P && typeof origPlay === 'function') {
      P.play = function () {
        started = true;
        P.play = origPlay;
        clearTimeout(t);
        var r = origPlay.apply(this, arguments);
        onOk();
        return r;
      };
    }
    var waited = 0;
    var limitMs = Number(opts && opts.limitMs) || 25000;
    var stepMs = Math.min(5000, limitMs);
    function check() {
      waited += stepMs;
      if (started) return;
      var asking = root.document && root.document.body && /selectbox--open/.test(root.document.body.className || '');
      if (asking && waited < 180000) { t = setTimeout(check, stepMs); return; }
      if (waited < limitMs) { t = setTimeout(check, stepMs); return; }
      if (P && P.play !== origPlay) P.play = origPlay;
      onErr({ code: BB.STATUS.TIMEOUT, message: 'Плагин не запустил плеер' });
    }
    t = setTimeout(check, stepMs);
    var target = row.el;
    if (row.locate) { try { target = row.locate(); } catch (eL) { target = null; } }
    if (!target || !press(target)) {
      clearTimeout(t);
      if (P) P.play = origPlay;
      onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Не удалось нажать строку плагина' });
    }
  }

  // the hidden window of a found variant is still open (a variant with its own link needs none)
  function isAlive(item) {
    var hid = item && item.resolveParams && item.resolveParams.hid;
    var row = hid && state.rows[hid];
    return !!(item && item.url) || !!(row && row.el && !(row.win && row.win.dead));
  }

  function firstRunNames() { var r = []; for (var k in state.firstRun) if (Object.prototype.hasOwnProperty.call(state.firstRun, k)) r.push(state.firstRun[k]); return r; }

  function report() {
    var list = listVideoPlugins();
    var per = [];
    for (var k in state.summary) {
      if (!Object.prototype.hasOwnProperty.call(state.summary, k)) continue;
      var s = state.summary[k];
      per.push(s.name + ': ' + s.items + ' вариантов, окон ' + s.windows + (s.notes.length ? ' | ' + s.notes.slice(0, 6).join(' | ') : ''));
    }
    return {
      enabled: isEnabled(),
      plugins: list.map(function (p) { return p.name + ' [' + (p.entry.component || '?') + ']'; }),
      skipped: state.skipped.slice(),
      perPlugin: per,
      live: state.instances.length,
      log: state.log.slice(-60)
    };
  }

  BB.PluginHarvest = {
    listVideoPlugins: listVideoPlugins,
    setCardContext: setCardContext,
    firstRunNames: firstRunNames,
    _isAired: isAired,
    refreshAdapters: refreshAdapters,
    searchPlugin: searchPlugin,
    play: play,
    isAlive: isAlive,
    destroyAll: destroyAll,
    isEnabled: isEnabled,
    report: report,
    _obSources: obSources,
    _obClean: obClean,
    _folderScore: folderScore,
    _parseRow: parseRow,
    _maxQuality: maxQuality,
    _cleanVoice: cleanVoice,
    _isLampacCtor: isLampacCtor,
    _internals: { ensureGuard: ensureGuard, restoreStorage: restoreStorage, dropGuard: dropGuard, snapshotLampac: snapshotLampac, isFilmTitle: isFilmTitle, makePool: makePool },
    _state: state
  };
})(typeof window !== 'undefined' ? window : global);

