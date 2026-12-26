// Unit tests for BLUE-BUTTON NEXT 2.7.1 (Node, no browser). Fake Lampa objects reproduce the facts
// seen live in Lampa Desktop 1.8.0 on 2026-11-29 (see the header of src_harvest_2_7_1.js).
// usage: node tests/test_harvest.js [bundle.js]
var path = require('path');
var fs = require('fs');
var bundle = path.resolve(process.argv[2] || path.join(__dirname, '..', 'blue_button'));

// ---- minimal browser-ish globals ------------------------------------------------------------
var ls = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(ls, k) ? ls[k] : null; },
  setItem: function (k, v) { ls[k] = String(v); },
  removeItem: function (k) { delete ls[k]; },
  key: function (i) { return Object.keys(ls)[i]; },
  get length() { return Object.keys(ls).length; }
};
function lsGet(name, def) {
  var v = global.localStorage.getItem(name);
  if (v === null) return def;
  try { return JSON.parse(v); } catch (e) { return v; }
}
var calls = { blacklistToggled: 0, notyShown: [] };
function OnlineModComp() {}
function UakinoComp() {}
function LampacComp() { this.requestParams = 1; this.getChoice = 1; var x = 'active_balanser'; return x && this; }
var components = { online_mod: OnlineModComp, uakino_online: UakinoComp, lampackinohub: LampacComp, cinema_online: LampacComp };
global.Lampa = {
  Manifest: { plugins: [
    { type: 'video', name: 'Lumio Онлайн', component: 'nexusonline', onContextLauch: function () {} },
    { type: 'video', name: 'IPTV', component: 'iptv' },
    { type: 'video', name: 'КиноБаза', component: 'kinobaza' },
    { type: 'video', name: 'Онлайн Мод - 25.10.2026', component: 'online_mod', onContextLauch: function () {} },
    { type: 'video', name: 'Онлайн Мод - 25.10.2026', component: 'online_mod', onContextLauch: function () {} },
    { type: 'video', name: 'blacklist_add', component: 'content_hiding_context', onContextLauch: function () { calls.blacklistToggled++; } },
    { type: 'video', name: 'ZORIO', component: 'zorio' },
    { type: 'video', name: 'FilmUA', component: 'lampackinohub', onContextLauch: function () {} },
    { type: 'video', name: 'Cinema', component: 'cinema_online', onContextLauch: function () {} },
    { type: 'video', name: 'Ghost', component: 'not_registered', onContextLauch: function () {} },
    { type: 'video', name: 'Спорт', component: 'cub_sport', onContextLauch: function () {} }
  ] },
  Component: { get: function (n) { return components[n]; }, add: function () {} },
  Storage: {
    get: function (n, d) { return lsGet(n, d); },
    set: function (n, v) { global.localStorage.setItem(n, typeof v === 'object' ? JSON.stringify(v) : v); },
    cache: function (n, max, empty) { return lsGet(n, empty); },
    field: function (n) { return lsGet(n); }
  },
  Noty: { show: function (m) { calls.notyShown.push(m); } },
  Activity: { active: function () { return { component: 'full' }; }, push: function () {}, replace: function () {} },
  Controller: { enabled: function () { return { name: 'content' }; } }
};

require(bundle);
var BB = global.BB8;
var H = BB.PluginHarvest;

// ---- tiny runner --------------------------------------------------------------------------
var passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
}
function eq(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || '') + ' expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }

console.log('BLUE-BUTTON NEXT ' + BB.VERSION + ' — harvest tests');

test('version is 2.11.2, the magic button is not inside', function () { eq(BB.VERSION, '2.11.2'); eq([typeof BB.MagicPlay, typeof BB.MagicPicker, typeof BB.PlayerIntro], ['undefined', 'undefined', 'undefined']); });

test('plugin list: only real sources, Online Mod once, UAFresh button plugin added', function () {
  var list = H.listVideoPlugins();
  eq(list.map(function (p) { return p.entry.component; }), ['online_mod', 'lampackinohub', 'cinema_online', 'uakino_online']);
  eq(list[3].kind, 'button');
  eq(list[0].name, 'Онлайн Мод');
});

