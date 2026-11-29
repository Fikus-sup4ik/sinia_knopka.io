// Self-test of tests/check_es5.js: it must reject ES6 and accept ES5 (incl. regex/strings with "=>")
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');
var checker = path.join(__dirname, 'check_es5.js');
var cases = [
  ['var f = function (a) { return a; };', true],
  ['var s = "a => b"; var r = /=>/g; // let const => `x`', true],
  ['/* class A {} */ var x = 1;', true],
  ['let x = 1;', false],
  ['const y = 2;', false],
  ['var f = (a) => a;', false],
  ['class A {}', false],
  ['var t = `x`;', false],
  ['var p = new Promise(function () {});', false]
];
var bad = 0;
cases.forEach(function (c, i) {
  var f = path.join(os.tmpdir(), 'bb_es5_case_' + i + '.js');
  fs.writeFileSync(f, c[0]);
  var r = cp.spawnSync(process.execPath, [checker, f], { encoding: 'utf8' });
  var okNow = r.status === 0;
  if (okNow !== c[1]) { bad++; console.log('  FAIL es5 checker case ' + i + ': ' + c[0]); } else console.log('  ok   es5 checker case ' + i);
  fs.unlinkSync(f);
});
console.log((cases.length - bad) + ' passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
