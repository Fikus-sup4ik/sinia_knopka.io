// zorya_fast.js: the mark that skips an ad is seen only by Lampa's ad check. usage: node tests/test_zorya.js
var path = require('path');
global.window = global;
require(path.resolve(__dirname, '..', 'zorya_fast.js'));
var skip = global.zorya_fast._skipOnce, passed = 0, failed = 0;
function test(name, fn) { try { fn(); passed++; console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + e.message); } }
function eq(a, b) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
// the same order as Preroll.show + IMA.getMediaType of Lampa
function adCheck(d) { d.ad_region = 'ua'; return { iptv: d.iptv, any: false || d.iptv }; }

test('the ad check sees the mark, the player does not', function () {
  var d = { url: 'u', title: 't' };
  skip(d);
  eq(d.iptv, undefined);
  eq(adCheck(d).any, true);
  eq(d.iptv, undefined);
  eq(d, { url: 'u', title: 't', ad_region: 'ua' });
});
test('one skip only: the next check of the same data is honest', function () {
  var d = { url: 'u' };
  skip(d); adCheck(d);
  eq(adCheck(d).any, undefined);
});
test('own value of iptv is given back, real iptv is not touched', function () {
  var d = { url: 'u', iptv: false };
  skip(d); adCheck(d);
  eq(d.iptv, false);
  var t = { url: 'u', iptv: true };
  skip(t);
  eq(Object.getOwnPropertyDescriptor(t, 'ad_region'), undefined);
});
console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