test('blacklist_add is never called (its onContextLauch toggles the card blacklist)', function () {
  H.listVideoPlugins();
  eq(calls.blacklistToggled, 0);
  var skipped = H.report().skipped.join('\n');
  ok(/blacklist_add: не источник: скрывает карточки/.test(skipped), skipped);
  ok(/Lumio Онлайн: выключен владельцем/.test(skipped), 'lumio reason');
  ok(/ZORIO: нет поиска по карточке/.test(skipped), 'zorio reason');
  ok(/Ghost: компонент not_registered не зарегистрирован/.test(skipped), 'ghost reason');
});

test('UAFresh params are exactly what its own card button pushes', function () {
  var p = H.listVideoPlugins()[3].buildParams({ id: 1 });
  eq(p, { url: '', title: 'UAFresh', component: 'uakino_online', movie: { id: 1 }, page: 1 });
});

test('Lampac family detected by constructor source', function () {
  ok(H._isLampacCtor(LampacComp), 'lampac');
  ok(!H._isLampacCtor(OnlineModComp), 'online mod is not lampac');
});

test('quality: the best of "360p ~ 1080p" is 1080p, 4K -> 2160p', function () {
  eq(H._maxQuality('360p ~ 1080p / id: 7436035054263'), '1080p');
  eq(H._maxQuality('Начало (2010) 4К'), '');          // Cyrillic К is not the Latin 4k tag
  eq(H._maxQuality('Фильм. 4K'), '2160p');
});

test('voice cleanup removes "Просмотрено …" timeline text and ids', function () {
  eq(H._cleanVoice('Многоголосый / Просмотрено - 0 с. из 0 с. / 0%'), 'Многоголосый');
  eq(H._cleanVoice('id: 7555473955348'), '');
  eq(H._cleanVoice('Дубляж / 4.5 ГБ'), 'Дубляж');
});

var q = { isSerial: false, title: 'Начало', originalTitle: 'Inception', year: '2010', titleVariants: ['Начало', 'Inception'] };
test('folder score: the right film folder wins, series folders are ignored for a film', function () {
  ok(H._folderScore({ title: 'Начало', qText: '2010 / Inception', info: '' }, q) >= 60, 'film folder');
  eq(H._folderScore({ title: 'Начало', qText: '2018 / Origin / Сезонов: 1 / Эпизодов: 10', info: '' }, q), 0);
  eq(H._folderScore({ title: 'Начало', qText: '1970', info: '' }, q), 0);
});

function win(extra) {
  var w = { id: 1, params: { component: 'lampackinohub' }, sort: [{ source: 'filmix', title: 'Filmix - 480p', selected: true }], filterItems: null };
  for (var k in extra) w[k] = extra[k];
  return w;
}
var plugin = { id: 'harv_lampackinohub', name: 'FilmUA' };

test('Lampac film row: title is the voice even with "4K" inside; label from the real balancer', function () {
  var it = H._parseRow({ el: {}, json: null, title: 'Дубляж [Rus, 4K, SDR]', qText: '480p', info: '15 Июля 2010●Дубляж [Rus, 4K, SDR]', prestige: true, epNum: 0 }, win({}), plugin, q);
  eq(it.voice, 'Дубляж [Rus, 4K, SDR]');
  eq(it.quality, '480p');
  eq(it.sourceName, 'FilmUA [Filmix]');
  eq(it.resolveType, 'plugin_harvest');
  ok(!it.url, 'no url: played by the plugin itself');
});

test('row with the film title only -> voice Default (not the title)', function () {
  var it = H._parseRow({ el: {}, json: null, title: 'Начало', qText: '', info: '15 Июля 2010●«Твой разум»●Начало', prestige: true, epNum: 0 }, win({}), plugin, q);
  eq(it.voice, 'Default');
});

test('Online Mod film row: voice from title, quality 1080p, timeline text dropped', function () {
  var it = H._parseRow({ el: {}, json: null, title: 'Многоголосый', qText: '360p ~ 1080p / id: 7436035054263', info: '', prestige: false, epNum: 0 },
    win({ params: { component: 'online_mod' }, sort: [{ source: 'cdnvideohub', title: 'CDNVideoHub', selected: true }] }), { id: 'harv_online_mod', name: 'Онлайн Мод' }, q);
  eq([it.voice, it.quality, it.sourceName], ['Многоголосый', '1080p', 'Онлайн Мод [CDNVideoHub]']);
});

