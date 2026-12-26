// ==================== MODULE: src/ui/player_switch.js ====================

/*
 * 2.12.0 — "Voice" and "Source" on the panel of Lampa's built-in player
 * Strict ES5. The stream is changed inside the open player: Lampa's own event of its "flow" menu does
 * it (PlayerVideo.destroy(true) -> url -> continue from the saved time), so there is no new ad and the
 * position stays. The film goes on while the link of the chosen variant is being asked for.
 * A variant that does not start gives way to the one that was playing.
 * An installed plugin can only start its video itself: then the player is opened again (MagicPlay).
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var ASK_LIMIT_MS = 9000;    // the link of the chosen variant
  var START_LIMIT_MS = 9000;  // its picture
  var EXPECT_MS = 200000;     // from play() to the start of the player (an ad, a question of Lampa)

  var ctx = null;       // what is playing: { item, all (function), query, bad: {id: 1} }
  var expected = null;  // what play() was asked for
  var change = null;    // { item, prev, at, pos, back } — the new stream has no picture yet
  var asking = 0;       // number of the last choice: an older answer is ignored
  var box = null;
  var hooked = false;

  function L() { return root.Lampa || {}; }
  function ui(ru, uk) { return BB.I18n && BB.I18n.getLang && BB.I18n.getLang() === 'uk' ? uk : ru; }
  function noty(t, ms) { if (L().Noty) L().Noty.show(t, { time: ms || 3000 }); }
  function opened() { try { return !!L().Player.opened(); } catch (e) { return false; } }

  // ------------------------------------------------------------------------------- what there is
  function sameEpisode(it, cur) {
    if (cur.mediaType !== 'tv' || cur.season === null || cur.episode === null) return true;
    return it.season !== null && it.episode !== null && Number(it.season) === Number(cur.season) && Number(it.episode) === Number(cur.episode);
  }
  function variants(c) {
    var all = c.all() || [], list = [], seen = {}, i;
    for (i = 0; i < all.length; i++) if (all[i] && !seen[all[i].id] && sameEpisode(all[i], c.item)) { seen[all[i].id] = 1; list.push(all[i]); }
    if (!seen[c.item.id]) list.push(c.item);
    return BB.MagicPicker.rank(list, { langs: BB.QualitySorter.parseLangPrefs(), stats: BB.MagicPicker.stats(), title: c.query && c.query.title || '' });
  }
  function sourceName(it) { return String(it.sourceName || it.sourceId || '').replace(/\s*\((?:плагин|установлен)\)\s*$/i, ''); }
  function voiceId(v) { return v.key || v.lang + ':?'; }
  function voiceName(v) {
    return v.name || ui('Озвучка не указана', 'Озвучення не вказано') + (v.lang === 'uk' ? ' (UA)' : v.lang === 'ru' ? ' (RU)' : '');
  }
  function quality(it) { return Number(it.qualityRank) ? String(it.quality) : ''; }
  function join(parts) { return parts.filter(function (p) { return !!p; }).join('  ·  '); }

  // rows of one menu: groups of variants, best first; the one inside the group that would be started
  function group(entries, idOf, prefer) {
    var map = {}, out = [];
    entries.forEach(function (e) {
      var id = idOf(e);
      if (!map[id]) { map[id] = { id: id, entries: [], pick: null }; out.push(map[id]); }
      map[id].entries.push(e);
    });
    out.forEach(function (g) { g.pick = g.entries.filter(prefer)[0] || g.entries[0]; });
    return out;
  }
  function currentVoice(c) { return BB.MagicPicker.voiceInfo(c.item); }

  function voiceRows(c) {
    var src = sourceName(c.item), cur = voiceId(currentVoice(c));
    return group(variants(c), function (e) { return voiceId(e.voice); }, function (e) { return !c.bad[e.item.id] && sourceName(e.item) === src; }).map(function (g) {
      var names = {}, best = 0, label = '';
      g.entries.forEach(function (e) { names[sourceName(e.item)] = 1; if (Number(e.item.qualityRank) > best) { best = Number(e.item.qualityRank); label = quality(e.item); } });
      var n = Object.keys(names);
      if (c.bad[g.pick.item.id]) g.pick = g.entries.filter(function (e) { return !c.bad[e.item.id]; })[0] || g.pick;
      var on = g.id === cur;
      return {
        title: voiceName(on ? currentVoice(c) : g.pick.voice),
        subtitle: join([n.length > 1 ? ui('источников: ', 'джерел: ') + n.length : n[0], label, c.bad[g.pick.item.id] ? ui('не открылось', 'не відкрилося') : '']),
        selected: on, item: on ? c.item : g.pick.item
      };
    });
  }
  function sourceRows(c) {
    var voice = voiceId(currentVoice(c)), cur = sourceName(c.item);
    var rows = group(variants(c), function (e) { return sourceName(e.item); }, function (e) { return !c.bad[e.item.id] && voiceId(e.voice) === voice; }).map(function (g) {
      var on = g.id === cur, it = on ? c.item : g.pick.item, v = on ? currentVoice(c) : g.pick.voice;
      return {
        title: g.id, subtitle: join([voiceName(v), quality(it), c.bad[it.id] ? ui('не открылось', 'не відкрилося') : '']),
        selected: on, item: it, same: voiceId(v) === voice ? 0 : 1
      };
    });
    // sources with the same voice first; the order inside stays
    return rows.filter(function (r) { return !r.same; }).concat(rows.filter(function (r) { return r.same; }));
  }

  // ------------------------------------------------------------------------------- menus
  function menu(title, rows, more) {
    var C = L().Controller, back = C.enabled().name;
    var items = rows.slice();
    if (more) items.push(more);
    L().Select.show({
      title: title,
      items: items,
      onSelect: function (a) {
        C.toggle(back);
        if (a.run) a.run();
        else if (a.item) choose(a.item);
      },
      onBack: function () { C.toggle(back); }
    });
  }
  function openVoices() { if (ctx) menu(ui('Озвучка', 'Озвучка'), voiceRows(ctx)); }
  function openSources() {
    if (!ctx) return;
    var card = ctx.query && ctx.query.rawCard;
    menu(ui('Источник', 'Джерело'), sourceRows(ctx), card && {
      title: ui('Все варианты списком', 'Усі варіанти списком'), subtitle: ui('Плеер закроется, откроется экран BLUE-BUTTON', 'Плеєр закриється, відкриється екран BLUE-BUTTON'),
      run: function () { closePlayer(); BB.MagicPlay.openList(card); }
    });
  }
  function closePlayer() { try { L().Player.callback(function () {}); L().Player.close(); } catch (e) {} }

  // ------------------------------------------------------------------------------- the change
  function choose(item) {
    if (!ctx || item.id === ctx.item.id) return;
    var c = ctx, my = ++asking;
    if (item.resolveType === 'plugin_harvest' && !item.url) {
      var all = c.all(), card = c.query && c.query.rawCard;
      if (!card) return;
      closePlayer();
      BB.MagicPlay.start(card, { first: item, items: all, inner: true });
      return;
    }
    noty(ui('Переключаю: ', 'Перемикаю: ') + join([voiceName(BB.MagicPicker.voiceInfo(item)), sourceName(item)]), 1500); // short: it covers the buttons of the panel
    var token = new BB.Http.CancelToken(), t = null, answered = false;
    function answer(ready) {
      if (answered) return;
      answered = true;
      clearTimeout(t);
      if (my !== asking || ctx !== c || !opened()) return;
      if (ready) apply(c, ready, false);
      else { c.bad[item.id] = 1; BB.MagicPicker.remember(item, false); noty(ui('Этот вариант не открылся, играет прежний', 'Цей варіант не відкрився, грає попередній')); }
    }
    t = setTimeout(function () { answer(null); try { token.cancel(); } catch (e) {} }, ASK_LIMIT_MS);
    try { BB.PlayerManager.resolveItem(item, token, answer, function () { answer(null); }); } catch (e) { answer(null); }
  }

  // a video started by an installed plugin has no link of its own: the one that plays is taken
  function playable(item, url) {
    if (item.url || !url) return item;
    var copy = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) copy[k] = item[k];
    copy.url = url;
    copy.playableVerified = true;
    return copy;
  }

  function apply(c, item, back) {
    var P = L().Player, Pan = L().PlayerPanel, work = P.playdata();
    if (!work) return;
    var pos = change ? change.pos : 0;
    if (!change) { try { pos = Number(L().PlayerVideo.video().currentTime) || 0; } catch (e) {} }
    var all = c.all() || [];
    var full = BB.MagicPicker.withQualities(item, all.filter(function (x) { return x && sameEpisode(x, item); }));
    var data = BB.PlayerManager.buildPlayPayload(full, c.query);
    var q = data.quality && Object.keys(data.quality).length > 1 ? data.quality : null;
    var url = (q && P.getUrlQuality && P.getUrlQuality(q, false)) || data.url;
    change = { item: item, prev: back ? null : playable(c.item, work.url), at: Date.now(), pos: pos };
    c.item = item;
    work.title = data.title;
    work.bb_id = data.bb_id;
    if (q) work.quality = q; else delete work.quality;
    if (data.headers) work.headers = data.headers; else delete work.headers;
    if (data.subtitles) work.subtitles = data.subtitles; else delete work.subtitles;
    delete work.quality_switched;
    // Lampa itself stops the old stream, starts the new one and continues from the saved time
    if (Pan.setFlows) Pan.listener.send('flow', { url: url });
    else { Pan.listener.send('quality', { name: '', url: url }); if (Pan.setSubs) Pan.setSubs([]); }
    try {
      var html = Pan.render();
      html.find('.player-panel__quality').text(q ? '' : 'auto');
      Pan.quality(q || {}, url);
      html.find('.player-panel__tracks').addClass('hide'); // comes back when the new stream reports its tracks
      if (data.subtitles && P.subtitles) P.subtitles(data.subtitles);
      if (L().PlayerInfo) L().PlayerInfo.set('name', data.title);
    } catch (e2) {}
    if (item.mediaType === 'tv') {
      var list = BB.PlayerManager.buildEpisodePlaylist(full, all, c.query);
      if (list.length > 1 && P.playlist) P.playlist(list);
    }
    watch();
  }

  var watchT = null;
  function watch() {
    clearInterval(watchT);
    watchT = setInterval(function () {
      if (!change || !opened()) { clearInterval(watchT); return; }
      if (Date.now() - change.at > START_LIMIT_MS) failed();
    }, 500);
  }

  function picture() {
    var ch = change;
    if (!ch || Date.now() - ch.at < 150) return;
    change = null;
    // Lampa continues by itself, except in the first seconds, at the end, or when it was asked not to
    setTimeout(function () {
      if (change || !ctx || ctx.item !== ch.item || !opened()) return;
      try {
        var v = L().PlayerVideo.video(), d = Number(v.duration);
        if (ch.pos > 3 && d > ch.pos + 5 && Math.abs(v.currentTime - ch.pos) > 4) L().PlayerVideo.to(ch.pos);
      } catch (e) {}
    }, 700);
    BB.MagicPicker.remember(ch.item, true);
    if (ctx && ctx.query && ctx.query.rawCard) BB.MagicPicker.rememberVoice(ctx.query.rawCard, ch.item);
  }

  function failed() {
    var ch = change, c = ctx;
    if (!ch || !c) return;
    if (!ch.prev || !ch.prev.url) { change = null; return; } // nowhere to return to: the player shows its own error
    c.bad[ch.item.id] = 1;
    BB.MagicPicker.remember(ch.item, false);
    noty(ui('Этот вариант не открылся, возвращаю прежний', 'Цей варіант не відкрився, повертаю попередній'));
    apply(c, ch.prev, true);
  }

  // ------------------------------------------------------------------------------- buttons
  var VOICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
  var SOURCE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/></svg>';

  function button(cls, icon, text, run) {
    // hover:enter also comes from a click; the text is the name in the "more" menu of phones
    var b = root.$('<div class="button selector bb-switch ' + cls + '">' + icon + '<span></span><div class="tooltip"></div></div>');
    b.on('hover:enter', run).find('span,.tooltip').text(text);
    return b;
  }
  function css() {
    var d = root.document;
    if (d.getElementById('bb212-switch-css')) return;
    var st = d.createElement('style');
    st.id = 'bb212-switch-css';
    st.appendChild(d.createTextNode('.player-panel .button.bb-switch{width:auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;white-space:nowrap}' +
      '.player-panel .bb-switch svg{-webkit-flex-shrink:0;flex-shrink:0}.player-panel .bb-switch span{margin-left:.45em}.player-panel .bb-switch .tooltip{display:none}'));
    (d.head || d.documentElement).appendChild(st);
  }
  function draw() {
    if (box) { box.remove(); box = null; }
    if (!ctx || !L().PlayerPanel || !L().PlayerPanel.render) return;
    var html = L().PlayerPanel.render(), place = html.find('.player-panel__right.player-panel__tv-visible').first();
    if (!place.length) place = html.find('.player-panel__right').first();
    if (!place.length) return;
    css();
    box = root.$('<div class="player-panel__box-buttons"></div>')
      .append(button('bb-switch--voice', VOICE, ui('Озвучка', 'Озвучка'), openVoices))
      .append(button('bb-switch--source', SOURCE, ui('Источник', 'Джерело'), openSources));
    place.prepend(box);
  }

  function onStart(data) {
    var ex = expected && Date.now() - expected.at < EXPECT_MS ? expected : null;
    var id = data && data.bb_id, found = null;
    change = null;
    asking++;
    if (ex && (id ? id === ex.item.id : ex.plugin)) {
      ctx = { item: ex.item, all: ex.all, query: ex.query, bad: {} };
      expected = null;
    } else if (id && ctx) { // the next episode of the playlist
      found = (ctx.all() || []).filter(function (x) { return x && x.id === id; })[0];
      if (found) ctx = { item: found, all: ctx.all, query: ctx.query, bad: ctx.bad }; else ctx = null;
    } else ctx = null;
    draw();
  }

  function hook() {
    var Lm = L();
    if (hooked || !root.$ || !Lm.Player || !Lm.Player.listener || !Lm.PlayerVideo || !Lm.PlayerVideo.listener || !Lm.PlayerPanel || !Lm.PlayerPanel.listener || !Lm.Select) return;
    hooked = true;
    Lm.Player.listener.follow('start', function (data) { try { onStart(data); } catch (e) { ctx = null; } });
    Lm.Player.listener.follow('destroy', function () { change = null; asking++; }); // ctx stays: the next episode starts right after
    Lm.PlayerVideo.listener.follow('timeupdate', function (e) { if (change && e && e.current > 0) picture(); });
    Lm.PlayerVideo.listener.follow('error', function (e) {
      if (!change || !e || !e.fatal) return;
      setTimeout(failed, 0); // not inside the player's own event
    });
  }

  BB.PlayerSwitch = {
    hook: hook,
    // called by PlayerManager.play; all: an array or a function that gives the list at any moment
    expect: function (item, all, query, plugin) {
      expected = { item: item, all: typeof all === 'function' ? all : function () { return all || []; }, query: query, plugin: !!plugin, at: Date.now() };
    },
    current: function () { return ctx && ctx.item; },
    _voiceRows: function (c) { return voiceRows(c); },
    _sourceRows: function (c) { return sourceRows(c); }
  };
})(typeof window !== 'undefined' ? window : global);
