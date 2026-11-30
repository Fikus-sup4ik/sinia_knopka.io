#!/usr/bin/env bash
# Runs every check of the repository. Needs Node.js (no npm packages).
set -e
cd "$(dirname "$0")/.."
echo "== ES5 check of the bundle"
node tests/check_es5.js blue_button_next_2_4_0_full_2.js
echo "== ES5 check of the harvest module source"
node tests/check_es5.js src/discovery/plugin_harvest.js
echo "== ES5 checker self-test"
node tests/test_es5_checker.js
echo "== bundle == src module (tools/splice_module.js was run)"
node tests/check_module_in_sync.js
echo "== unit tests (harvest + 2.8.0)"
node tests/test_harvest.js
echo "ALL TESTS PASSED"