test('series: season and voice from the plugin filter, episode from the Lampac episode number', function () {
  var qs = { isSerial: true, title: 'Ведьмак', originalTitle: 'The Witcher' };
  var w = win({ filterItems: [
    { stype: 'voice', items: [{ title: 'Дубляж [Dragon Money Studio]', selected: true }, { title: 'LostFilm' }] },
    { stype: 'season', items: [{ title: '4 сезон', selected: true }, { title: '1 сезон' }] }
  ] });
  var it = H._parseRow({ el: {}, json: null, title: 'Что тебя не убивает, то делает сильнее', qText: '480p', info: '5.2●30 Октября 2025●Дубляж [Dragon Money Studio]', prestige: true, epNum: 1 }, w, plugin, qs);
  eq([it.season, it.episode, it.voice], [4, 1, 'Дубляж [Dragon Money Studio]']);
});

test('series: Online Mod "Сезон 2 / Серия 3" title', function () {
  var it = H._parseRow({ el: {}, json: null, title: 'Сезон 2 / Серия 3', qText: '1080p', info: '', prestige: false, epNum: 0 },
    win({ params: { component: 'online_mod' } }), { id: 'harv_online_mod', name: 'Онлайн Мод' }, { isSerial: true, title: 'Ведьмак' });
  eq([it.season, it.episode], [2, 3]);
});

test('dedup: same URL from a built-in source and Online Mod -> one variant', function () {
  var a = { sourceId: 'lumio', season: null, episode: null, voice: 'Дубляж', url: 'https://cdn.example/x/index.m3u8', qualityRank: 3, qualities: {}, subtitles: [] };
  var b = { sourceId: 'harv_online_mod', season: null, episode: null, voice: 'Дубляж', url: 'https://cdn.example/x/index.m3u8', qualityRank: 3, qualities: {}, subtitles: [] };
  eq(BB.Deduplication.deduplicate([a, b]).length, 1);
});

test('dedup: plugin rows without URL are never merged', function () {
  var a = { sourceId: 'harv_cinema_online', season: null, episode: null, voice: 'Default', resolveUrl: 'https://plugin-harvest.invalid/h1', qualities: {}, subtitles: [] };
  var b = { sourceId: 'harv_cinema_online', season: null, episode: null, voice: 'Default', resolveUrl: 'https://plugin-harvest.invalid/h2', qualities: {}, subtitles: [] };
  eq(BB.Deduplication.deduplicate([a, b]).length, 2);
});

test('storage guard: balancer keys written by hidden windows are restored, bb9_ keys are not', function () {
  var I = H._internals;
  ls = {};
  Lampa.Storage.set('online_mod_last_balanser', { 1: 'rezka2' });
  Lampa.Storage.set('bb9_source_mode', 'hybrid');
  H._state.searching = 1;
  I.ensureGuard();
  Lampa.Storage.set('online_mod_last_balanser', { 1: 'rezka2', 27205: 'anilibria2' });
  Lampa.Storage.set('online_choice_eneyida', { 27205: { season: 0 } });
  Lampa.Storage.set('bb9_source_mode', 'builtin');
  H._state.searching = 0;
  I.restoreStorage();
  eq(lsGet('online_mod_last_balanser'), { 1: 'rezka2' });
  eq(global.localStorage.getItem('online_choice_eneyida'), null);
  eq(lsGet('bb9_source_mode'), 'builtin');
  I.dropGuard();
  ok(!H._state.guard, 'guard removed');
});

test('Lampac start: reads of online_last_balanser see the forced balancer, nothing is written', function () {
  var I = H._internals;
  ls = {};
  Lampa.Storage.set('online_last_balanser', { 5: 'filmix' });
  H._state.searching = 1;
  I.snapshotLampac();
  I.ensureGuard();
  H._state.lampacForce = { movieId: 27205, bal: 'kinoteatrkg' };
  eq(Lampa.Storage.cache('online_last_balanser', 3000, {}), { 5: 'filmix', 27205: 'kinoteatrkg' });
  H._state.lampacForce = { movieId: 27205, bal: '' };
  eq(Lampa.Storage.cache('online_last_balanser', 3000, {}), { 5: 'filmix' });
  H._state.lampacForce = null;
  eq(lsGet('online_last_balanser'), { 5: 'filmix' }, 'storage untouched');
  H._state.searching = 0;
  I.dropGuard();
  ok(typeof Lampa.Storage.cache === 'function' && !H._state.guard, 'wrappers removed');
});

test('task pool never runs more than 4 at once and reports idle once', function () {
  var I = H._internals;
  var maxActive = 0, active = 0, idle = 0;
  var pending = [];
  var p = I.makePool(4, function () { idle++; });
  for (var i = 0; i < 10; i++) p.add(function (done) { active++; maxActive = Math.max(maxActive, active); pending.push(function () { active--; done(); }); });
  p.kick();
  while (pending.length) pending.shift()();
  eq([maxActive, idle], [4, 1]);
});

