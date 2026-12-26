// ==================== MODULE: src/player/direct.js ====================

/*
 * 2.12.0: the blue button opens the built-in player at once; voice and source are chosen inside it.
 * Strict ES5. Search -> VariantPicker -> Lampa's inner player. A variant without a link or a picture
 * is replaced by the next best one (MAX_TRIES at most).
 *
 * Buttons "voice" and "source" of the player's panel change the video the way Lampa's own quality
 * button does it (PlayerPanel 'quality' event): the player is not closed, the position stays.
 * If the new video has no picture, the previous one comes back.
 *
 * The network sources are asked first. Installed plugins need hidden windows, so they join when
 * nothing was taken in PLUGINS_AFTER_MS, or when one of the two menus is opened for the first time.
 *
 * s.phase: search -> resolve (link is being asked) -> handoff (Player.play was called, an ad of Lampa
 *          may come first) -> starting (no picture yet) -> playing
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var MAX_TRIES = 6;
  var TAKE_AFTER_MS = { great: 0, good: 400, ok: 1200, weak: 3000 };
  var PLUGINS_AFTER_MS = 600;
  var PLUGINS_WAIT_MS = 2500;
  var RESOLVE_LIMIT_MS = 6000;
  var RESOLVE_PLUGIN_MS = 12000;
  var START_LIMIT_MS = 9000;    // no picture yet and there is something else to try
  var SWITCH_LIMIT_MS = 25000;  // the user chose this variant: it gets more time
  var HANDOFF_LIMIT_MS = 8000;
  var s = null;                 // the only one: search, then the opened player
  var hooked = false;

  function ui(ru, uk) { return BB.I18n && BB.I18n.getLang && BB.I18n.getLang() === 'uk' ? uk : ru; }
  function L() { return root.Lampa || {}; }
  function P() { return BB.VariantPicker; }
  function esc(v) { return BB.Utils.escapeHtml(String(v === undefined || v === null ? '' : v)); }
  function noty(text) { if (L().Noty) L().Noty.show(text); }
  function playerOpened() { try { return !!L().Player.opened(); } catch (e) { return false; } }
  function playdata() { try { return L().Player.playdata() || null; } catch (e) { return null; } }
  function over(x) { return x.isFinished() || x.isCancelled(); }
  function sessionsOf(r) { return r.plugins ? [r.net, r.plugins] : [r.net]; }
  function allOver(r) { return over(r.net) && (r.plugins ? over(r.plugins) : !r.pluginsLeft); }
  function itemsOf(r) { return r.plugins ? r.net.getItems().concat(r.plugins.getItems()) : r.net.getItems(); }
  function setPhase(r, phase) { r.phase = phase; r.phaseAt = Date.now(); }

  // ------------------------------------------------------------------------------------- names
  function sourceName(item) { return String(item.sourceName || item.sourceId || '').replace(/\s*\((?:плагин|установлен)\)\s*$/i, '').replace(/\s*[~-]\s*\d{3,4}p?\s*\]/i, ']'); }
  function voiceName(entry) { return entry.voice.name || ui('Озвучка не указана', 'Озвучення не вказано'); }
  function langName(lang) { return { uk: ui('украинский', 'українська'), ru: ui('русский', 'російська'), en: ui('английский', 'англійська') }[lang] || lang; }
  function qualityName(item) { return Number(item.qualityRank) ? String(item.quality) : ''; }
  function joined(list) { var out = []; for (var i = 0; i < list.length; i++) if (list[i]) out.push(list[i]); return out.join('  ·  '); }

  // ------------------------------------------------------------------------------------- choice
  // Progress of an episode: Lampa's own mark (other plugins use it too) or BLUE-BUTTON's
  function progressReader(card, query) {
    var T = L().Timeline;
    return function (season, episode) {
      var best = { percent: 0, updated: 0 };
      function take(p) { if (p && Number(p.percent) > 0 && (!best.percent || Number(p.updated || 0) > best.updated)) best = { percent: Number(p.percent), updated: Number(p.updated || 0) }; }
      if (!T) return best;
      try { if (T.watchedEpisode) take(T.watchedEpisode(card, season, episode, true)); } catch (e) {}
      try { if (T.view) take(T.view([query.tmdbId || query.title, season, episode].join('_'))); } catch (e2) {}
      return best;
    };
  }

  function pickOpts(r, tried) {
    return {
      langs: BB.QualitySorter.parseLangPrefs(), stats: P().stats(), tried: tried || {},
      title: r.card.title || r.card.name || '', year: String(r.card.release_date || '').slice(0, 4), voice: r.serial ? P().rememberedVoice(r.card) : ''
    };
  }

  function candidates(r) {
    var all = itemsOf(r), items = all;
    if (r.serial) {
      var ep = r.target || P().chooseEpisode(r.card, all, r.progress);
      if (!ep) return [];
      // the list of episodes is known from the card: fixed at once. Otherwise when all sources answered
      if (r.fromCard || allOver(r)) r.target = ep;
      items = P().itemsOf(all, ep);
      if (!items.length && allOver(r)) {
        var near = P().nearestEpisode(all, ep);
        if (near) { r.target = near; items = P().itemsOf(all, near); }
      }
    }
    return P().rank(items, pickOpts(r, r.tried));
  }

  function decide(r) {
    if (s !== r || r.phase !== 'search') return;
    var o = pickOpts(r, r.tried);
    var best = P().fastest(candidates(r), o);
    var waited = Date.now() - r.startedAt;
    var g = best ? P().grade(best, o) : '';
    var sure = !r.serial || !!r.target;
    var enough = !!best && sure && (r.tries > 0 || waited >= TAKE_AFTER_MS[g]) &&
      !(g === 'weak' && !r.tries && (r.plugins || r.pluginsLeft) && waited < PLUGINS_WAIT_MS);
    if (!enough && r.pluginsLeft && (over(r.net) || waited >= PLUGINS_AFTER_MS)) askPlugins(r);
    var finished = allOver(r);
    if (!best) {
      if (finished) fail(r, r.tries ? ui('Ни один вариант не запустился', 'Жоден варіант не запустився') : ui('Ничего не найдено в источниках', 'Нічого не знайдено в джерелах'));
      return;
    }
    if (finished || enough) launch(r, best);
  }

  // -------------------------------------------------------------------------------- first start
  function launch(r, entry) {
    var attempt = { entry: entry, dead: false };
    r.attempt = attempt;
    r.tried[entry.item.id] = 1;
    r.tries++;
    setPhase(r, 'resolve');
    loadingText(r, ui('Открываю: ', 'Відкриваю: ') + joined([entry.voice.name, sourceName(entry.item), qualityName(entry.item)]));
    if (playerOpened()) { change(r, attempt, 0); return; }
    var all = itemsOf(r);
    attempt.limit = entry.item.resolveType === 'plugin_harvest' ? RESOLVE_PLUGIN_MS : RESOLVE_LIMIT_MS;
    function alive() { return s === r && r.attempt === attempt && !attempt.dead; }
    BB.PlayerManager.play(rich(r, entry.item, all), all, r.net.query, function () {}, function (err) {
      if (alive()) next(r, err && err.message);
    }, {
      alive: alive,
      limitMs: attempt.limit,
      onPlay: function (data) {
        data.launch_player = 'inner';
        data.bbItem = entry.item.id;
        r.current = entry.item;
        setPhase(r, 'handoff');
        stopLoading(r);
      }
    });
  }

  function rich(r, item, all) { return P().withQualities(item, r.serial ? P().itemsOf(all, { season: Number(item.season), episode: Number(item.episode) }) : all); }

  function next(r, why) {
    if (s !== r) return;
    r.attempt.dead = true;
    P().remember(r.attempt.entry.item, false);
    if (root.console) console.log('BLUE-BUTTON direct: not started:', sourceName(r.attempt.entry.item), '—', why || '');
    setPhase(r, 'search');
    if (r.tries < MAX_TRIES) { decide(r); return; }
    fail(r, ui('Видео не запустилось', 'Відео не запустилося'));
  }

  // ----------------------------------------------------------------- another video, same player
  /* attempt.back: { item, data, time } — what to return to when the user's choice does not work */
  function change(r, attempt, time) {
    var item = attempt.entry.item, all = itemsOf(r);
    function alive() { return s === r && r.attempt === attempt && !attempt.dead && playerOpened(); }
    function bad(err) { if (alive()) notChanged(r, attempt, err && err.message); }
    attempt.limit = item.resolveType === 'plugin_harvest' ? RESOLVE_PLUGIN_MS : RESOLVE_LIMIT_MS + 4000;
    attempt.time = time;
    setPhase(r, 'resolve');
    if (item.resolveType === 'plugin_harvest' && !item.url) {
      // the plugin gives its own data (and its own playlist right after that)
      BB.PluginHarvest.play(item, function () {}, bad, {
        limitMs: attempt.limit,
        alive: alive,
        onPlay: function (data) { data.bbItem = item.id; swap(r, attempt, data, null); return true; }
      });
      return;
    }
    BB.PlayerManager.resolveItem(item, new BB.Http.CancelToken(), function (ready) {
      if (!alive()) return;
      var full = rich(r, ready, all);
      swap(r, attempt, BB.PlayerManager.buildPlayPayload(full, r.net.query), BB.PlayerManager.buildEpisodePlaylist(full, all, r.net.query));
    }, bad);
  }

  var TAKEN = ['title', 'quality', 'subtitles', 'headers', 'bbItem', 'season', 'episode', 'hls_type', 'hls_manifest_timeout'];
  var FOREIGN = ['error', 'url_reserve', 'voiceovers', 'translate', 'segments', 'quality_switched', 'flow_switched', 'ffprobe', 'vast_url', 'vast_msg'];

  function snapshot(work) { var c = {}, i; for (i = 0; i < TAKEN.length; i++) c[TAKEN[i]] = work[TAKEN[i]]; c.url = work.url; return c; }

  function swap(r, attempt, data, playlist) {
    var Lm = L(), work = playdata(), i, k;
    if (!work) return;
    for (i = 0; i < TAKEN.length; i++) {
      k = TAKEN[i];
      if (data[k] !== undefined) work[k] = data[k];
      else if (k !== 'season' && k !== 'episode') delete work[k];
    }
    for (i = 0; i < FOREIGN.length; i++) delete work[FOREIGN[i]];
    var qs = work.quality && typeof work.quality === 'object' && Object.keys(work.quality).length > 1 ? work.quality : null;
    var url = data.url;
    if (qs && Lm.Player.getUrlQuality) url = Lm.Player.getUrlQuality(qs, false) || url;
    if (!qs) delete work.quality;
    r.current = attempt.entry.item;
    r.first = null;
    r.seekTo = attempt.time > 5 ? attempt.time : 0;
    setPhase(r, 'starting');
    freeze(false);
    Lm.PlayerPanel.listener.send('quality', { name: attempt.entry.item.quality, url: url });
    delete work.quality_switched;
    // the panel: qualities, audio tracks and subtitles belong to the new video
    var panel = Lm.PlayerPanel.render();
    if (Lm.PlayerPanel.quality) Lm.PlayerPanel.quality(qs || {}, url);
    if (!qs) panel.find('.player-panel__quality').text('auto');
    panel.find('.player-panel__tracks,.player-panel__subs').addClass('hide');
    if (work.subtitles && work.subtitles.length && Lm.Player.subtitles) { try { Lm.Player.subtitles(work.subtitles); } catch (e) {} }
    if (Lm.PlayerInfo && Lm.PlayerInfo.set && work.title) { try { Lm.PlayerInfo.set('name', work.title); } catch (e2) {} }
    if (Lm.PlayerPlaylist && Lm.PlayerPlaylist.url) Lm.PlayerPlaylist.url(url);
    if (playlist) {
      Lm.Player.playlist(playlist.length > 1 ? playlist : []);
      if (playlist.length > 1) BB.PlayerManager.watchEpisodeEnd();
    }
  }

  // The choice of the user gave nothing: go back to what was playing. A start: the next variant
  function notChanged(r, attempt, why) {
    if (!attempt.back) { next(r, why); return; }
    attempt.dead = true;
    P().remember(attempt.entry.item, false);
    r.failed[attempt.entry.item.id] = 1;
    noty(sourceName(attempt.entry.item) + ': ' + ui('не открылось, возвращаю прежнее', 'не відкрилося, повертаю попереднє'));
    var back = attempt.back;
    if (r.phase === 'resolve') { freeze(false); setPhase(r, 'playing'); return; } // the old video is still there
    var again = { entry: back.entry, dead: false, time: back.time };
    r.attempt = again;
    swap(r, again, back.data, back.playlist);
    again.returned = true;
  }

  function freeze(on) { try { L().Player.loading(on); } catch (e) {} }

  function choose(entry) {
    var r = s, work = playdata();
    if (!r || !work || !playerOpened()) return;
    if (r.current && entry.item.id === r.current.id) return;
    var time = 0;
    try { time = Number(L().PlayerVideo.video().currentTime) || 0; } catch (e) {}
    if (r.phase !== 'playing' && r.attempt && r.attempt.time) time = Math.max(time, r.attempt.time);
    var cur = r.current && entryOf(r, r.current);
    var list = [];
    try { list = L().PlayerPlaylist.get().slice(); } catch (e2) {}
    var attempt = { entry: entry, dead: false, back: cur ? { entry: cur, data: snapshot(work), time: time, playlist: list } : null };
    if (r.attempt) r.attempt.dead = true;
    r.attempt = attempt;
    freeze(true);
    change(r, attempt, time);
  }

  // ---------------------------------------------------------------------- menus in the player
  // What is on the screen now. Lampa may have gone to another episode by itself
  function now(r) {
    var work = playdata() || {}, all = itemsOf(r), i;
    if (work.bbItem && (!r.current || r.current.id !== work.bbItem)) {
      for (i = 0; i < all.length; i++) if (all[i].id === work.bbItem) { r.current = all[i]; break; }
    }
    if (!r.serial) return null;
    if (work.season && work.episode) return { season: Number(work.season), episode: Number(work.episode) };
    // entries of a plugin's own playlist may have no numbers: count from the first one
    var pos = 0;
    try { L().PlayerPlaylist.active(); pos = L().PlayerPlaylist.position(); } catch (e) {}
    if (!r.current) return r.target;
    if (!r.first || r.first.id !== r.current.id) r.first = { id: r.current.id, pos: pos };
    return { season: Number(r.current.season), episode: Number(r.current.episode) + pos - r.first.pos };
  }

  function entries(r) {
    var ep = now(r), all = itemsOf(r);
    return P().rank(ep ? P().itemsOf(all, ep) : all, pickOpts(r));
  }
  function entryOf(r, item) {
    var v = P().voiceInfo(item, r.card.title || r.card.name || '');
    return { item: item, voice: v, source: P().sourceInfo(item) };
  }

  // One row per voice. The current source is preferred, then the best one
  function voiceRows(list, current) {
    var rows = [], by = {}, src = current ? sourceName(current.item) : '';
    for (var i = 0; i < list.length; i++) {
      var e = list[i], k = e.voice.key || '-';
      if (!by[k]) { by[k] = { key: k, entry: e, sources: {}, best: 0 }; rows.push(by[k]); }
      var row = by[k];
      row.sources[sourceName(e.item)] = 1;
      row.best = Math.max(row.best, Number(e.item.qualityRank || 0));
      if (src && sourceName(e.item) === src && sourceName(row.entry.item) !== src) row.entry = e;
    }
    return rows;
  }
  // One row per source. The current voice is preferred, then the best one
  function sourceRows(list, current) {
    var rows = [], by = {}, voice = current ? current.voice.key : '';
    for (var i = 0; i < list.length; i++) {
      var e = list[i], k = sourceName(e.item);
      if (!by[k]) { by[k] = { key: k, entry: e, voices: {} }; rows.push(by[k]); }
      by[k].voices[e.voice.key || '-'] = 1;
      if (voice && e.voice.key === voice && by[k].entry.voice.key !== voice) by[k].entry = e;
    }
    return rows;
  }

  function openMenu(kind) {
    var r = s, Lm = L();
    if (!r || !Lm.Select || !playerOpened()) return;
    if (r.pluginsLeft) askPlugins(r);
    var list = entries(r), cur = r.current ? entryOf(r, r.current) : null;
    var rows = kind === 'voice' ? voiceRows(list, cur) : sourceRows(list, cur);
    var curKey = !cur ? '' : kind === 'voice' ? cur.voice.key || '-' : sourceName(cur.item);
    var items = [];
    for (var i = 0; i < rows.length; i++) {
      var e = rows[i].entry, on = rows[i].key === curKey, n;
      var sub = kind === 'voice'
        ? [langName(e.voice.lang), rows[i].best ? rows[i].best + 'p' : '', (n = Object.keys(rows[i].sources)).length > 1 ? ui('источников: ', 'джерел: ') + n.length : n[0]]
        : [voiceName(e), qualityName(e.item), (n = Object.keys(rows[i].voices).length) > 1 ? ui('озвучек: ', 'озвучень: ') + n : ''];
      if (r.failed[e.item.id]) sub.push(ui('не открылось', 'не відкрилося'));
      items.push({ title: esc(kind === 'voice' ? voiceName(e) : rows[i].key), subtitle: esc(joined(sub)), selected: on, bbEntry: on ? null : e });
    }
    if (!allOver(r)) items.push({ title: ui('Ищу ещё…', 'Шукаю ще…'), subtitle: ui('Откройте это меню снова через несколько секунд', 'Відкрийте це меню знову за кілька секунд'), bbNothing: true });
    items.push({ title: ui('Полный список BLUE-BUTTON', 'Повний список BLUE-BUTTON'), subtitle: ui('Закрыть плеер и выбрать самому', 'Закрити плеєр і обрати самому'), bbList: true });
    var back = Lm.Controller.enabled().name;
    Lm.Select.show({
      title: kind === 'voice' ? ui('Озвучка', 'Озвучення') : ui('Источник', 'Джерело'),
      items: items,
      onSelect: function (a) {
        Lm.Controller.toggle(back);
        if (a.bbList) { var card = r.card; Lm.Player.close(); openList(card); return; }
        if (a.bbEntry && s === r) choose(a.bbEntry);
      },
      onBack: function () { Lm.Controller.toggle(back); }
    });
  }

  var ICON_VOICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var ICON_SOURCE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5"/></svg>';

  // The buttons live in Lampa's own panel, so the remote, the mouse and the phone menu find them
  function addButtons() {
    var panel = L().PlayerPanel && L().PlayerPanel.render && L().PlayerPanel.render();
    if (!panel || panel.find('.bb-direct').length) return;
    if (!root.document.getElementById('bb212-css')) root.$('<style id="bb212-css">.bb-direct .button{width:auto!important;display:flex;align-items:center;padding-left:.8em;padding-right:.8em}.bb-direct .button svg{flex:0 0 auto}.bb-direct .button span{margin-left:.5em;white-space:nowrap}.bb-direct .tooltip{display:none!important}</style>').appendTo('head');
    var box = root.$('<div class="player-panel__box-buttons bb-direct"></div>');
    function add(kind, icon, text) {
      var b = root.$('<div class="button selector bb-direct__' + kind + '">' + icon + '<span></span><div class="tooltip"></div></div>');
      b.find('.tooltip,span').text(text); // the phone menu takes the name from .tooltip
      b.on('hover:enter', function () { openMenu(kind); });
      box.append(b);
    }
    add('voice', ICON_VOICE, ui('Озвучка', 'Озвучення'));
    add('source', ICON_SOURCE, ui('Источник', 'Джерело'));
    panel.find('.player-panel__tv-visible').first().prepend(box);
  }
  function removeButtons() { try { L().PlayerPanel.render().find('.bb-direct').remove(); } catch (e) {} }

  // ----------------------------------------------------------------------------------- watching
  function visible(sel) { var n = root.document.querySelector(sel); return !!(n && n.offsetWidth); }
  // Lampa asks something or shows an ad: the clock stops
  function lampaIsBusy() {
    return /selectbox--open/.test(root.document.body.className) || visible('.modal') || visible('.ad-video-block') || visible('.ad-preroll');
  }

  function tick(r) {
    if (s !== r) return;
    if (r.phase === 'search') { decide(r); return; }
    if (r.phase === 'playing') return;
    if (lampaIsBusy()) { r.phaseAt = Date.now(); return; }
    var t = Date.now() - r.phaseAt, a = r.attempt;
    if (r.phase === 'resolve' && t > a.limit + 1000) { if (playerOpened()) notChanged(r, a, 'timeout'); else next(r, 'timeout'); }
    else if (r.phase === 'handoff' && t > HANDOFF_LIMIT_MS) { if (!playerOpened()) end(r); }
    else if (r.phase === 'starting' && !a.returned) {
      if (a.back ? t > SWITCH_LIMIT_MS : t > START_LIMIT_MS && r.tries < MAX_TRIES && candidates(r).length) notChanged(r, a, 'no picture');
    }
  }

  function picture() {
    var r = s;
    if (!r || r.phase !== 'starting') return;
    setPhase(r, 'playing');
    if (r.seekTo) {
      try {
        var v = L().PlayerVideo.video(), d = Number(v.duration) || 0;
        var to = d > 30 ? Math.min(r.seekTo, d - 15) : r.seekTo;
        if (Math.abs(Number(v.currentTime) - to) > 5) L().PlayerVideo.to(to); // Lampa did not do it itself
      } catch (e) {}
      r.seekTo = 0;
    }
    if (r.attempt.returned) return;
    P().remember(r.attempt.entry.item, true);
    P().rememberVoice(r.card, r.attempt.entry.item);
  }

  function hookPlayer() {
    var Lm = L();
    if (hooked || !Lm.Player || !Lm.Player.listener || !Lm.PlayerVideo || !Lm.PlayerVideo.listener) return;
    hooked = true;
    Lm.Player.listener.follow('start', function () {
      if (!s) return;
      if (s.phase === 'handoff') setPhase(s, 'starting');
      try { addButtons(); } catch (e) {}
    });
    Lm.Player.listener.follow('destroy', function () {
      // also comes between two episodes: the player is opened again at once
      var r = s;
      if (r && !/^(?:search|handoff)$/.test(r.phase)) setTimeout(function () { if (s === r && !playerOpened() && !lampaIsBusy()) end(r); }, 1500);
    });
    Lm.PlayerVideo.listener.follow('timeupdate', function (e) { if (e && e.current > 0 && e.duration) picture(); });
    Lm.PlayerVideo.listener.follow('error', function (e) {
      if (!s || s.phase !== 'starting' || !e || !e.fatal) return;
      var r = s, a = r.attempt;
      if (a.returned) return;
      setPhase(r, 'failed');
      setTimeout(function () { if (s === r && r.phase === 'failed' && r.attempt === a) notChanged(r, a, e.error); }, 0); // not inside the player's own event
    });
  }

  // ------------------------------------------------------------------------------- start / stop
  function loadingText(r, text) { if (r.loading && L().Loading && L().Loading.setText) L().Loading.setText(text); }
  function stopLoading(r) { if (r.loading) { r.loading = false; L().Loading.stop(); } }

  function end(r) {
    if (s !== r) return;
    clearInterval(r.timer);
    if (r.attempt) r.attempt.dead = true;
    stopLoading(r);
    sessionsOf(r).forEach(function (x) { if (!over(x)) x.cancel(); });
    s = null;
    if (!playerOpened()) removeButtons();
    // hidden windows of the plugins were needed while their video played
    if (r.plugins) setTimeout(function () {
      var a = null;
      if (s || playerOpened()) return;
      try { a = L().Activity.active(); } catch (e) {}
      if (a && a.component === BB.COMPONENT_ID) return; // that screen cleans up itself
      try { BB.PluginHarvest.destroyAll(); } catch (e2) {}
    }, 3000);
  }

  function fail(r, text) {
    var opened = playerOpened();
    end(r);
    noty(text);
    if (opened) { try { L().Player.close(); } catch (e) {} }
    openList(r.card); // the full list tells what each source has answered
  }

  function openList(card) {
    L().Activity.push({ url: '', title: card.title || card.name || 'BLUE-BUTTON NEXT', component: BB.COMPONENT_ID, movie: card, page: 1 });
  }

  function hasPlugins(query) {
    if (!BB.PluginHarvest) return false;
    try {
      BB.PluginHarvest.refreshAdapters();
      return BB.SourceManager.getEnabledAdapters(query).some(function (a) { return /^harv_/.test(String(a.id)); });
    } catch (e) { return false; }
  }
  function askPlugins(r) {
    r.pluginsLeft = false;
    r.plugins = BB.SearchEngine.createSession(r.card, { only: 'plugins' });
    follow(r, r.plugins);
    r.plugins.start();
  }

  // Decide as soon as a source answers, not at the next tick
  function follow(r, session) {
    var t = null;
    function soon() { if (s === r && !t) t = setTimeout(function () { t = null; decide(r); }, 60); }
    session.bus.on('source:done', soon);
    session.bus.on('source:partial', soon);
    session.bus.on('search:complete', function () {
      if (s === r && BB.Diagnostics) BB.Diagnostics.recordSession(session);
      soon();
    });
  }

  function start(card) {
    var Lm = L();
    if (s && (s.loading || playerOpened())) return true; // the second event of the same press
    if (s) end(s);
    if (!card || (!card.id && !card.title && !card.name) || !Lm.PlayerPanel || !Lm.PlayerVideo || !Lm.Player || !Lm.Loading) return false;
    hookPlayer();
    var net = BB.SearchEngine.createSession(card, { only: 'net' });
    var r = s = {
      card: card, net: net, plugins: null, pluginsLeft: false, serial: !!net.query.isSerial, tried: {}, failed: {}, tries: 0,
      target: null, fromCard: !!(card.seasons instanceof Array && card.seasons.length), startedAt: Date.now(),
      attempt: null, current: null, seekTo: 0, loading: true
    };
    r.progress = progressReader(card, net.query);
    setPhase(r, 'search');
    r.pluginsLeft = hasPlugins(net.query);
    Lm.Loading.start(function () { end(r); }, ui('Ищу лучший вариант…', 'Шукаю найкращий варіант…'));
    follow(r, net);
    r.timer = setInterval(function () { tick(r); }, 250);
    net.start();
    return true;
  }

  BB.DirectPlay = {
    start: start,
    openList: openList,
    // 'player' (default): straight into the player; 'list': the screen with all variants, as before 2.12.0
    isOn: function () { return BB.Storage.get('button_action', 'player') !== 'list'; },
    state: function () { return s ? { phase: s.phase, tries: s.tries, target: s.target, current: s.current } : null; },
    _open: openMenu,
    _voiceRows: voiceRows,
    _sourceRows: sourceRows
  };
})(typeof window !== 'undefined' ? window : global);
