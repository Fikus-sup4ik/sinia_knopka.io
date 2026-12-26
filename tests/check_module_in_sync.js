// blue_button and magic_button.js must be exactly what tools/build.js makes from src/
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var build = require('../tools/build.js');
function lf(s) { return s.replace(/\r\n/g, '\n'); }
function read(f) { return lf(fs.readFileSync(path.join(root, f), 'utf8')); }
var blue = read('blue_button');
[['blue_button', blue, lf(build.blue(blue))], ['magic_button.js', read('magic_button.js'), lf(build.magic())]].forEach(function (x) {
  if (x[1] !== x[2]) { console.log('OUT OF SYNC: ' + x[0] + ' — run node tools/build.js'); process.exit(1); }
});
console.log('in sync');
