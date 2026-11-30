// Embeds assets/support_qr.png into the bundle as module src/ui/support_asset.js (BB.ASSETS.SUPPORT_QR).
// usage: node tools/embed_support_qr.js   (run again after replacing assets/support_qr.png)
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var bundlePath = path.join(root, 'blue_button_next_2_4_0_full_2.js');
var b64 = fs.readFileSync(path.join(root, 'assets', 'support_qr.png')).toString('base64');
var head = '// ==================== MODULE: src/ui/support_asset.js ====================';
var block = head + '\n' +
  '/*\n' +
  ' * BLUE-BUTTON NEXT 2.8.4 — "Поддержать автора": the author\'s QR code (assets/support_qr.png),\n' +
  ' * embedded so it opens without network. Rebuild with: node tools/embed_support_qr.js\n' +
  ' */\n' +
  '(function (root) {\n' +
  '  \'use strict\';\n' +
  '  var BB = root.BB8 = root.BB8 || {};\n' +
  '  BB.ASSETS = BB.ASSETS || {};\n' +
  '  BB.ASSETS.SUPPORT_QR = \'data:image/png;base64,' + b64 + '\';\n' +
  '})(typeof window !== \'undefined\' ? window : global);\n\n\n';
var src = fs.readFileSync(bundlePath, 'utf8');
var crlf = src.indexOf('\r\n') !== -1;
var text = src.replace(/\r\n/g, '\n');
var start = text.indexOf(head);
if (start !== -1) {
  var next = text.indexOf('// ==================== MODULE: ', start + head.length);
  text = text.slice(0, start) + block + text.slice(next);
} else {
  var uiHead = '// ==================== MODULE: src/ui/ui.js ====================';
  var at = text.indexOf(uiHead);
  if (at === -1) { console.error('ui.js module not found'); process.exit(1); }
  text = text.slice(0, at) + block + text.slice(at);
}
fs.writeFileSync(bundlePath, crlf ? text.replace(/\n/g, '\r\n') : text);
console.log('embedded support QR: ' + b64.length + ' base64 chars');
