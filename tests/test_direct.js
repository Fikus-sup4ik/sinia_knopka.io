// Blue button straight into the player (2.12.0): menus and the change of the video. usage: node tests/test_direct.js [bundle]
var path = require('path');
var store = {}, sent = [], menu = null, follow = {}, opened = false, work = null, playlist = [], closed = 0, pushed = [], noted = [], back = null;
function bus(n) { return { follow: function (e, f) { (follow[n + e] = follow[n + e] || []).push(f); }, send: function (e, d) { sent.push([n + e, d]); (follow[n + e] || []).forEach(function (f) { f(d); }); } }; }
function fire(e, d) { (follow[e] || []).forEach(function (f) { f(d || {}); }); }
var stub = { find: function () { return stub; }, first: function () { return stub; }, prepend: function () {}, append: function () {}, text: function () { return stub; }, addClass: function () {}, on: function () {}, remove: function () {}, length: 1 };
var video = { currentTime: 0, duration: 6000 };
global.document = { getElementById: function () { return {}; }, body: { className: '' }, querySelector: function () { return null; } };
global.$ = function () { return stub; };
global.Lampa = {
  Storage: { get: function (k, d) { return k in store ? store[k] : d; }, set: function (k, v) { store[k] = v; } },
  Noty: { show: function (t) { noted.push(t); } },
  Loading: { start: function (c) { back = c; }, stop: function () {}, setText: function () {} },
  Controller: { enabled: function () { return { name: 'player_panel' }; }, toggle: function () {} },
  Select: { show: function (m) { menu = m; } },
  Activity: { push: function (a) { pushed.push(a); }, active: function () { return {}; } },
  PlayerPanel: { listener: bus('panel:'), render: function () { return stub; }, quality: function () {} },
  PlayerVideo: { listener: bus('video:'), video: function () { return video; }, to: function (t) { video.currentTime = t; } },
  PlayerPlaylist: { get: function () { return playlist; }, url: function () {}, active: function () {}, position: function () { return 0; } },
  Player: {
    listener: bus('player:'), opened: function () { return opened; }, playdata: function () { return work; }, loading: function () {},
    getUrlQuality: function () { return ''; }, playlist: function (p) { playlist = p; },
    play: function (d) { work = d; opened = true; fire('player:start', d); }, close: function () { closed++; opened = false; fire('player:destroy'); }
  }
};
follow["panel:quality"] = [function (e) { work.url = e.url; }]; // as Lampa does
require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'blue_button')));
var BB = global.BB8, D = BB.DirectPlay, passed = 0, failed = 0, chain = [];
function eq(a, b) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
var n = 0;
function it(voice, source, q, more) {
  var o = { id: 'i' + (++n), sourceId: source, sourceName: source, voice: voice, language: 'uk', title: 'F', mediaType: 'movie', season: null, episode: null,
    quality: q + 'p', qualityRank: q, format: 'mp4', url: 'https://v/' + n + '.mp4', playableVerified: true, headers: {}, qualities: null };
  for (var k in more || {}) o[k] = more[k];
  return o;
}
// a finished search that answers with these items
function session(items) {
  BB.SearchEngine.createSession = function (card) {
    return { query: { title: 'F', isSerial: !!card.name }, bus: { on: function () {} }, start: function () {}, cancel: function () {}, isFinished: function () { return true; }, isCancelled: function () { return false; },
      getItems: function () { return items; }, getStatuses: function () { return {}; } };
  };
}
function test(name, fn) { chain.push([name, fn]); }
function titles() { return menu.items.map(function (x) { return x.title; }); }
function press(title) { menu.onSelect(menu.items.filter(function (x) { return x.title === title; })[0]); }
var later = function (f) { setTimeout(f, 330); };

