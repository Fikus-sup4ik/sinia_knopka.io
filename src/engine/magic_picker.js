// ==================== MODULE: src/engine/magic_picker.js ====================

/*
 * Magic button: which variant to start without asking
 * Strict ES5, no DOM. Order of importance (owner, 2026-12-27: Ukrainian interface -> Ukrainian voice in
 * the best quality, FilmUA / UAFilms / Obriy first, then the others; Russian interface -> Russian voice,
 * also the best quality, at least 1080p):
 *   1. language of the voice = language of the interface;
 *   2. quality: 4K > 1080p > unknown > 720p > less;
 *   3. for a Ukrainian voice: the installed plugins FilmUA, UAFilms and Obriy (less than one step of quality);
 *   4. kind of the voice: full dubbing > studio voice-over > two voices > one voice;
 *   5. popularity of the voice and of the source, what really started on this device.
 * Subtitles, the original voice and camera copies are taken only when there is nothing else.
 * The studio and source tables are an editorial choice, not measured statistics.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  // Cyrillic letters are not \w, so \b does not work next to them: plain substrings only.
  // [id, weight 0..60, language or '', pattern]
  var STUDIOS = [
    ['tsikava', 60, 'uk', /цікава\s*ідея|цикава|tsikava/i],
    ['nezupyniay', 56, 'uk', /незупиняй|nezupyn/i],
    ['dniprofilm', 54, 'uk', /dnipro\s*film|дніпрофільм/i],
    ['oneplusone', 52, 'uk', /1\s*\+\s*1/],
    ['taktreba', 50, 'uk', /так\s*треба/i],
    ['ledoyen', 50, 'uk', /le\s*doyen/i],
    ['postmodern', 50, 'uk', /postmodern|постмодерн/i],
    ['uateam', 46, 'uk', /ua\s*team/i],
    ['novyi', 44, 'uk', /новий\s*канал|ictv|(?:^|[^а-яіїєґ])стб(?:$|[^а-яіїєґ])/i],
    ['strugachka', 44, 'uk', /струга[чц]ка|cineua|cine\s*ua/i],
    ['fanvoxua', 40, 'uk', /fanvox|bambooua|gwean|adrianzp|в\s*одне\s*рило|uaflix|омікрон/i],
    ['rezka', 58, '', /hd\s*rezka|rezka\s*studio/i],
    ['lostfilm', 60, 'ru', /lost\s*film|лостфильм/i],
    ['redhead', 58, 'ru', /red\s*head|(?:^|\W)rhs(?:\W|$)/i],
    ['tvshows', 54, 'ru', /tv\s*shows/i],
    ['newstudio', 52, 'ru', /new\s*studio/i],
    ['jaskier', 52, 'ru', /jaskier/i],
    ['kubik', 52, 'ru', /кубик\s*в\s*кубе|kubik/i],
    ['dragonmoney', 48, 'ru', /dragon\s*money/i],
    ['alexfilm', 46, 'ru', /alex\s*film/i],
    ['kurazh', 46, 'ru', /кураж|kurazh/i],
    ['pifagor', 46, 'ru', /пифагор|невафильм|мосфильм/i],
    ['coldfilm', 40, 'ru', /cold\s*film/i],
    ['anilibria', 56, 'ru', /ani\s*libria|анилибри/i],
    ['anidub', 48, 'ru', /ani\s*dub|анидаб|shiza|studio\s*band/i]
  ];

  // The balancer inside a plugin counts ("FilmUA [Eneyida]" -> eneyida). [id, weight 0..80, pattern]
  var SOURCES = [
    ['ashdi', 80, /ashdi/i],
    ['rezka', 80, /rezka/i],
    ['uakino', 76, /ua\s*kino|uafresh/i],
    ['filmix', 76, /filmix|\bfx\b/i],
    ['alloha', 74, /alloha/i],
    ['kinopub', 74, /kino\s*pub/i],
    ['anilibria', 72, /ani\s*libria/i],
    ['kodik', 68, /kodik/i],
    ['collaps', 66, /collaps/i],
    ['eneyida', 66, /eneyida|енеїда/i],
    ['lumex', 64, /lumex|video\s*cdn(?!hub)/i],
    ['zetvideo', 62, /zet\s*video/i],
    ['hdvb', 60, /hdvb/i],
    ['uaserials', 60, /uaserials?|uaflix|uafilm|kinotron|tortuga/i],
    ['vibix', 58, /vibix/i],
    ['cdnvideohub', 56, /cdn\s*video\s*hub/i],
    ['videodb', 56, /videodb|veoveo|mirage/i],
    ['lumio', 54, /lumio|phantom/i],
    ['z01', 50, /z01/i],
    ['wtch', 50, /wtch|smotret/i],
    ['vk', 15, /vk\s*видео|vk\s*video|(?:^|\[)vk(?:\]|$)/i]
  ];

  var CAM_RE = /cam\s*rip|(?:^|[^a-z])(?:cam|ts|tc|telesync|telecine|hdts|hdtc)(?:$|[^a-z])|экранк|екранк/i;
  var TRAILER_RE = /трейлер|trailer|тизер|teaser/i;
  var SUBS_RE = /субтит|subtitle|(?:^|[^a-z])subs?(?:$|[^a-z])/i;
  var ORIGINAL_RE = /оригинал|оригінал|original|без\s*перевода|без\s*перекладу/i;
  var DUB_RE = /дубляж|дублир|дубльован|дублйован|(?:^|[^a-zа-яіїєґ])(?:dub|dubbed|дб)(?:$|[^a-zа-яіїєґ])/i;
  var MVO_RE = /многоголос|багатоголос|професс|профес|(?:^|[^a-z])mvo(?:$|[^a-z])/i;
  var DVO_RE = /двухголос|двоголос|(?:^|[^a-z])dvo(?:$|[^a-z])/i;
  var AVO_RE = /одноголос|авторск|авторськ|любител|аматорськ|(?:^|[^a-z])(?:avo|vo)(?:$|[^a-z])/i;
  var UK_RE = /[іїєґ]|украин|(?:^|[^a-z])(?:ukr|ua)(?:$|[^a-z])|(?:^|[^а-я])укр(?:$|[^а-я])/i;
  // voices of these sources are Ukrainian unless their own name says otherwise
  var UK_SOURCE_RE = /обрій|obrij|ashdi|ua\s*kino|uafresh|uaserials?|uaflix|uafilm|kinotron|eneyida|zet\s*video|tortuga|sniplyo/i;
  // FilmUA asks Ukrainian sites; only these balancers of it are Russian or mixed
  var FILMUA_RE = /^\s*film\s*[-_]?ua(?![a-z])(?!.*\[(?:filmix|kinoteatr|hdvb|rezka|kodik|collaps|alloha|vk|veoveo|kinopub))/i;
  var OTHER_LANG_RE = /[қңғұүәөһ]|казах|узбек|груз|(?:^|[^a-z])(?:kaz|uzb|geo)(?:$|[^a-z])/i;
  var OTHER_SOURCE_RE = /geosaitebi/i;
  var EN_RE = /(?:^|[^a-z])(?:eng|english)(?:$|[^a-z])|англ/i;
  var RU_RE = /рус|русск|(?:^|[^a-z])(?:rus|ru)(?:$|[^a-z])|ы|э|ъ/i;

  var KIND_SCORE = { dub: 150, studio: 130, mvo: 110, unknown: 80, dvo: 70, avo: -20, original: -1900, subs: -2000 };

  // more than any difference between two normal voices, less than normal voice vs. subtitles / camera copy
  var LANG_STEP = 900;
  var CAM_FINE = 2300;
  var SAME_VOICE = 2600; // a series goes on with its voice: more than two languages

  // installed plugins that come first for a Ukrainian voice: FilmUA, UAFilms, Obriy TV
  var UA_FIRST = 90;
  var UA_UNNAMED = 60; // UAFilms does not name the quality; it was 1080p in every film checked
  var UA_ID_RE = /^harv_(?:lampackinohub|uafilms|obrij|obriy)/i;
  var UA_NAME_RE = /^\s*(?:film\s*[-_]?ua(?![a-z])|ua\s*[-_]?films|обрій|обрий|obri[jy])/i;
  // source: an adapter { id, name } or a variant { sourceId, sourceName }
  function isUaFirst(source) {
    if (!source) return false;
    var id = text(source.sourceId || source.id);
    return /^harv_/.test(id) && (UA_ID_RE.test(id) || UA_NAME_RE.test(text(source.sourceName || source.name)));
  }

  // The language of the app itself decides (2.12.4: not the language of the BLUE-BUTTON screen, which may
  // have been set to another one long ago); English first stays only when it was chosen in the settings
  function langs() {
    var set = text(BB.Storage && BB.Storage.get('lang_pref', '')).toLowerCase();
    if (/^\s*en/.test(set)) return ['en', 'uk', 'ru'];
    var app = '';
    try { app = text(root.Lampa.Storage.get('language', '')).toLowerCase(); } catch (e) {}
    if (app === 'ua') app = 'uk';
    if (app !== 'uk' && app !== 'ru') app = BB.I18n ? BB.I18n.getLang() : 'ru';
    return app === 'uk' ? ['uk', 'ru', 'en'] : ['ru', 'uk', 'en'];
  }

  function text(v) { return String(v === undefined || v === null ? '' : v); }
  function isDefaultVoice(v) { return !v || /^(?:default|unknown|озвучка|озвучення|перевод|переклад|плеер|player|не\s+(?:требуется|потрібно|потрібен|указан[ао]?|вказано)|(?:\d{3,4}p|[248]k|hd|full\s*hd|fhd|uhd)(?:\s*hdr)?)$/i.test(v); }

  function voiceInfo(item) {
    var raw = text(item && item.voice).replace(/\s+/g, ' ').trim();
    var src = text(item && item.sourceName);
    var studio = null;
    for (var i = 0; i < STUDIOS.length; i++) if (STUDIOS[i][3].test(raw)) { studio = STUDIOS[i]; break; }

    var kind = 'unknown';
    if (SUBS_RE.test(raw)) kind = 'subs';
    else if (DUB_RE.test(raw)) kind = 'dub';
    else if (AVO_RE.test(raw)) kind = 'avo';
    else if (DVO_RE.test(raw)) kind = 'dvo';
    else if (studio) kind = 'studio';
    else if (MVO_RE.test(raw)) kind = 'mvo';
    else if (ORIGINAL_RE.test(raw)) kind = 'original';

    var lang;
    if (OTHER_LANG_RE.test(raw)) lang = 'other';
    else if (UK_RE.test(raw)) lang = 'uk';
    else if (studio && studio[2]) lang = studio[2];
    else if (kind === 'original') lang = 'en';
    else if (RU_RE.test(raw)) lang = 'ru';
    else if (EN_RE.test(raw)) lang = 'en';
    else if (UK_SOURCE_RE.test(src) || FILMUA_RE.test(src)) lang = 'uk';
    else if (OTHER_SOURCE_RE.test(src)) lang = 'other';
    else lang = text(item && item.language).toLowerCase() || 'ru';

    // one key for the same voice under different spellings: this is what is counted across sources
    var key;
    if (studio) key = lang + ':' + studio[0];
    else if (isDefaultVoice(raw)) key = '';
    else if (kind !== 'unknown') key = lang + ':' + kind;
    else key = lang + ':' + raw.toLowerCase().replace(/[\[(].*?[\])]/g, ' ').replace(/\b(?:4k|uhd|hdr|sdr|\d{3,4}p)\b/g, ' ').replace(/[^0-9a-zа-яёіїєґ]+/g, ' ').trim();
    if (key === lang + ':') key = '';
    return { key: key, kind: kind, lang: lang, studio: studio ? studio[0] : '', fame: studio ? studio[1] : 0, name: isDefaultVoice(raw) ? '' : raw };
  }

  function sourceInfo(item) {
    var name = text(item && item.sourceName) + ' ' + text(item && item.sourceId).replace(/_/g, ' ');
    // the balancer in brackets is more exact than the plugin that asked it
    var inner = /\[([^\]]+)\]/.exec(text(item && item.sourceName));
    var probes = inner ? [inner[1], name] : [name];
    for (var p = 0; p < probes.length; p++) {
      for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i][2].test(probes[p])) return { key: SOURCES[i][0], fame: SOURCES[i][1] };
    }
    return { key: text(item && (item.sourceName || item.sourceId)).toLowerCase(), fame: 40 };
  }

  // -------------------------------------------------------------- what really started here before
  var DAY = 86400000;
  function readMap(key) { var m = BB.Storage && BB.Storage.get(key, null); return m && typeof m === 'object' && !(m instanceof Array) ? m : {}; }
  function remember(item, ok) {
    if (!BB.Storage || !item) return;
    var stats = readMap('magic_stats');
    var k = sourceInfo(item).key;
    var s = stats[k] || { ok: 0, bad: 0, at: 0 };
    if (ok) { s.ok = Math.min(20, Number(s.ok || 0) + 1); s.bad = 0; }
    else { s.bad = Math.min(5, Number(s.bad || 0) + 1); s.at = Date.now(); }
    stats[k] = s;
    BB.Storage.set('magic_stats', stats);
  }
  function historyScore(s, nowMs) {
    if (!s) return 0;
    var sc = Math.min(6, Number(s.ok || 0)) * 6;
    // a source that failed today is asked later; after a day it gets a fair chance again
    if (s.bad && nowMs - Number(s.at || 0) < DAY) sc -= 45 * Math.min(3, s.bad);
    return sc;
  }

  // the voice the user already watches this title with
  function cardKey(card) { return text(card && card.id) || text(card && (card.title || card.name)); }
  // manual: chosen by the person on the player's panel, not by the button
  function rememberVoice(card, item, manual) {
    var k = cardKey(card), v = voiceInfo(item).key;
    if (!k || !v || !BB.Storage) return;
    var map = readMap('magic_voice');
    var was = map[k];
    map[k] = { voice: v, manual: !!manual || !!(was && was.manual && was.voice === v), at: Date.now() };
    var keys = Object.keys(map);
    if (keys.length > 120) {
      keys.sort(function (a, b) { return map[a].at - map[b].at; });
      for (var i = 0; i < keys.length - 120; i++) delete map[keys[i]];
    }
    BB.Storage.set('magic_voice', map);
  }
  // a voice in another language than the interface goes on only if the person chose it
  function rememberedVoice(card, order) {
    var r = readMap('magic_voice')[cardKey(card)];
    if (!r || !r.voice) return '';
    return r.manual || !order || text(r.voice).split(':')[0] === order[0] ? r.voice : '';
  }

  function qualityScore(rank) {
    rank = Number(rank || 0);
    if (!rank) return 40;
    if (rank >= 2160) return 330;
    if (rank >= 1440) return 230;
    if (rank >= 1080) return 180;
    if (rank >= 720) return 0;
    if (rank >= 480) return -130;
    return -240;
  }

  function isPlayable(it) { return !!(it && (it.url || it.resolveUrl || it.resolveType)); }

  /*
   * opts: { langs: ['uk','ru','en'], title (of the film), stats, voice (remembered key), tried: {id:1}, now }
   * -> [{ item, score, voice, source, sources }] best first
   */
  function rank(items, opts) {
    var o = opts || {};
    var langs = o.langs || ['uk', 'ru', 'en'];
    var stats = o.stats || {};
    var nowMs = o.now || Date.now();
    var infos = [], offers = {};
    var i, it;
    for (i = 0; i < (items || []).length; i++) {
      it = items[i];
      if (!isPlayable(it)) continue;
      var label = [TRAILER_RE.test(text(o.title)) ? '' : it.title, it.voice].join(' '); // "Trailer Park Boys" is not a trailer
      if (TRAILER_RE.test(label)) continue;
      var v = voiceInfo(it), s = sourceInfo(it);
      if (v.key) { if (!offers[v.key]) offers[v.key] = {}; offers[v.key][s.key] = 1; }
      if (o.tried && o.tried[it.id]) continue;
      infos.push({ item: it, voice: v, source: s, cam: CAM_RE.test([it.voice, it.rawQuality, it.releaseTag].join(' ')) });
    }
    for (i = 0; i < infos.length; i++) {
      var f = infos[i];
      var li = langs.indexOf(f.voice.lang);
      f.sources = f.voice.key ? Object.keys(offers[f.voice.key]).length : 0;
      var sc = li === -1 ? 0 : (langs.length - li) * LANG_STEP;
      sc += KIND_SCORE[f.voice.kind];
      sc += f.voice.fame;
      sc += Math.min(4, Math.max(0, f.sources - 1)) * 18;
      sc += f.source.fame + historyScore(stats[f.source.key], nowMs);
      // VK: uploads of anybody, "4K" in their names proves nothing
      sc += f.source.key === 'vk' ? Math.min(20, qualityScore(f.item.qualityRank)) : qualityScore(f.item.qualityRank);
      if (f.item.qualities && Object.keys(f.item.qualities).length > 1) sc += 14; // quality menu in the player
      if (f.item.playableVerified) sc += 8;
      f.first = langs[0] === 'uk' && f.voice.lang === 'uk' && isUaFirst(f.item);
      if (f.first) sc += UA_FIRST + (Number(f.item.qualityRank || 0) ? 0 : UA_UNNAMED);
      if (f.cam) sc -= CAM_FINE;
      if (o.voice && f.voice.key === o.voice) sc += SAME_VOICE; // go on with the voice of the last episode
      f.score = sc;
    }
    infos.sort(function (a, b) {
      return (b.score - a.score) || (Number(b.item.qualityRank || 0) - Number(a.item.qualityRank || 0)) ||
        (Number(b.item.sourcePriority || 0) - Number(a.item.sourcePriority || 0));
    });
    return infos;
  }

  /* How good is the best variant found so far (the search may still go on)?
   *   great — nothing better is worth waiting for;  good — the right language, 1080p or unknown quality;
   *   fair  — the right language, but less than 1080p, one voice, or not the usual voice of the series;
   *   other — another language, subtitles, a camera copy */
  function grade(entry, opts) {
    var o = opts || {}, order = o.langs || ['uk', 'ru', 'en'];
    if (!entry || entry.cam || entry.voice.kind === 'subs' || entry.voice.kind === 'original' && order[0] !== 'en') return 'other';
    if (o.voice && entry.voice.key === o.voice) return 'great';
    if (entry.voice.lang !== order[0]) return 'other';
    if (o.voice) return 'fair'; // still waiting for the usual voice
    var q = Number(entry.item.qualityRank || 0), kind = entry.voice.kind;
    if (kind === 'avo' || entry.source.key === 'vk' || q && q < 1080) return 'fair';
    var strong = kind === 'dub' || kind === 'studio' || kind === 'mvo';
    if (q >= 1080 && (entry.first || strong && entry.source.fame >= 60)) return 'great';
    return 'good';
  }

  // The link of the best variant may still be unknown while an equal one is ready to play:
  // same language, same grade, not a lower quality, almost the same score -> the ready one, it starts sooner.
  var READY_GAP = 60;
  function fastest(list, opts) {
    var best = list[0];
    if (!best || best.item.playableVerified) return best || null;
    var g = grade(best, opts);
    for (var i = 1; i < list.length && best.score - list[i].score <= READY_GAP; i++) {
      var e = list[i];
      if (best.first && !e.first || Number(e.item.qualityRank || 0) < Number(best.item.qualityRank || 0)) continue;
      if (e.item.playableVerified && e.item.url && e.voice.lang === best.voice.lang && grade(e, opts) === g) return e;
    }
    return best;
  }

  // One entry of the player's quality menu per quality the same source has for the same voice.
  // Returns a copy: the common list of variants is not changed.
  function withQualities(item, items) {
    var copy = {}, k;
    for (k in item) if (Object.prototype.hasOwnProperty.call(item, k)) copy[k] = item[k];
    if (item.qualities && Object.keys(item.qualities).length > 1) return copy;
    if (!item.playableVerified || !item.url) return copy;
    var map = {}, n = 0;
    map[item.quality] = item.url;
    for (var i = 0; i < items.length; i++) {
      var o = items[i];
      if (!o || o === item || !o.playableVerified || !o.url || !Number(o.qualityRank) || o.format !== item.format) continue;
      if (o.sourceId !== item.sourceId || o.sourceName !== item.sourceName || o.voice !== item.voice) continue;
      if (o.season !== item.season || o.episode !== item.episode || map[o.quality]) continue;
      if (JSON.stringify(o.headers || {}) !== JSON.stringify(item.headers || {})) continue;
      map[o.quality] = o.url;
      n++;
    }
    if (n && Number(item.qualityRank)) copy.qualities = map;
    return copy;
  }

  // ---------------------------------------------------------------------------- which episode
  function episodeList(card, items) {
    var seen = {}, list = [], i, e;
    function add(s, n) {
      s = Number(s); n = Number(n);
      if (!(s > 0) || !(n > 0) || seen[s + ':' + n]) return;
      seen[s + ':' + n] = 1;
      list.push({ season: s, episode: n });
    }
    var seasons = card && card.seasons instanceof Array ? card.seasons : [];
    for (i = 0; i < seasons.length; i++) for (e = 1; e <= Math.min(400, Number(seasons[i] && seasons[i].episode_count) || 0); e++) add(seasons[i].season_number, e);
    for (i = 0; i < (items || []).length; i++) if (items[i]) add(items[i].season, items[i].episode);
    list.sort(function (a, b) { return (a.season - b.season) || (a.episode - b.episode); });
    return list.slice(0, 1500);
  }

  // progress(season, episode) -> { percent, updated }. The last watched one, or the next when it is finished
  function chooseEpisode(card, items, progress) {
    var list = episodeList(card, items);
    if (!list.length) return null;
    var last = -1, lastAt = -1, percent = 0;
    for (var i = 0; i < list.length; i++) {
      var p = progress(list[i].season, list[i].episode) || {};
      if (!(Number(p.percent) > 0)) continue;
      var at = Number(p.updated || 0);
      if (at >= lastAt) { last = i; lastAt = at; percent = Number(p.percent); }
    }
    if (last === -1) return { season: list[0].season, episode: list[0].episode, resumed: false };
    if (percent >= 90 && list[last + 1]) last++;
    return { season: list[last].season, episode: list[last].episode, resumed: true };
  }

  function itemsOf(items, ep) {
    var out = [];
    for (var i = 0; i < items.length; i++) if (items[i] && Number(items[i].season) === ep.season && Number(items[i].episode) === ep.episode) out.push(items[i]);
    return out;
  }

  // The wanted episode is not in any source: the nearest one after it, else the nearest before it
  function nearestEpisode(items, ep) {
    var list = episodeList(null, items), before = null;
    for (var i = 0; i < list.length; i++) {
      var d = (list[i].season - ep.season) || (list[i].episode - ep.episode);
      if (d >= 0) return list[i];
      before = list[i];
    }
    return before;
  }

  BB.MagicPicker = {
    rank: rank,
    grade: grade,
    langs: langs,
    isUaFirst: isUaFirst,
    fastest: fastest,
    voiceInfo: voiceInfo,
    sourceInfo: sourceInfo,
    withQualities: withQualities,
    chooseEpisode: chooseEpisode,
    itemsOf: itemsOf,
    nearestEpisode: nearestEpisode,
    remember: remember,
    rememberVoice: rememberVoice,
    rememberedVoice: rememberedVoice,
    stats: function () { return readMap('magic_stats'); }
  };
})(typeof window !== 'undefined' ? window : global);


