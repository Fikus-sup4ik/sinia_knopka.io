// Replace the text between two unique markers of a file (start marker included, end marker kept).
// usage: node tools/replace_region.js <file> <startMarker> <endMarker> <newTextFile>
// Markers are matched literally; each must occur exactly once. Line endings of the file are kept.
var fs = require('fs');
var file = process.argv[2], startM = process.argv[3], endM = process.argv[4], newFile = process.argv[5];
var src = fs.readFileSync(file, 'utf8');
var crlf = src.indexOf('\r\n') !== -1;
var text = src.replace(/\r\n/g, '\n');
function once(m) {
  var i = text.indexOf(m);
  if (i === -1) { console.error('marker not found: ' + m); process.exit(1); }
  if (text.indexOf(m, i + 1) !== -1) { console.error('marker not unique: ' + m); process.exit(1); }
  return i;
}
var a = once(startM), b = once(endM);
if (b <= a) { console.error('end marker before start marker'); process.exit(1); }
var repl = fs.readFileSync(newFile, 'utf8').replace(/\r\n/g, '\n');
if (!/\n$/.test(repl)) repl += '\n';
var out = text.slice(0, a) + repl + '\n' + text.slice(b);
fs.writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
console.log('replaced ' + (b - a) + ' -> ' + repl.length + ' chars between markers');
