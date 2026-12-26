// What tools/build.js makes from src/.
module.exports = {
  // modules of blue_button whose source is in src/ (the others exist only inside the bundle)
  blue: ['src/discovery/plugin_harvest.js'],
  // magic_button.js is made completely from these
  magic: ['src/engine/magic_picker.js', 'src/ui/player_intro.js', 'src/ui/magic_play.js'],
  magicIndex: 'src/magic/index.js',
  magicVersion: '1.0.0'
};