test('series harvest budget stays under the global hard limit', function () {
  ok(BB.SOURCE_TIMEOUTS.harvestSeries < BB.SEARCH_HARD_LIMIT_MS, 'harvestSeries < hard limit');
  eq(BB.SOURCE_TIMEOUTS.harvest, 11000);
});

// ---- 2.8.0 ----------------------------------------------------------------------------------
test('2.8.0: no source mode — an old stored "installed" mode is ignored', function () {
  Lampa.Storage.set('bb9_source_mode', 'installed');
  eq(BB.SourceManager.getSourceMode(), 'hybrid');
  BB.SourceManager.setSourceMode('builtin');
  eq(BB.SourceManager.getSourceMode(), 'hybrid');
});

test('2.8.0: built-in sources take part next to installed ones', function () {
  var list = BB.SourceManager.getEnabledAdapters({ isSerial: false }).map(function (a) { return a.origin || 'builtin'; });
  ok(list.indexOf('builtin') !== -1, 'built-in sources are in the search');
});

test('2.8.0: all sources run at once (no queue of 6)', function () {
  ok(BB.DEFAULTS.maxConcurrency >= 25, 'maxConcurrency ' + BB.DEFAULTS.maxConcurrency);
  ok(BB.SEARCH_HARD_LIMIT_MS <= 50000, 'hard limit');
  ok(BB.REVEAL_MIN_ITEMS > 0 && BB.REVEAL_AFTER_MS > 0 && BB.REVEAL_AFTER_MS <= 4000, 'list opens early');
});

test('2.8.0: Lampa settings — sections, no source mode, no "undefined" in empty fields', function () {
  var params = [], comps = [];
  Lampa.SettingsApi = { addComponent: function (c) { comps.push(c); }, addParam: function (p) { params.push(p); } };
  global.BB8.I18n.setLang && global.BB8.I18n.setLang('ru');
  BB.UI.registerSettings();
  eq(comps[0].name, 'BLUE-BUTTON NEXT');
  var names = params.map(function (p) { return p.param.name || ''; });
  ok(names.indexOf('bb9_source_mode') === -1, 'no source mode param');
  ok(names.indexOf('bb9_installed_use_ids') === -1 && names.indexOf('bb9_installed_use_proxy') === -1, 'technical switches hidden');
  var titles = params.filter(function (p) { return p.param.type === 'title'; }).map(function (p) { return p.field.name; });
  eq(titles, ['Основное', 'Источники', 'Сеть', 'Личные токены и серверы — по желанию', 'Дополнительно']);
  params.filter(function (p) { return p.param.type === 'input'; }).forEach(function (p) {
    ok(p.param.placeholder, 'placeholder for ' + p.param.name);
  });
  delete Lampa.SettingsApi;
});

// ---- 2.8.1 ----------------------------------------------------------------------------------
function origins() {
  // one fake installed source next to the built-in ones
  if (!BB.SourceManager.get('t_inst')) BB.SourceManager.register({ id: 't_inst', name: 'Test plugin', origin: 'installed', enabledByDefault: true, supportsMovies: true, supportsSeries: true, priority: 1, search: function () {} });
  BB.SourceManager.setEnabled('t_inst', true);
  var seen = {};
  BB.SourceManager.getEnabledAdapters({ isSerial: false }).forEach(function (a) { seen[a.origin || 'builtin'] = true; });
  return seen;
}
test('2.8.1: both switches on -> built-in and your plugins search together', function () {
  Lampa.Storage.set('bb9_use_builtin', true); Lampa.Storage.set('bb9_use_installed', true);
  var o = origins();
  ok(o.builtin && o.installed, JSON.stringify(o));
});
test('2.8.1: built-in off -> only your plugins', function () {
  Lampa.Storage.set('bb9_use_builtin', false); Lampa.Storage.set('bb9_use_installed', true);
  var o = origins();
  ok(!o.builtin && o.installed, JSON.stringify(o));
});
test('2.8.1: your plugins off (stored as the string "false") -> only built-in', function () {
  Lampa.Storage.set('bb9_use_builtin', true); Lampa.Storage.set('bb9_use_installed', 'false');
  var o = origins();
  ok(o.builtin && !o.installed, JSON.stringify(o));
  ok(!H.isEnabled(), 'harvest of plugins is off too');
});
test('2.8.1: both off is not allowed -> both count as on', function () {
  Lampa.Storage.set('bb9_use_builtin', false); Lampa.Storage.set('bb9_use_installed', false);
  var o = origins();
  ok(o.builtin && o.installed, JSON.stringify(o));
  Lampa.Storage.set('bb9_use_builtin', true); Lampa.Storage.set('bb9_use_installed', true);
});
test('2.8.1: the two switches are in Lampa settings', function () {
  var params = [];
  Lampa.SettingsApi = { addComponent: function () {}, addParam: function (p) { params.push(p); } };
  BB.UI.registerSettings();
  var names = params.map(function (p) { return p.param.name || ''; });
  ok(names.indexOf('bb9_use_builtin') !== -1 && names.indexOf('bb9_use_installed') !== -1, names.join(','));
  delete Lampa.SettingsApi;
});

