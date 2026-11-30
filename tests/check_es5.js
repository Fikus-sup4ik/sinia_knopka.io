// ES5 guard for the bundle: no let/const, arrow functions, classes, template strings, Promise.
// Comments, string literals and regex literals are blanked first, then the code is scanned.
// usage: node tests/check_es5.js <file.js>
var fs = require('fs');
var file = process.argv[2] || 'blue_button_next_2_4_0_full_2.js';
var src = fs.readFileSync(file, 'utf8');

function blank(s) {
  var out = '';
  var i = 0, n = s.length, prev = '';
  while (i < n) {
    var c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && d === '*') { while (i < n && !(s[i] === '*' && s[i + 1] === '/')) { out += s[i] === '\n' ? '\n' : ' '; i++; } out += '  '; i += 2; continue; }
    if (c === '"' || c === "'") {
      var q = c; out += q; i++;
      while (i < n && s[i] !== q) { if (s[i] === '\\') { out += '  '; i += 2; continue; } out += s[i] === '\n' ? '\n' : ' '; i++; }
      out += q; i++; prev = q; continue;
    }
    if (c === '`') { out += '`'; i++; prev = '`'; continue; } // reported below
    if (c === '/' && /[(,=:[!&|?{};+\-*%<>~^]|^$|return$|typeof$/.test(prev)) {
      // regex literal
      out += '/'; i++;
      var inClass = false;
      while (i < n && (s[i] !== '/' || inClass)) {
        if (s[i] === '\\') { out += '  '; i += 2; continue; }
        if (s[i] === '[') inClass = true; else if (s[i] === ']') inClass = false;
        if (s[i] === '\n') break;
        out += ' '; i++;
      }
      out += '/'; i++;
      while (i < n && /[a-z]/i.test(s[i])) { out += s[i]; i++; }
      prev = 'x'; continue;
    }
    out += c;
    if (!/\s/.test(c)) {
      if (/[A-Za-z0-9_$]/.test(c)) {
        var m = /^[A-Za-z0-9_$]+/.exec(s.slice(i - (prev && /[A-Za-z0-9_$]$/.test(prev) ? 0 : 0)));
        prev = (/[A-Za-z0-9_$]/.test(prev.slice(-1)) ? prev : '') + c;
        if (prev.length > 12) prev = prev.slice(-12);
      } else prev = c;
    }
    i++;
  }
  return out;
}

var code = blank(src);
var rules = [
  [/(^|[^\w$.])let\s+[A-Za-z_$[{]/, 'let'],
  [/(^|[^\w$.])const\s+[A-Za-z_$[{]/, 'const'],
  [/=>/, 'arrow function'],
  [/(^|[^\w$.])class\s+[A-Za-z_$]/, 'class'],
  [/`/, 'template string'],
  [/(^|[^\w$.])Promise\b/, 'Promise']
];
var lines = code.split('\n');
var bad = [];
for (var l = 0; l < lines.length; l++) {
  for (var r = 0; r < rules.length; r++) {
    if (rules[r][0].test(lines[l])) bad.push((l + 1) + ': ' + rules[r][1] + ' | ' + src.split('\n')[l].trim().slice(0, 140));
  }
}
try { new Function(src); } catch (e) { bad.push('syntax: ' + e.message); }
if (bad.length) { console.log('ES5 check FAILED (' + bad.length + ')'); console.log(bad.slice(0, 40).join('\n')); process.exit(1); }
console.log('ES5 check OK: ' + file + ' (' + lines.length + ' lines)');
