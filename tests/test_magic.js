// Instant start: which variant, which episode, which fallback; menus of the player. usage: node tests/test_magic.js [blue_button]
var path = require('path');
var store = {};
global.Lampa = { Storage: { get: function (k, d) { return k in store ? store[k] : d; }, set: function (k, v) { store[k] = v; } } };
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'blue_button')));
var BB = global.BB8, M = BB.MagicPicker;
var passed = 0, failed = 0;
function test(name, fn) { store = {}; try { fn(); passed++; console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } }
function eq(a, b) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
var n = 0;
function it(voice, source, q, more) {
  var o = { id: 'i' + (++n), sourceId: source, sourceName: source, voice: voice, language: 'ru', title: '', mediaType: 'movie', season: null, episode: null,
    quality: q ? q + 'p' : 'Unknown', qualityRank: q || 0, format: 'mp4', url: 'https://v/' + n + '.mp4', playableVerified: true, headers: {}, qualities: null };
  for (var k in more || {}) o[k] = more[k];
  return o;
}
function best(items, o) { var r = M.rank(items, o || {})[0]; return r && r.item.voice + ' / ' + r.item.sourceName; }

console.log('BLUE-BUTTON NEXT ' + BB.VERSION + ' — magic button tests');

test('Ukrainian names are recognised (Cyrillic, no \\b)', function () {
  eq(M.voiceInfo(it('Цікава Ідея', 'X', 1080)).lang, 'uk');
  eq(M.voiceInfo(it('НеЗупиняйПродакшн', 'X', 1080)).lang, 'uk');
  eq(M.voiceInfo(it('Дубляж', 'Плагін [Ashdi]', 1080)).lang, 'uk');
  eq(M.voiceInfo(it('Дубляж [Dragon Money Studio]', 'X', 1080)).kind, 'dub');
  eq(M.voiceInfo(it('Многоголосый', 'X', 1080)).lang, 'ru');
});
test('"Не требуется" and "1080p" are not names of voices', function () {
  eq(['Не требуется', '1080p', '4K', 'HD'].map(function (v) { var i = M.voiceInfo(it(v, 'HDVB', 0)); return i.name + i.key; }), ['', '', '', '']);
  eq(best([it('Не требуется', 'WTCH [HDVB]', 0), it('Не требуется', 'Z01 [HDVB]', 0), it('Sunflower version', 'Z01 [Filmix]', 0)]), 'Sunflower version / Z01 [Filmix]');
});
test('voice beats quality: dubbing 1080p before one-voice 4K', function () {
  eq(best([it('Одноголосый', 'Rezka', 2160), it('Дубляж', 'Rezka', 1080)]), 'Дубляж / Rezka');
});
test('language setting decides first, in both orders', function () {
  var list = [it('Дубляж', 'Rezka', 2160), it('Багатоголосий', 'Ashdi', 1080)];
  eq(best(list, { langs: ['uk', 'ru', 'en'] }), 'Багатоголосий / Ashdi');
  eq(best(list, { langs: ['ru', 'uk', 'en'] }), 'Дубляж / Rezka');
});
test('subtitles, camera copies and trailers never win over a normal voice', function () {
  eq(best([it('Українські субтитри', 'Ashdi', 1080), it('Дубляж', 'Collaps', 720)]), 'Дубляж / Collaps');
  eq(best([it('Український дубляж', 'Ashdi', 1080, { rawQuality: 'CAMRip' }), it('Дубляж', 'Collaps', 720)]), 'Дубляж / Collaps');
  eq(best([it('Дубляж', 'Rezka', 1080, { title: 'Трейлер' }), it('Одноголосый', 'Collaps', 720)]), 'Одноголосый / Collaps');
  eq(best([it('Дубляж', 'Rezka', 1080, { title: 'Trailer Park Boys' })], { title: 'Trailer Park Boys' }), 'Дубляж / Rezka');
});
test('the voice more sources offer wins between equal unknown studios', function () {
  eq(best([it('Studio A', 'Kodik', 1080), it('Studio B', 'Kodik', 1080), it('Studio B', 'Alloha', 1080, { qualityRank: 480 }), it('studio b [1080p]', 'HDVB', 1080)]), 'Studio B / Kodik');
});
test('popular source first; the balancer inside a plugin counts', function () {
  eq(best([it('Дубляж', 'Плагин [VK]', 1080), it('Дубляж', 'Плагин [Filmix]', 1080)]), 'Дубляж / Плагин [Filmix]');
});
test('a source that failed today goes down, one success forgives it', function () {
  var a = it('Дубляж', 'Rezka', 1080), b = it('Дубляж', 'Collaps', 1080);
  eq(best([a, b], { stats: M.stats() }), 'Дубляж / Rezka');
  M.remember(a, false);
  eq(best([a, b], { stats: M.stats() }), 'Дубляж / Collaps');
  M.remember(a, true);
  eq(best([a, b], { stats: M.stats() }), 'Дубляж / Rezka');
});
test('tried variants are skipped', function () {
  var a = it('Дубляж', 'Rezka', 1080), b = it('Дубляж', 'Collaps', 1080), tried = {}; tried[a.id] = 1;
  eq(best([a, b], { tried: tried }), 'Дубляж / Collaps');
  tried[b.id] = 1;
  eq(M.rank([a, b], { tried: tried }).length, 0);
});
test('a series goes on with the voice of the last episode', function () {
  var card = { id: 7 };
  M.rememberVoice(card, it('LostFilm', 'Rezka', 1080));
  eq(best([it('Цікава Ідея', 'Ashdi', 1080), it('Lostfilm', 'Kodik', 720)], { voice: M.rememberedVoice(card) }), 'Lostfilm / Kodik');
});
test('early start only for a real find', function () {
  var o = { langs: ['uk', 'ru', 'en'] };
  function g(i) { return M.grade(M.rank([i], o)[0], o); }
  eq(g(it('Дубляж', 'Ashdi', 1080)), 'great');
  eq(g(it('Дубляж', 'Ashdi', 0)), 'good');
  eq(g(it('Дубляж', 'Ashdi', 720)), 'fair'); // 1080p may still come
  eq(g(it('Одноголосий', 'Ashdi', 1080)), 'fair');
  eq(g(it('Дубляж', 'Rezka', 2160)), 'other'); // Russian is waited out with the Ukrainian interface
  eq(g(it('Українські субтитри', 'Ashdi', 1080)), 'other');
  eq(g(it('Українська', 'Обрій TV [Eneyida]', 1080, { sourceId: 'harv_obrij_tv_watch' })), 'great');
  o = { langs: ['ru', 'uk', 'en'] };
  eq(g(it('Дубляж', 'Rezka', 1080)), 'great');
  eq(g(it('Дубляж', 'Ashdi', 1080)), 'other');
});
test('the language of the interface decides, the old order setting does not', function () {
  store.language = 'uk';
  eq(M.langs(), ['uk', 'ru', 'en']);
  store.bb9_lang_pref = 'ru,uk,en';
  eq(M.langs(), ['uk', 'ru', 'en']);
  store.language = 'ru';
  eq(M.langs(), ['ru', 'uk', 'en']);
  store.bb9_ui_lang = 'uk'; // the BLUE-BUTTON screen in Ukrainian, the app in Russian: Russian
  eq(M.langs(), ['ru', 'uk', 'en']);
  store.language = 'uk'; store.bb9_ui_lang = 'ru';
  eq(M.langs(), ['uk', 'ru', 'en']);
  store.language = 'en'; // neither: the BLUE-BUTTON screen decides
  eq(M.langs(), ['ru', 'uk', 'en']);
  store.bb9_lang_pref = 'en,uk,ru';
  eq(M.langs()[0], 'en');
});
test('Ukrainian, Kazakh and English voices are not taken for Russian ones', function () {
  function l(v, s, m) { return M.voiceInfo(it(v, s, 1080, m)).lang; }
  eq([l('Дубляж', 'FilmUA [Eneyida]'), l('Дубляж', 'FilmUA [KinoUkr]'), l('Дубльований', 'UAFilms [Ashdi]', { language: 'uk' })], ['uk', 'uk', 'uk']);
  eq([l('Дубляж', 'FilmUA [Filmix]'), l('Дубляж [Ukr]', 'FilmUA [Filmix]'), l('Дубляж [Rus, Eng]', 'WTCH [Filmix]')], ['ru', 'uk', 'ru']);
  eq([l('Қазақша', 'Z01 [HDVB]'), l('Начало', 'Z01 [Geosaitebi]'), l('MVO [Eng]', 'WTCH [X]')], ['other', 'other', 'en']);
  eq(best([it('Қазақша', 'HDVB', 1080), it('Дублированный', 'Kodik', 720)], { langs: ['ru', 'uk', 'en'] }), 'Дублированный / Kodik');
});
test('best quality of the right language: 4K, 1080p, unknown, 720p', function () {
  var o = { langs: ['uk', 'ru', 'en'] };
  eq(best([it('Дубляж', 'Ashdi', 720), it('Багатоголосий', 'UAKino', 1080)], o), 'Багатоголосий / UAKino');
  eq(best([it('Дубляж', 'Ashdi', 1080), it('Багатоголосий', 'Eneyida', 2160)], o), 'Багатоголосий / Eneyida');
  eq(best([it('Дубляж', 'Rezka', 2160), it('Дубляж', 'Ashdi', 480)], o), 'Дубляж / Ashdi');
  o = { langs: ['ru', 'uk', 'en'] };
  eq(best([it('Дубляж', 'Rezka', 720), it('LostFilm', 'WTCH', 1080), it('Дубляж', 'Ashdi', 2160)], o), 'LostFilm / WTCH');
});
test('an upload from VK does not win with "4K" in its name', function () {
  var o = { langs: ['ru', 'uk', 'en'] }, vk = it('Головоломка 2 (2024) | 4K', 'Lumio Free [VK Видео]', 2160);
  eq(best([vk, it('Дублированный', 'Lumio Free [Phantom]', 1080)], o), 'Дублированный / Lumio Free [Phantom]');
  eq(M.grade(M.rank([vk], o)[0], o), 'fair');
});
test('FilmUA, UAFilms and Obriy come first for a Ukrainian voice, but not before a better quality', function () {
  var uk = { langs: ['uk', 'ru', 'en'] }, ru = { langs: ['ru', 'uk', 'en'] };
  function ob(q) { return it('Українська', 'Обрій TV [Eneyida]', q, { sourceId: 'harv_obrij_tv_watch', language: 'uk' }); }
  function uf(q) { return it('ZetVideo', 'UAFilms [ZetVideo]', q, { sourceId: 'harv_uafilms', language: 'uk' }); }
  var other = it('Українська', 'Lumio [Phantom]', 1080);
  eq(best([other, ob(1080)], uk), 'Українська / Обрій TV [Eneyida]');
  eq(best([ob(1080), uf(0)], uk), 'Українська / Обрій TV [Eneyida]');
  eq(best([it('Дубляж', 'Ashdi', 720), uf(0)], uk), 'ZetVideo / UAFilms [ZetVideo]');
  eq(best([other, uf(0)], uk), 'ZetVideo / UAFilms [ZetVideo]');
  eq(best([it('Дубляж', 'Ashdi', 2160), ob(1080)], uk), 'Дубляж / Ashdi');
  eq(best([it('Дубляж', 'Rezka', 1080), ob(1080)], ru), 'Дубляж / Rezka');
  eq([{ id: 'harv_uafilms' }, { id: 'harv_lampackinohub', name: 'FilmUA (плагин)' }, { id: 'harv_x', name: 'FilmUA (плагин)' }, { id: 'harv_cinema_online', name: 'Cinema' }, { id: 'wtch', name: 'WTCH' }, { id: 'harv_uakino_online', name: 'UAFresh (UAKino)' }].map(M.isUaFirst), [true, true, true, false, false, false]);
});
test('a Russian voice the button once chose itself is not carried on with the Ukrainian interface', function () {
  var card = { id: 9 }, o = ['uk', 'ru', 'en'];
  M.rememberVoice(card, it('LostFilm', 'WTCH', 1080));
  eq(M.rememberedVoice(card, o), '');
  M.rememberVoice(card, it('LostFilm', 'WTCH', 1080), true); // chosen on the player's panel
  eq(M.rememberedVoice(card, o), 'ru:lostfilm');
  M.rememberVoice(card, it('LostFilm', 'WTCH', 1080));       // the next episode started by the button
  eq(M.rememberedVoice(card, o), 'ru:lostfilm');
  M.rememberVoice(card, it('Цікава Ідея', 'Ashdi', 1080));
  eq(M.rememberedVoice(card, o), 'uk:tsikava');
});
test('of two equal variants the one with a ready link starts; a better voice is still waited for', function () {
  var o = { langs: ['uk', 'ru', 'en'] };
  function f(list) { return M.fastest(M.rank(list, o), o).item.sourceName; }
  var slow = { url: '', resolveUrl: 'https://r', playableVerified: false };
  eq(f([it('Дубляж', 'Rezka', 1080, slow), it('Дубляж', 'Collaps', 1080)]), 'Collaps');
  eq(f([it('Український дубляж', 'Ashdi', 1080, slow), it('Дубляж', 'Collaps', 1080)]), 'Ashdi');
});
test('quality menu: qualities of the same voice and source together, the list is not changed', function () {
  var a = it('Дубляж', 'Rezka', 1080), b = it('Дубляж', 'Rezka', 720), c = it('LostFilm', 'Rezka', 480), d = it('Дубляж', 'Kodik', 360);
  var r = M.withQualities(a, [a, b, c, d]);
  eq(Object.keys(r.qualities), ['1080p', '720p']);
  eq(a.qualities, null);
});
test('episode: first, continue, next, next season, nearest', function () {
  var card = { seasons: [{ season_number: 0, episode_count: 5 }, { season_number: 1, episode_count: 3 }, { season_number: 2, episode_count: 3 }] };
  function pr(map) { return function (s, e) { return map[s + ':' + e]; }; }
  function ch(map) { var r = M.chooseEpisode(card, [], pr(map)); return r.season + ':' + r.episode; }
  eq(ch({}), '1:1');
  eq(ch({ '1:1': { percent: 98 }, '1:2': { percent: 40 } }), '1:2');
  eq(ch({ '1:1': { percent: 98 } }), '1:2');
  eq(ch({ '1:3': { percent: 95 } }), '2:1');
  eq(ch({ '1:1': { percent: 30, updated: 200 }, '2:2': { percent: 95, updated: 100 } }), '1:1');
  eq(M.nearestEpisode([it('a', 'b', 1, { season: 1, episode: 1 }), it('a', 'b', 1, { season: 1, episode: 5 })], { season: 1, episode: 3 }).episode, 5);
  eq(M.nearestEpisode([it('a', 'b', 1, { season: 1, episode: 1 })], { season: 2, episode: 3 }).episode, 1);
});
test('a link that arrives after the start was given up does not open the player', function () {
  var opened = 0, alive = true;
  Lampa.Player = { play: function () { opened++; } };
  BB.PlayerManager.play(it('Дубляж', 'Rezka', 1080), [], {}, null, null, { alive: function () { return alive; } });
  eq(opened, 1);
  alive = false;
  BB.PlayerManager.play(it('Дубляж', 'Rezka', 1080), [], {}, null, null, { alive: function () { return alive; } });
  eq(opened, 1);
});
function sw(items, cur, bad) { return { item: cur, all: function () { return items; }, query: { title: 'X' }, bad: bad || {} }; }
test('player menus: voices are grouped over sources, the same source is kept', function () {
  var a = it('Дубляж', 'Rezka', 1080), b = it('Дубляж', 'Collaps', 720), c = it('LostFilm', 'Collaps', 1080), d = it('LostFilm', 'Rezka', 720);
  var rows = BB.PlayerSwitch._voiceRows(sw([a, b, c, d], a));
  eq(rows.map(function (r) { return r.title; }).sort(), ['LostFilm', 'Дубляж']);
  var lost = rows.filter(function (r) { return r.title === 'LostFilm'; })[0];
  eq([lost.selected, lost.item.id === d.id], [false, true]);
  eq(rows.filter(function (r) { return r.selected; }).map(function (r) { return r.item.id; }), [a.id]);
});
test('player menus: sources with the same voice first, a failed variant is marked and passed over', function () {
  var a = it('Дубляж', 'Rezka', 1080), b = it('LostFilm', 'Ashdi', 1080), c = it('Дубляж', 'Collaps', 720), c2 = it('LostFilm', 'Collaps', 720);
  var rows = BB.PlayerSwitch._sourceRows(sw([a, b, c, c2], a));
  eq(rows.map(function (r) { return r.title; }).slice(-1), ['Ashdi']);
  eq(rows.filter(function (r) { return r.title === 'Collaps'; })[0].item.id, c.id);
  var bad = {}; bad[c.id] = 1;
  eq(BB.PlayerSwitch._sourceRows(sw([a, b, c, c2], a, bad)).filter(function (r) { return r.title === 'Collaps'; })[0].item.id, c2.id);
});
test('player menus: only the episode that is playing', function () {
  var e1 = it('Дубляж', 'Rezka', 1080, { mediaType: 'tv', season: 1, episode: 1 }), e2 = it('LostFilm', 'Rezka', 1080, { mediaType: 'tv', season: 1, episode: 2 });
  eq(BB.PlayerSwitch._voiceRows(sw([e1, e2], e1)).length, 1);
});
console.log(passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