// ---- 2.8.3 ----------------------------------------------------------------------------------
test('2.8.3: the whole search ends within ~12 s and the list opens only when it is finished', function () {
  ok(BB.SEARCH_HARD_LIMIT_MS <= 13000, 'hard limit ' + BB.SEARCH_HARD_LIMIT_MS);
  eq(BB.AUTO_REVEAL, false);
  ['smotret24', 'lumio', 'harv_online_mod', 'uakino_api', 'no_such_source'].forEach(function (id) {
    var t = BB.SearchEngine.resolveAdapterTimeout(id);
    ok(t <= BB.SEARCH_HARD_LIMIT_MS - 500, id + ' budget ' + t);
  });
  for (var k in BB.SOURCE_TIMEOUTS) {
    if (k === 'harvest' || k === 'harvestSeries') ok(BB.SOURCE_TIMEOUTS[k] < BB.SEARCH_HARD_LIMIT_MS, k);
  }
});

// ---- 2.8.4 ----------------------------------------------------------------------------------
test('2.8.4: the author\'s QR code is embedded and equals assets/support_qr.png', function () {
  var png = fs.readFileSync(path.join(__dirname, '..', 'assets', 'support_qr.png')).toString('base64');
  eq(BB.ASSETS.SUPPORT_QR, 'data:image/png;base64,' + png);
  ok(typeof BB.UI.openSupportModal === 'function', 'support window');
});
test('2.8.4: "Поддержать автора" is the first item of the Lampa settings', function () {
  var params = [];
  Lampa.SettingsApi = { addComponent: function () {}, addParam: function (p) { params.push(p); } };
  BB.UI.registerSettings();
  eq(params[0].param.type, 'button');
  ok(/Поддержать автора/.test(params[0].field.name), params[0].field.name);
  delete Lampa.SettingsApi;
});

