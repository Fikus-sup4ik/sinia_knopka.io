#!/usr/bin/env bash
# Runs every check of the repository. Needs Node.js (no npm packages).
set -e
cd "$(dirname "$0")/.."
echo "== ES5 check of the bundle"
node tests/check_es5.js blue_button
echo "== ES5 check of the harvest module source"
node tests/check_es5.js src/discovery/plugin_harvest.js
node tests/check_es5.js src/engine/magic_picker.js
node tests/check_es5.js src/ui/player_intro.js
node tests/check_es5.js src/ui/magic_play.js
echo "== ES5 checker self-test"
node tests/test_es5_checker.js
echo "== bundle == src modules (tools/build.js was run)"
node tests/check_module_in_sync.js
echo "== unit tests (harvest + 2.8.0)"
node tests/test_harvest.js
echo "== unit tests (magic button 2.10.0)"
node tests/test_magic.js
echo "== plugin for Zorya TV"
node tests/check_es5.js zorya_fast.js
node tests/test_zorya.js
echo "ALL TESTS PASSED"
