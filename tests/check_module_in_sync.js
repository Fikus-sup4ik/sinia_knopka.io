// The bundle must contain src/discovery/plugin_harvest.js exactly (run tools/splice_module.js)
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
var bundle = fs.readFileSync(path.join(root, 'blue_button_next_2_4_0_full_2.js'), 'utf8').replace(/\r\n/g, '\n');
var mod = fs.readFileSync(path.join(root, 'src', 'discovery', 'plugin_harvest.js'), 'utf8').replace(/\r\n/g, '\n').replace(/\n*$/, '');
if (bundle.indexOf(mod) === -1) { console.log('OUT OF SYNC: run node tools/splice_module.js blue_button_next_2_4_0_full_2.js src/discovery/plugin_harvest.js src/discovery/plugin_harvest.js'); process.exit(1); }
console.log('in sync');