// ---- 2.8.5 ----------------------------------------------------------------------------------
test('2.8.5: a plugin that only adds its own button to the film card is found; bookmarks are never pressed', function () {
  var pressed = [];
  function btn(cls, text, onPress) {
    return { className: cls, text: text, dispatchEvent: function () { pressed.push(text); if (onPress) onPress(); } };
  }
  var movie = { id: 27205, title: 'Начало' };
  components.myplug_online = function MyPlug() {};
  components.src_a = function SrcA() {};
  var render = { buttons: [
    btn('full-start__button selector button--bb3', 'BLUE-BUTTON NEXT'),
    btn('full-start__button selector view--myplug', 'Мой плагин', function () { Lampa.Activity.push({ url: '', title: 'Онлайн', component: 'myplug_online', movie: movie, page: 1 }); }),
    btn('full-start__button selector button--book', 'Закладки'),
    btn('full-start__button selector view--torrent', 'Торренты'),
    // a plugin button that tries to leave the card another way (extensions screen, new window)
    btn('full-start__button selector view--weird', 'Онлайн', function () { Lampa.Extensions.show(); global.open && global.open('http://x'); }),
    // 2.8.6: Lampa's own "Смотреть" opens the extensions screen when no plugin is there — never pressed
    btn('full-start__button selector button--play', 'Смотреть', function () { pressed.push('CORE PLAY'); }),
    btn('full-start__button selector view--sources', 'Онлайн', function () {
      Lampa.Select.show({ title: 'Источник', items: [{ title: 'Источник A' }, { title: 'Торренты' }], onSelect: function (it) {
        if (it.title === 'Источник A') Lampa.Activity.push({ component: 'src_a', movie: movie, page: 1 });
        else pressed.push('TORRENT CHOICE');
      } });
    })
  ] };
  var fake$ = function (x) {
    if (x === render) return { find: function () { return { each: function (cb) { render.buttons.forEach(function (b) { cb.call(b); }); } }; } };
    return { text: function () { return x.text; } };
  };
  global.jQuery = fake$;
  global.document = { createEvent: function () { return { initEvent: function () {} }; } };
  Lampa.Select = { show: function () {}, close: function () {} };
  var leftCard = [];
  Lampa.Extensions = { show: function () { leftCard.push('extensions'); } };
  global.open = function () { leftCard.push('window.open'); };
  H.setCardContext(render, movie);
  var list = H.listVideoPlugins();
  var byComp = {};
  list.forEach(function (p) { byComp[p.entry.component] = p; });
  ok(byComp.myplug_online && byComp.myplug_online.name === 'Мой плагин', 'button plugin found: ' + JSON.stringify(Object.keys(byComp)) + ' log: ' + H._state.log.slice(-6).join(' / ') + ' pressed: ' + pressed.join(','));
  ok(byComp.src_a, 'source chosen from the button menu found');
  ok(pressed.indexOf('Закладки') === -1 && pressed.indexOf('Торренты') === -1 && pressed.indexOf('TORRENT CHOICE') === -1, 'pressed: ' + pressed.join(','));
  ok(pressed.indexOf('BLUE-BUTTON NEXT') === -1, 'own button not pressed');
  ok(pressed.indexOf('CORE PLAY') === -1, 'Lampa core Смотреть not pressed');
  eq(leftCard, [], 'nothing left the card while buttons were tried');
  delete Lampa.Extensions; delete global.open;
  eq(byComp.myplug_online.buildParams(movie).component, 'myplug_online');
  delete global.jQuery; delete global.document;
});

// ---- 2.9.0 ----------------------------------------------------------------------------------
function ep(sn, en, voice, extra) {
  var o = { sourceId: 'src1', sourceName: 'Src [A]', mediaType: 'tv', title: 'Сериал', season: sn, episode: en, voice: voice, quality: '1080p', qualityRank: 1080,
    url: 'https://cdn.example/s' + sn + 'e' + en + '_' + voice + '.m3u8', playableVerified: true, qualities: {}, subtitles: [] };
  for (var k in extra || {}) o[k] = extra[k];
  return o;
}
var sq = { isSerial: true, title: 'Сериал' };

test('2.9.0: playlist = episodes in order, same voice, other sources left out, next season follows', function () {
  var cur = ep(1, 2, 'LostFilm');
  var all = [ep(2, 1, 'LostFilm'), ep(1, 3, 'Дубляж'), ep(1, 3, 'LostFilm'), ep(1, 1, 'LostFilm'), cur, ep(1, 2, 'Дубляж'),
    ep(1, 10, 'LostFilm'), ep(1, 4, 'LostFilm', { sourceId: 'other' })];
  var pl = BB.PlayerManager.buildEpisodePlaylist(cur, all, sq);
  eq(pl.map(function (p) { return p.season + ':' + p.episode; }), ['1:1', '1:2', '1:3', '1:10', '2:1']);
  eq(pl[1].url, cur.url);
  eq(pl[2].url, 'https://cdn.example/s1e3_LostFilm.m3u8');
});

test('2.9.0: an episode without the chosen voice is still in the playlist (another voice)', function () {
  var cur = ep(1, 1, 'LostFilm');
  var pl = BB.PlayerManager.buildEpisodePlaylist(cur, [cur, ep(1, 2, 'Дубляж')], sq);
  eq(pl.length, 2);
  eq(pl[1].url, 'https://cdn.example/s1e2_Дубляж.m3u8');
});

