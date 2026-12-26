// The bundle must contain every module of src/ exactly (run: node tools/build.js)
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var bundle = fs.readFileSync(path.join(root, 'blue_button'), 'utf8').replace(/\r\n/g, '\n');
require('../tools/modules.js').forEach(function (m) {
  var mod = fs.readFileSync(path.join(root, m), 'utf8').replace(/\r\n/g, '\n').replace(/\n*$/, '');
  if (bundle.indexOf(mod) === -1) { console.log('OUT OF SYNC: ' + m + ' — run node tools/build.js'); process.exit(1); }
});
console.log('in sync');
