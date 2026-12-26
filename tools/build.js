// Puts every module that lives in src/ into the bundle. usage: node tools/build.js
// A module that is not in the bundle yet is inserted before src/index.js.
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var MODULES = require('./modules.js');
var file = path.join(root, 'blue_button');
var src = fs.readFileSync(file, 'utf8');
var crlf = src.indexOf('\r\n') !== -1;
var text = src.replace(/\r\n/g, '\n');
var MARK = '// ==================== MODULE: ';
function head(m) { return MARK + m + ' ===================='; }
MODULES.forEach(function (m) {
  var block = fs.readFileSync(path.join(root, m), 'utf8').replace(/\r\n/g, '\n').replace(/\n*$/, '\n\n\n');
  if (block.indexOf(head(m)) !== 0) throw new Error(m + ' must start with its module header');
  var start = text.indexOf(head(m)), end;
  if (start === -1) start = end = text.indexOf(head('src/index.js'));
  else end = text.indexOf(MARK, start + head(m).length);
  if (start === -1 || end === -1) throw new Error('no place for ' + m);
  text = text.slice(0, start) + block + text.slice(end);
  console.log('in the bundle: ' + m);
});
fs.writeFileSync(file, crlf ? text.replace(/\n/g, '\r\n') : text);