test('2.9.0: a link not known yet is asked for when the episode starts; a failed one falls back; the player is always answered', function () {
  var orig = BB.LampacClient.resolveCallUrl;
  var asked = [];
  BB.LampacClient.resolveCallUrl = function (u, h, t, onOk, onErr) {
    asked.push(u);
    if (/good/.test(u)) onOk({ url: 'https://cdn.example/resolved.m3u8', qualities: {} }); else onErr({ code: 'EMPTY' });
  };
  var cur = ep(1, 1, 'A');
  var late = { url: '', playableVerified: false, resolveType: 'lampac_call' };
  function l(sn, en, v, r) { var o = ep(sn, en, v, late); o.resolveUrl = r; return o; }
  var pl = BB.PlayerManager.buildEpisodePlaylist(cur, [cur, l(1, 2, 'A', 'https://x/bad'), l(1, 2, 'B', 'https://x/good'), l(1, 3, 'A', 'https://x/bad3')], sq);
  eq(asked, [], 'nothing asked before it is needed');
  eq(typeof pl[1].url, 'function');
  var calls = 0;
  pl[1].url(function () { calls++; });
  eq([calls, pl[1].url, asked], [1, 'https://cdn.example/resolved.m3u8', ['https://x/bad', 'https://x/good']]);
  pl[2].url(function () { calls++; });
  eq([calls, pl[2].url], [2, '']);
  BB.LampacClient.resolveCallUrl = orig;
});

test('2.9.0: play() hands the whole season to Lampa.Player; a film gets no playlist', function () {
  var got = {};
  Lampa.Player = { play: function (d) { got.play = d; }, playlist: function (p) { got.list = p; } };
  var cur = ep(1, 1, 'A');
  BB.PlayerManager.play(cur, [cur, ep(1, 2, 'A'), ep(1, 3, 'A')], sq);
  eq([got.play.season, got.play.episode, got.list.length, got.play.playlist.length], [1, 1, 3, 3]);
  ok(got.play.playlist.indexOf(got.play) === -1, 'no circular data (Android gets it as JSON)');
  JSON.stringify(got.play);
  got = {};
  var film = ep(null, null, 'A', { mediaType: 'movie' });
  BB.PlayerManager.play(film, [film, ep(null, null, 'B', { mediaType: 'movie' })], { isSerial: false, title: 'Фильм' });
  ok(got.play && !got.list && !got.play.playlist, 'film');
  delete Lampa.Player;
});

test('2.9.0: stalled at the very end counts as the end; pause, seeking or a stall in the middle do not', function () {
  var S = BB.PlayerManager._isEndStall;
  function v(x) { var o = { paused: false, ended: false, seeking: false, duration: 3540, currentTime: 3524.6 }; for (var k in x) o[k] = x[k]; return o; }
  eq([S(v({}), 0, 8000), S(v({}), 0, 5000), S(v({ paused: true }), 0, 9000), S(v({ seeking: true }), 0, 9000), S(v({ currentTime: 1500 }), 0, 60000), S(v({ duration: Infinity }), 0, 9000), S(v({ duration: 60, currentTime: 50 }), 0, 9000)],
    [true, false, false, false, false, false, false]);
});

// ---- 2.9.1 UAFilms ----------------------------------------------------------------------------
test('2.9.1: UAFilms is not started before the user confirmed its own notice, and says so', function () {
  ls = {};
  components.uafilms = function Uaf() {};
  var launched = 0, res = null;
  var plugin = { id: 'harv_uafilms', name: 'UAFilms', entry: { component: 'uafilms', onContextLauch: function () { launched++; } }, kind: 'manifest' };
  H.searchPlugin(plugin, { rawCard: { id: 27205 }, isSerial: false }, { timeoutMs: 5000 }, function (r) { res = r; });
  eq([launched, res.items.length, H.firstRunNames()], [0, 0, ['UAFilms']]);
  ok(/откройте плагин один раз/.test(res.error.message), res.error.message);
  Lampa.Storage.set('uafilms_anti_scam_v1', true);
  H.searchPlugin(plugin, { rawCard: { id: 27205 }, isSerial: false }, { timeoutMs: 5000 }, function (r) { res = r; });
  eq([launched, H.firstRunNames()], [1, []]);
  delete components.uafilms;
});

test('2.9.1: the button of a plugin that is already known is not pressed', function () {
  var pressedUaf = 0;
  var movie = { id: 5, title: 'X' };
  var b = { className: 'full-start__button selector view--uafilms', text: 'UAFilms', dispatchEvent: function () { pressedUaf++; } };
  var render = {};
  global.jQuery = function (x) { return x === render ? { find: function () { return { each: function (cb) { cb.call(b); } }; } } : { text: function () { return x.text; } }; };
  global.document = { createEvent: function () { return { initEvent: function () {} }; } };
  H.setCardContext(render, movie);
  H.listVideoPlugins();
  eq(pressedUaf, 0);
  delete global.jQuery; delete global.document;
});

