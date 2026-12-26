// ==================== MODULE: src/ui/magic_play.js ====================

/*
 * Magic button on the film card: one press -> the film plays
 * Strict ES5. Search (the same as on the BLUE-BUTTON screen) -> MagicPicker -> player.
 * A variant that gives no link, or whose video does not start, is replaced by the next best one
 * (MAX_TRIES at most). "Back" stops everything; "choose myself" opens the BLUE-BUTTON screen.
 *
 * Speed: the search starts when the film card opens (prepare), and the link of the best variant is
 * asked for in advance, so a press usually only opens the player. Installed plugins need hidden
 * windows, so they are never touched in advance: they join after the press, if nothing good is ready.
 *
 * phase: search -> resolve (link is being asked) -> handoff (Lampa.Player.play was called; an ad or
 *        a dialog of Lampa may come first) -> starting (player open, no picture yet) -> done
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var MAX_TRIES = 5;
  // How long the search must have been running (from the opening of the card, not from the press)
  // before a variant of this grade is taken. 'great' is taken at once.
  var TAKE_AFTER_MS = { great: 0, good: 400, ok: 1200, weak: 3000 };
  var PLUGINS_AFTER_MS = 600;  // after the press: installed plugins join if nothing was taken yet
  var PLUGINS_WAIT_MS = 2500;  // a weak variant waits this long for them
  var PREPARE_DELAY_MS = 60;   // the card is drawn first
  var PREPARED_TTL_MS = 10 * 60000; // links get old
  var PREPARED_MAX = 3;
  var LINKS_AHEAD = 4;
  var PROBE_LIMIT_MS = 6000;
  var RESOLVE_LIMIT_MS = 5000;
  var RESOLVE_PLUGIN_MS = 12000;
  var START_LIMIT_MS = 8000;  // player open but no picture, while there is something else to try
  var HANDOFF_LIMIT_MS = 8000;
  var CONTROLLER = 'bb_magic';
  var run = null;
  var hooked = false;

  function ui(ru, uk) { return BB.I18n && BB.I18n.getLang && BB.I18n.getLang() === 'uk' ? uk : ru; }
  function L() { return root.Lampa || {}; }
  function flag(key) { var v = BB.Storage.get(key, true); return !(v === false || v === 'false'); }
  function noty(text) { if (L().Noty) L().Noty.show(text); }

  // Progress of an episode: Lampa's own mark (used by the installed plugins too) or BLUE-BUTTON's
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

  function describe(entry) {
    var it = entry.item, parts = [];
    if (it.season !== null && it.episode !== null && it.mediaType === 'tv') parts.push('S' + it.season + ' E' + it.episode);
    if (entry.voice.name) parts.push(entry.voice.name.length > 44 ? entry.voice.name.slice(0, 43) + '…' : entry.voice.name);
    parts.push(String(it.sourceName || '').replace(/\s*\((?:плагин|установлен)\)\s*$/i, ''));
    if (Number(it.qualityRank)) parts.push(it.quality);
    return parts.join('  ·  ');
  }

  // r.session: everything except the installed plugins; r.plugins: only them (may be absent)
  function sessionsOf(r) { return r.plugins ? [r.session, r.plugins] : [r.session]; }
  function over(s) { return s.isFinished() || s.isCancelled(); }
  function allOver(r) { return over(r.session) && (r.plugins ? over(r.plugins) : !r.pluginsLeft); }
  function itemsOf(r) { return r.plugins ? r.session.getItems().concat(r.plugins.getItems()) : r.session.getItems(); }

  function progressOf(r) {
    var total = 0, done = 0;
    sessionsOf(r).forEach(function (s) {
      var st = s.getStatuses();
      for (var k in st) {
        if (!Object.prototype.hasOwnProperty.call(st, k) || !st[k] || st[k].state === BB.STATUS.DISABLED || st[k].state === BB.STATUS.SKIPPED) continue;
        total++;
        if (st[k].state !== 'LOADING' && st[k].state !== 'QUEUED') done++;
      }
    });
    return { total: total, done: done };
  }

  // ----------------------------------------------------------------------------------- choice
  function candidates(r) {
    var all = itemsOf(r);
    var items = all;
    if (r.serial) {
      var ep = r.target || (r.target = null);
      if (!ep) ep = BB.MagicPicker.chooseEpisode(r.card, all, r.progress);
      if (!ep) return [];
      // the list of episodes is known from the card: fixed at once. Otherwise only when all sources answered
      if (r.fromCard || allOver(r)) r.target = ep;
      items = BB.MagicPicker.itemsOf(all, ep);
      if (!items.length && allOver(r)) {
        var near = BB.MagicPicker.nearestEpisode(all, ep);
        if (near) { r.target = near; items = BB.MagicPicker.itemsOf(all, near); }
      }
    }
    return BB.MagicPicker.rank(items, r.pickOpts);
  }

  function decide(r) {
    if (run !== r || r.phase !== 'search') return;
    var best = BB.MagicPicker.fastest(candidates(r), r.pickOpts);
    var pressed = Date.now() - r.startedAt;
    var searching = Date.now() - r.searchedAt;
    var g = best ? BB.MagicPicker.grade(best, r.pickOpts) : '';
    // a series is ready only when the wanted episode is certain
    var sure = !r.serial || !!r.target;
    var enough = !!best && sure && (r.tries > 0 || searching >= TAKE_AFTER_MS[g]) && !(g === 'weak' && !r.tries && (r.plugins || r.pluginsLeft) && pressed < PLUGINS_WAIT_MS);
    if (!enough && r.pluginsLeft && (over(r.session) || pressed >= PLUGINS_AFTER_MS)) askPlugins(r);
    var finished = allOver(r);
    var p = progressOf(r);
    if (best) BB.PlayerIntro.setPick(describe(best));
    BB.PlayerIntro.setState(
      (best ? ui('Выбираю лучшую озвучку', 'Обираю найкраще озвучення') : ui('Ищу фильм в источниках', 'Шукаю в джерелах')) +
      (p.total ? '  ·  ' + p.done + ' ' + ui('из', 'з') + ' ' + p.total : ''), p.total ? p.done / p.total * 0.8 : 0.05);
    if (!best) {
      if (finished) fail(r, r.tries ? ui('Ни один вариант не запустился. Попробуйте выбрать вручную.', 'Жоден варіант не запустився. Спробуйте обрати вручну.')
        : ui('Ничего не найдено в источниках.', 'Нічого не знайдено в джерелах.'));
      return;
    }
    if (finished || enough) launch(r, best);
  }

  // ----------------------------------------------------------------------------------- launch
  function launch(r, entry) {
    var all = itemsOf(r);
    var limit = entry.item.resolveType === 'plugin_harvest' ? RESOLVE_PLUGIN_MS : RESOLVE_LIMIT_MS;
    var attempt = { entry: entry, dead: false, limit: limit };
    r.attempt = attempt;
    r.tried[entry.item.id] = 1;
    r.tries++;
    setPhase(r, 'resolve');
    BB.PlayerIntro.setPick(describe(entry));
    BB.PlayerIntro.setState(ui('Открываю видео', 'Відкриваю відео'), 0.88);
    var item = BB.MagicPicker.withQualities(entry.item, r.serial ? BB.MagicPicker.itemsOf(all, r.target || entry.item) : all);
    BB.PlayerManager.play(item, all, r.session.query, function () {
      if (run === r && r.attempt === attempt && r.phase === 'resolve') setPhase(r, 'handoff');
    }, function (err) {
      if (run === r && r.attempt === attempt && !attempt.dead) next(r, err && err.message);
    }, {
      alive: function () { return run === r && r.attempt === attempt && !attempt.dead; },
      limitMs: limit
    });
  }

  function next(r, why) {
    if (run !== r) return;
    if (r.attempt) {
      r.attempt.dead = true;
      BB.MagicPicker.remember(r.attempt.entry.item, false);
      if (root.console) console.log('BLUE-BUTTON magic: not started:', describe(r.attempt.entry), '—', why || '');
    }
    var more = r.tries < MAX_TRIES && (candidates(r).length > 0 || !allOver(r));
    var opened = playerOpened();
    if (!more) {
      if (opened) { finish(r); BB.PlayerIntro.close(); return; } // the player shows its own error
      fail(r, ui('Видео не запустилось. Попробуйте выбрать вручную.', 'Відео не запустилося. Спробуйте обрати вручну.'));
      return;
    }
    if (opened) {
      r.switching = true;
      try { L().Player.callback(function () {}); L().Player.close(); } catch (e) {}
      r.switching = false;
    }
    setPhase(r, 'search');
    BB.PlayerIntro.setStarting(false);
    takeControl(r);
    decide(r);
  }

  function playerOpened() { try { return !!L().Player.opened(); } catch (e) { return false; } }
  function setPhase(r, phase) { r.phase = phase; r.phaseAt = Date.now(); r.busyAt = 0; }

  // ----------------------------------------------------------------------------------- watching
  function visible(sel) { var n = root.document.querySelector(sel); return !!(n && n.offsetWidth); }
  // Lampa asks something or shows an ad: the clock stops
  function lampaIsBusy() {
    return /selectbox--open/.test(root.document.body.className) || visible('.modal') || visible('.ad-video-block') || visible('.ad-preroll');
  }

  function tick(r) {
    if (run !== r) return;
    if (r.phase === 'search') { decide(r); return; }
    if (lampaIsBusy()) { r.phaseAt = Date.now(); return; }
    var t = Date.now() - r.phaseAt;
    if (r.phase === 'resolve' && t > r.attempt.limit + 1000) next(r, 'timeout');
    else if (r.phase === 'handoff' && t > HANDOFF_LIMIT_MS) { finish(r); BB.PlayerIntro.close(); backToCard(); }
    else if (r.phase === 'starting' && t > START_LIMIT_MS) {
      if (r.tries < MAX_TRIES && candidates(r).length) next(r, 'no picture');
      else { finish(r); BB.PlayerIntro.open(); }
    }
  }

  function success(r) {
    BB.MagicPicker.remember(r.attempt.entry.item, true);
    BB.MagicPicker.rememberVoice(r.card, r.attempt.entry.item);
    BB.PlayerIntro.setState(ui('Приятного просмотра', 'Приємного перегляду'), 1);
    BB.PlayerIntro.open();
    finish(r);
  }

  function hookPlayer() {
    var Lm = L();
    if (hooked || !Lm.Player || !Lm.Player.listener || !Lm.PlayerVideo || !Lm.PlayerVideo.listener) return;
    hooked = true;
    Lm.Player.listener.follow('start', function () {
      if (!run || (run.phase !== 'resolve' && run.phase !== 'handoff')) return;
      setPhase(run, 'starting');
      BB.PlayerIntro.setStarting(true);
      BB.PlayerIntro.setState(ui('Загружаю видео', 'Завантажую відео'), 0.95);
    });
    // another player (Android, VLC…): there is nothing to watch from here
    Lm.Player.listener.follow('external', function () {
      if (!run || (run.phase !== 'resolve' && run.phase !== 'handoff')) return;
      var r = run;
      finish(r);
      BB.PlayerIntro.close();
      backToCard();
    });
    Lm.Player.listener.follow('destroy', function () {
      if (run && !run.switching && run.phase === 'starting') { finish(run); BB.PlayerIntro.close(); }
      cleanLater();
      var a = activeCard(), c = a && cardOf(a.activity);
      if (c) prepareSoon(c, a.activity); // the next episode, or a fresh link
    });
    function picture() { if (run && run.phase === 'starting') success(run); }
    Lm.PlayerVideo.listener.follow('canplay', picture);
    Lm.PlayerVideo.listener.follow('timeupdate', function (e) { if (e && e.current > 0) picture(); });
    Lm.PlayerVideo.listener.follow('error', function (e) {
      if (!run || run.phase !== 'starting' || !e || !e.fatal) return;
      var r = run;
      setPhase(r, 'failed');
      setTimeout(function () { if (run === r && r.phase === 'failed') next(r, e.error); }, 0); // not inside the player's own event
    });
  }

  // Hidden windows of the installed plugins are needed while their video plays (next episodes)
  var cleanT = null;
  function cleanLater() {
    clearTimeout(cleanT);
    cleanT = setTimeout(function () {
      if (run || playerOpened() || !BB.PluginHarvest) return;
      var a = null;
      try { a = L().Activity.active(); } catch (e) {}
      if (a && a.component === BB.COMPONENT_ID) return; // that screen cleans up itself
      try { BB.PluginHarvest.destroyAll(); } catch (e2) {}
    }, 4000);
  }

  // ----------------------------------------------------------------------------------- start / stop
  function takeControl(r) {
    var C = L().Controller;
    if (!C) return;
    var el = BB.PlayerIntro.element();
    var acts = el && el.querySelector('.bbi__acts');
    C.add(CONTROLLER, {
      invisible: true,
      toggle: function () {
        if (!acts) return;
        C.collectionSet(root.$(acts));
        C.collectionFocus(acts.querySelector('.selector'), root.$(acts));
      },
      left: function () { if (root.Navigator && root.Navigator.canmove('left')) root.Navigator.move('left'); },
      right: function () { if (root.Navigator && root.Navigator.canmove('right')) root.Navigator.move('right'); },
      up: function () {},
      down: function () {},
      back: function () { if (run === r) cancel(); }
    });
    C.toggle(CONTROLLER);
  }

  function addButton(text, onEnter) {
    var el = BB.PlayerIntro.element();
    if (!el) return;
    var b = root.$('<div class="bbi__btn selector"></div>').text(text);
    b.on('hover:enter click', onEnter);
    root.$(el).find('.bbi__acts').append(b);
  }

  function backToCard() {
    var C = L().Controller;
    try { if (C && !playerOpened() && C.enabled().name === CONTROLLER) C.toggle('content'); } catch (e) {}
  }

  function finish(r) {
    if (run !== r) return;
    clearInterval(r.timer);
    if (r.attempt) r.attempt.dead = r.phase === 'resolve';
    // unfinished sources stop; what they have found stays in the player's playlist
    sessionsOf(r).forEach(function (s) { if (!over(s)) s.cancel(); });
    run = null;
    cleanLater();
  }

  function cancel() {
    if (!run) return;
    finish(run);
    BB.PlayerIntro.close();
    backToCard();
  }

  function fail(r, text) {
    finish(r);
    BB.PlayerIntro.close();
    backToCard();
    noty(text);
  }

  function openList(card) {
    L().Activity.push({ url: '', title: card.title || card.name || 'BLUE-BUTTON NEXT', component: BB.COMPONENT_ID, movie: card, page: 1 });
  }

  /* card: the film card; opts: { render (of the card screen), origin (the pressed button) } */
  function start(card, opts) {
    if (run || !card || !card.id && !card.title && !card.name) return false;
    var o = opts || {};
    hookPlayer();
    if (BB.PluginHarvest && BB.PluginHarvest.setCardContext && o.render) {
      try { BB.PluginHarvest.setCardContext(o.render, card); } catch (e) {}
    }
    var ready = prepared(card);
    var r = run = choice(card, ready.session, ready.dead);
    // every variant failed the check in advance: the check may be wrong, the player decides
    if (over(ready.session) && !candidates(r).length) { for (var id in ready.dead) delete r.tried[id]; r.target = null; }
    r.startedAt = r.phaseAt = Date.now();
    r.searchedAt = ready.at;
    r.tries = 0;
    r.phase = 'search';
    r.attempt = null;
    r.pluginsLeft = hasPlugins(ready.session.query);
    BB.PlayerIntro.show({ card: card, magic: true, origin: o.origin });
    addButton(ui('Выбрать самому', 'Обрати самому'), function () { if (run !== r) return; cancel(); openList(card); });
    addButton(ui('Отмена', 'Скасувати'), function () { if (run === r) cancel(); });
    takeControl(r);
    BB.PlayerIntro.setState(ui('Ищу фильм в источниках', 'Шукаю в джерелах'), 0.03);
    follow(r, r.session);
    // the first frame of the animation goes before the heavy start of the player
    setTimeout(function () {
      if (run !== r) return;
      r.timer = setInterval(function () { tick(r); }, 250);
      tick(r);
    }, 80);
    return true;
  }

  // Decide as soon as a source answers, not at the next tick
  function follow(r, session) {
    var t = null;
    function soon() {
      if (run !== r || t) return;
      t = setTimeout(function () { t = null; decide(r); }, 60);
    }
    session.bus.on('source:done', soon);
    session.bus.on('source:partial', soon);
    session.bus.on('search:complete', function () {
      if (run === r && BB.Diagnostics) BB.Diagnostics.recordSession(session);
      soon();
    });
  }

  // --------------------------------------------------------------------- ready before the press
  var ahead = []; // [{ key, card, session, at, asked, links }], newest last

  function choice(card, session, dead) {
    var r = {
      card: card, session: session, plugins: null, pluginsLeft: false, serial: !!session.query.isSerial,
      tried: {}, target: null, fromCard: !!(card.seasons instanceof Array && card.seasons.length)
    };
    r.progress = progressReader(card, session.query);
    r.pickOpts = {
      langs: BB.QualitySorter.parseLangPrefs(), stats: BB.MagicPicker.stats(), tried: r.tried,
      title: card.title || card.name || '', voice: r.serial ? BB.MagicPicker.rememberedVoice(card) : ''
    };
    for (var id in dead || {}) r.tried[id] = 1;
    return r;
  }

  function keyOf(card) { return [card.id || card.title || card.name, card.name || card.first_air_date ? 'tv' : 'movie'].join('|'); }

  // A stopped search is still good if it had found a real variant
  function usable(p) {
    if (Date.now() - p.at > PREPARED_TTL_MS) return false;
    if (!p.session.isCancelled()) return !p.session.isFinished() || p.session.getItems().length > 0;
    var r = choice(p.card, p.session, p.dead), best = candidates(r)[0];
    return !!best && (!r.serial || !!r.target) && /^(great|good)$/.test(BB.MagicPicker.grade(best, r.pickOpts));
  }

  function drop(p) {
    if (run && run.session === p.session) return;
    if (!over(p.session)) p.session.cancel();
    var i = ahead.indexOf(p);
    if (i !== -1) ahead.splice(i, 1);
  }

  // The search of this film: the running or finished one, or a new one
  function prepared(card) {
    var key = keyOf(card);
    ahead.slice().forEach(function (p) { if (p.key === key ? !usable(p) : !p.session.isFinished()) drop(p); });
    for (var i = 0; i < ahead.length; i++) if (ahead[i].key === key) return ahead[i];
    while (ahead.length >= PREPARED_MAX) drop(ahead[0]);
    var p = { key: key, card: card, session: BB.SearchEngine.createSession(card, { only: 'net' }), at: Date.now(), asked: {}, dead: {}, links: 0 };
    ahead.push(p);
    var t = null;
    function soon() { if (!t) t = setTimeout(function () { t = null; askLink(p); }, 100); }
    p.session.bus.on('source:done', soon);
    p.session.bus.on('search:complete', soon);
    p.session.start();
    return p;
  }

  // The link of the variant that would be taken now
  function askLink(p) {
    if (run || p.links >= LINKS_AHEAD || ahead.indexOf(p) === -1 || (p.session.isCancelled() && !usable(p))) return;
    var r = choice(p.card, p.session, p.dead);
    var best = candidates(r)[0];
    if (!best || (r.serial && !r.target)) return;
    var g = BB.MagicPicker.grade(best, r.pickOpts), it = best.item;
    if (!p.session.isFinished() && Date.now() - p.at < TAKE_AFTER_MS[g]) return;
    if (p.asked[it.id] || it.resolveType === 'plugin_harvest') return;
    p.asked[it.id] = 1;
    p.links++;
    function check(ok) {
      warm(ok.url);
      probe(ok.url, function (alive) {
        if (alive) return;
        p.dead[it.id] = 1;
        askLink(p); // the next best one
      });
    }
    if (it.playableVerified && it.url) { check(it); return; }
    // an error here means nothing: the press asks once more and goes on to the next variant
    try { BB.PlayerManager.resolveItem(it, new BB.Http.CancelToken(), check, function () {}); } catch (e) {}
  }

  // Does the video answer? Only the headers are read. false = surely not (404, 403, 5xx or silence);
  // a server that does not let a page look at the answer counts as alive.
  function probe(url, done) {
    if (!root.fetch || !root.AbortController || !/^https?:/i.test(String(url || ''))) { done(true); return; }
    var ended = false, ctl = new root.AbortController();
    function end(alive) { if (ended) return; ended = true; clearTimeout(t); try { ctl.abort(); } catch (e) {} done(alive); }
    var t = setTimeout(function () { end(false); }, PROBE_LIMIT_MS);
    var o = { method: 'GET', credentials: 'omit', signal: ctl.signal };
    if (!/\.m3u8|\.mpd/i.test(url)) o.headers = { Range: 'bytes=0-1' };
    try { root.fetch(url, o).then(function (a) { end(a.ok); }, function () { end(true); }); } catch (e) { end(true); }
  }

  // Connection to the video server is opened in advance (no data is loaded)
  var warmed = {};
  function warm(url) {
    var m = /^https?:\/\/[^\/?#]+/i.exec(String(url || '')), d = root.document;
    if (!m || warmed[m[0]] || !d || !d.head) return;
    warmed[m[0]] = 1;
    var l = d.createElement('link');
    l.rel = 'preconnect';
    l.href = m[0];
    d.head.appendChild(l);
    setTimeout(function () { warmed[m[0]] = 0; if (l.parentNode) l.parentNode.removeChild(l); }, 60000);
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

  function activeCard() {
    var a = null;
    try { a = L().Activity.active(); } catch (e) {}
    return a && a.component === 'full' ? a : null;
  }
  var cards = []; // film cards that have the button: [{ activity, card }]
  function cardOf(activity) {
    for (var i = cards.length - 1; i >= 0; i--) if (cards[i].activity === activity) return cards[i].card;
    return null;
  }
  var prepT = null;
  function prepareSoon(card, activity) {
    // a card left behind may finish loading late: it must not stop the search of the card on the screen
    var now = activeCard();
    if (now && activity && now.activity !== activity) return;
    clearTimeout(prepT);
    if (!card || !flag('magic_on') || !flag('magic_prefetch')) return;
    prepT = setTimeout(function () {
      var a = activeCard();
      if (run || !a || (activity && a.activity !== activity) || playerOpened()) return;
      try { askLink(prepared(card)); } catch (e) {}
    }, PREPARE_DELAY_MS);
  }
  // Another screen: an unfinished search in advance stops, its sources are free for that screen
  function onActivity(e) {
    if (!e || e.type !== 'start' || run) return;
    clearTimeout(prepT);
    ahead.slice().forEach(function (p) { if (!p.session.isFinished()) drop(p); });
    var c = e.component === 'full' && e.object && cardOf(e.object.activity);
    if (c) prepareSoon(c, e.object.activity);
  }

  // ----------------------------------------------------------------------------------- the button
  var ICON =
    '<svg viewBox="0 0 24 24" fill="none">' +
      '<path d="M4.2 20.9 14.7 10.4l-1.6-1.6L2.6 19.3a1.13 1.13 0 0 0 1.6 1.6Z" fill="currentColor"/>' +
      '<path d="M17.2 2.2l1.15 3.25L21.6 6.6l-3.25 1.15L17.2 11l-1.15-3.25L12.8 6.6l3.25-1.15L17.2 2.2Z" fill="#4c8dff"/>' +
      '<path d="M19.6 13.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9ZM8.6 2.6l.65 1.75L11 5l-1.75.65L8.6 7.4l-.65-1.75L6.2 5l1.75-.65L8.6 2.6Z" fill="#4c8dff"/>' +
    '</svg>';

  function addCardButton(e) {
    if (!flag('magic_on')) return;
    var render = e.object && e.object.activity && e.object.activity.render();
    if (!render || !render.find || render.find('.button--bb3-magic').length) return;
    var movie = (e.data && e.data.movie) || (e.object && e.object.card) || {};
    cards.push({ activity: e.object.activity, card: movie });
    if (cards.length > 12) cards.shift();
    prepareSoon(movie, e.object.activity);
    var btn = root.$('<div class="full-start__button selector button--bb3-magic">' + ICON + '<span></span></div>');
    btn.find('span').text(ui('Смотреть сразу', 'Дивитися одразу'));
    btn.on('hover:enter click', function () { start(movie, { render: render, origin: btn.find('svg')[0] }); });
    var blue = render.find('.button--bb3').first();
    if (blue.length) { blue.before(btn); return; }
    var box = render.find('.full-start-new__buttons').first();
    if (!box.length) box = render.find('.full-start__buttons').first();
    if (box.length) box.prepend(btn);
  }

  var attached = false;
  function attach() {
    var Lm = L();
    if (attached || !Lm.Listener || !root.$) return;
    attached = true;
    BB.PlayerIntro.injectCss();
    BB.PlayerIntro.hook();
    hookPlayer();
    // after the listener of the blue button, so that both are in place
    Lm.Listener.follow('activity', function (e) { try { onActivity(e); } catch (err) {} });
    Lm.Listener.follow('full', function (e) {
      if (!e || (e.type !== 'complite' && e.type !== 'complete')) return;
      try { addCardButton(e); } catch (err) {}
    });
    // the plugin came later than the card that is on the screen
    try {
      var a = activeCard(), movie = a && (a.card || a.movie);
      if (movie && movie.id && (movie.title || movie.name) && a.activity.render().find('.button--bb3').length) addCardButton({ object: a, data: { movie: movie } });
    } catch (err2) {}
  }

  BB.MagicPlay = {
    attach: attach,
    start: start,
    cancel: cancel,
    state: function () { return run ? { phase: run.phase, tries: run.tries, target: run.target } : null; }
  };
})(typeof window !== 'undefined' ? window : global);


