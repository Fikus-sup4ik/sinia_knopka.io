// Replace one "// ==================== MODULE: <path> ====================" block of the bundle
// usage: node tools/splice_module.js <bundle.js> <module path, e.g. src/discovery/plugin_harvest.js> <new block file>
var fs = require('fs');
var bundlePath = process.argv[2], modPath = process.argv[3], blockPath = process.argv[4];
var src = fs.readFileSync(bundlePath, 'utf8');
var eol = src.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
var text = src.replace(/\r\n/g, '\n');
var head = '// ==================== MODULE: ' + modPath + ' ====================';
var start = text.indexOf(head);
if (start === -1) { console.error('module not found: ' + modPath); process.exit(1); }
var next = text.indexOf('// ==================== MODULE: ', start + head.length);
if (next === -1) { console.error('no next module after ' + modPath); process.exit(1); }
var block = fs.readFileSync(blockPath, 'utf8').replace(/\r\n/g, '\n');
if (block.indexOf(head) !== 0) { console.error('block must start with the module header'); process.exit(1); }
if (!/\n\n$/.test(block)) block = block.replace(/\n*$/, '\n\n\n');
var out = text.slice(0, start) + block + text.slice(next);
fs.writeFileSync(bundlePath, eol === '\r\n' ? out.replace(/\n/g, '\r\n') : out);
console.log('replaced ' + modPath + ': ' + (next - start) + ' -> ' + block.length + ' chars');