test('2.9.1: episodes that have not come out yet are left out', function () {
  var card = { last_episode_to_air: { season_number: 2, episode_number: 3 } };
  eq([H._isAired(card, 1, 9), H._isAired(card, 2, 3), H._isAired(card, 2, 4), H._isAired(card, 3, 1), H._isAired({}, 9, 9)], [true, true, false, false, true]);
});

// ---- 2.11.1 quality -----------------------------------------------------------------------------
test('2.11.1: quality is read from the HLS master playlist', function () {
  var F = BB.QualityProbe._fromMaster;
  eq([F('RESOLUTION=640x344\nRESOLUTION=1920x1038'), F('RESOLUTION=1440x1080'), F('RESOLUTION=1280x692'), F('RESOLUTION=858x462'), F('RESOLUTION=3840x1600'), F('#EXTM3U\n#EXTINF:6,')], ['1080p', '1080p', '720p', '480p', '2160p', '']);
  eq([BB.QualityProbe._fromSourceName('Z01 [HDVB ~ 1080p]'), BB.QualityProbe._fromSourceName('Z01 [LordFilm]')], ['1080p', '']);
});

test('2.11.1: only variants without a quality are asked; plugin rows never', function () {
  var C = BB.QualityProbe._canProbe;
  eq([C({ qualityRank: 1080, url: 'u' }), C({ qualityRank: 0, url: 'u' }), C({ qualityRank: 0, resolveType: 'plugin_harvest' }), C({ qualityRank: 0, resolveType: 'rezka_stream' }), C({ qualityRank: 0, resolveType: 'rezka_stream' }, true)], [false, true, false, false, true]);
});

test('2.11.1: a probed variant gets its quality, the link is not kept, mp4 is not downloaded, a dead balancer is left alone', function () {
  var oT = global.setTimeout, oG = BB.Http.getText, oR = BB.PlayerManager.resolveItem, asked = [], tried = 0, upd = [];
  global.setTimeout = function (fn, ms) { if (!ms) fn(); return 0; };
  BB.Http.getText = function (u, o, ok1) { asked.push(u); ok1('RESOLUTION=1920x800'); };
  BB.PlayerManager.resolveItem = function (it, tk, ok1, er) { if (it.sourceName === 'dead') { tried++; er({}); return; } it.url = 'http://x/a.m3u8'; ok1(it); };
  try {
    var a = { id: 'qa', sourceName: 's', qualityRank: 0, url: '', resolveType: 'lampac_call', resolveUrl: 'r' };
    var b = { id: 'qb', sourceName: 'm', qualityRank: 0, url: 'http://x/film.mp4', format: 'mp4' };
    var a2 = { id: 'qa', sourceName: 's', qualityRank: 0, url: '', resolveType: 'lampac_call', resolveUrl: 'r' };
    var list = [a, b, a2];
    for (var i = 0; i < 6; i++) list.push({ id: 'qd' + i, sourceName: 'dead', qualityRank: 0, url: '', resolveType: 'lampac_call' });
    BB.QualityProbe.create(function (it) { upd.push(it.id); }).add(list);
    eq([a.quality, a2.quality, a.url, upd, asked, tried], ['1080p', '1080p', '', ['qa', 'qa'], ['http://x/a.m3u8'], 3]);
  } finally { global.setTimeout = oT; BB.Http.getText = oG; BB.PlayerManager.resolveItem = oR; }
});

test('2.11.2: Обрій TV: every source with a video, not the empty ones and not the torrents', function () {
  var s = H._obSources({ items: [{ title: '★ Eneyida', subtitle: 'HD 1080p · Сам удома · 1990' }, { title: 'UASerials', subtitle: 'немає відео · Сам удома' }, { title: 'UAKino', subtitle: '62 сер. · 5 сез. · 720p · Назва 1080 · 2008' }, { title: 'UAFlix', subtitle: 'перевіряємо…' }, { title: 'Торенти (UA)', subtitle: 'Фільтр' }, { title: '★ Всі джерела', subtitle: 'є відео' }, { title: 'UASerial', subtitle: '1080p · інший рік: 2021' }] });
  eq(s, [{ name: 'Eneyida', quality: '1080p' }, { name: 'UAKino', quality: '720p' }]);
  eq(H._obClean('★ Eneyida (2/5…)'), 'Eneyida');
});

test('2.8.0: settings window title has no stale version', function () {
  ok(!/2\.6\.2/.test(BB.I18n.t ? BB.I18n.t('settings_title') : ''), 'no 2.6.2');
});

console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