var A = it('Дубляж', 'Ashdi', 1080), B = it('Дубляж', 'Rezka', 720), C = it('Одноголосий', 'Rezka', 1080);
test('press -> built-in player with the best variant, without a list', function (done) {
  session([C, B, A]);
  D.start({ id: 1, title: 'F' });
  later(function () { eq([work.url, work.launch_player, work.bbItem, pushed.length], [A.url, 'inner', A.id, 0]); fire('video:timeupdate', { current: 1, duration: 6000 }); eq(D.state().phase, 'playing'); done(); });
});
test('rows: one per voice, one per source', function (done) {
  var list = BB.VariantPicker.rank([A, B, C], {});
  eq(D._voiceRows(list, null).length, 2);
  eq(D._sourceRows(list, null).length, 2);
  // the source menu keeps the current voice, the voice menu keeps the current source
  var cur = list.filter(function (e) { return e.item === B; })[0];
  eq(D._voiceRows(list, cur).map(function (r) { return r.entry.item.sourceName; }), ['Rezka', 'Rezka']);
  eq(D._sourceRows(list, cur).map(function (r) { return r.entry.item.voice; }), ['Дубляж', 'Дубляж']);
  done();
});
test('names of videos are not voices, another film is left out', function (done) {
  var V = BB.VariantPicker, o = { title: 'Начало', year: '2010', langs: ['uk', 'ru', 'en'] };
  function name(voice, src) { var r = V.rank([it(voice, src, 1080)], o)[0]; return r ? r.voice.name : null; }
  eq([name('Начало (2010) 4K | фантастика', 'Lumio [VK Видео]'), name('Начало (2010) | Inception (Дубляж)', 'WTCH [Rutube]'), name('Начало', 'Z01 [X]'), name('1080p', 'Z01'), name('По умолчанию', 'Z01'),
    name('Начало времен | Year One (2009)', 'WTCH [Rutube]'), name('Кубик в Кубе', 'Lumio')], ['', 'Дубляж', '', '', '', null, 'Кубик в Кубе']);
  done();
});
test('another source: the player stays open and the position is kept', function (done) {
  video.currentTime = 1234;
  D._open('source');
  eq(titles().slice(0, 2).sort(), ['Ashdi', 'Rezka']);
  sent = [];
  press('Rezka');
  later(function () {
    eq([sent[0][0], sent[0][1].url, work.bbItem, closed], ['panel:quality', B.url, B.id, 0]);
    video.currentTime = 0;
    fire('video:timeupdate', { current: 1, duration: 6000 });
    eq(video.currentTime, 1234);
    done();
  });
});
test('a chosen variant that does not open gives the previous video back at the same place', function (done) {
  video.currentTime = 2000;
  D._open('voice');
  press('Одноголосий');
  later(function () {
    eq(work.bbItem, C.id);
    fire('video:error', { fatal: true, error: 'x' });
    later(function () {
      eq([work.bbItem, work.url, noted.length], [B.id, B.url, 1]);
      video.currentTime = 0;
      fire('video:timeupdate', { current: 1, duration: 6000 });
      eq([video.currentTime, D.state().phase], [2000, 'playing']);
      D._open('voice');
      eq(menu.items.filter(function (x) { return /не відкрилося|не открылось/.test(x.subtitle); }).length, 1);
      done();
    });
  });
});
test('full list closes the player and opens the BLUE-BUTTON screen', function (done) {
  menu.onSelect(menu.items.filter(function (x) { return x.bbList; })[0]);
  eq([closed, pushed.length, pushed[0].component], [1, 1, BB.COMPONENT_ID]);
  setTimeout(function () { eq(D.state(), null); done(); }, 1700);
});
test('the first variant does not start -> the next one by itself; series: menus show only this episode', function (done) {
  function ep(e, src) { return it('Дубляж', src, 1080, { mediaType: 'tv', season: 1, episode: e }); }
  var e1 = ep(1, 'Ashdi'), e1b = ep(1, 'Collaps'), e2 = ep(2, 'Ashdi');
  session([e1, e2, e1b]);
  D.start({ id: 2, name: 'S', seasons: [{ season_number: 1, episode_count: 2 }] });
  later(function () {
    eq(work.bbItem, e1.id);
    eq(playlist.length, 2);
    fire('video:error', { fatal: true });
    later(function () {
      eq(work.bbItem, e1b.id);
      fire('video:timeupdate', { current: 1, duration: 3000 });
      work.bbItem = e2.id; work.episode = 2; // Lampa went to the next episode
      D._open('source');
      eq(titles().length, 2); // Ashdi + the full list
      global.Lampa.Player.close();
      setTimeout(done, 1700);
    });
  });
});
test('nothing found -> the full list; "back" while searching only stops', function (done) {
  session([]);
  pushed = [];
  D.start({ id: 3, title: 'F' });
  later(function () {
    eq([pushed.length, D.state()], [1, null]);
    D.start({ id: 3, title: 'F' });
    back();
    eq([pushed.length, D.state()], [1, null]);
    done();
  });
});
(function run() {
  var t = chain.shift();
  if (!t) { console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0); }
  var ended = false;
  function fin(e) { if (ended) return; ended = true; if (e) { failed++; console.log('  FAIL ' + t[0] + '\n       ' + e.message); } else { passed++; console.log('  ok   ' + t[0]); } run(); }
  process.removeAllListeners('uncaughtException');
  process.on('uncaughtException', fin);
  try { t[1](function () { fin(); }); } catch (e) { fin(e); }
})();
