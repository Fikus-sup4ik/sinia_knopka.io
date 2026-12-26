// ==================== MODULE: src/ui/blue_icon.js ====================

/*
 * The icon of the blue button
 * Strict ES5. A small disc with a rounded "play"; after a press the disc turns into a running ring
 * until the film starts. The same drawing is used on the button and on the opening stage.
 * The kind 'bolt' is the small "Watch now" button: no disc, the color of the text.
 * Only transform and opacity change.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var OUT = 'cubic-bezier(.23,1,.32,1)';

  var PLAY = 'M9.7 8.35v7.3a.95.95 0 0 0 1.45.81l5.9-3.65a.95.95 0 0 0 0-1.62l-5.9-3.65a.95.95 0 0 0-1.45.81Z';
  var BOLT = 'M13.2 4.6 6.9 12.9a.6.6 0 0 0 .48.96h3.9l-.7 5.3c-.08.6.7.92 1.07.43l6.3-8.3a.6.6 0 0 0-.48-.96h-3.9l.7-5.3c.08-.6-.7-.92-1.07-.43Z';

  function svg(cls, kind) {
    var bolt = kind === 'bolt';
    return '<svg class="bb-ico' + (bolt ? ' bb-ico--bolt' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none">' +
      (bolt ? '' : '<circle class="bb-ico__disc" cx="12" cy="12" r="9.5"/>') +
      '<circle class="bb-ico__rail" cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2"/>' +
      '<circle class="bb-ico__run" cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="17 43"/>' +
      '<path class="bb-ico__play" d="' + (bolt ? BOLT : PLAY) + '"/>' +
    '</svg>';
  }

  function injectCss() {
    var d = root.document;
    if (!d || d.getElementById('bb212-icon-css')) return;
    var st = d.createElement('style');
    st.id = 'bb212-icon-css';
    st.appendChild(d.createTextNode([
      '.bb-ico{overflow:visible}',
      '.bb-ico__disc,.bb-ico__rail,.bb-ico__run,.bb-ico__play{-webkit-transform-origin:12px 12px;transform-origin:12px 12px}',
      '.bb-ico__disc{fill:#2f6bff;transition:opacity .16s ' + OUT + ',transform .2s ' + OUT + '}',
      '.bb-ico__rail{opacity:0;transition:opacity .16s ' + OUT + '}',
      '.bb-ico__run{opacity:0;transition:opacity .16s ' + OUT + '}',
      '.bb-ico__play{fill:#fff;transition:transform .2s ' + OUT + '}',
      '.bb-ico--bolt .bb-ico__play{fill:currentColor}',
      // the small button: its name is shown only while it is chosen
      '.button--bb3-magic{padding-left:.75em!important;padding-right:.75em!important}',
      '.button--bb3-magic:not(.focus) span{display:none!important}',
      // on the lit button the disc would be blue on blue
      '.button--bb3.focus .bb-ico__disc,.button--bb3:hover .bb-ico__disc{fill:#fff}',
      '.button--bb3.focus .bb-ico__play,.button--bb3:hover .bb-ico__play{fill:#2563eb}',
      // pressed: the disc gives way to the ring
      '.bb-ico--busy .bb-ico__disc{opacity:0;transform:scale(.8)}',
      '.bb-ico--busy .bb-ico__rail{opacity:.28}',
      '.bb-ico--busy .bb-ico__run{opacity:1;-webkit-animation:bbIcoRun .8s linear infinite;animation:bbIcoRun .8s linear infinite}',
      '.bb-ico--busy .bb-ico__play,.button--bb3.focus .bb-ico--busy .bb-ico__play,.button--bb3:hover .bb-ico--busy .bb-ico__play{fill:currentColor;transform:scale(.72)}',
      '.bb-ico--calm .bb-ico__run{-webkit-animation:none;animation:none}',
      '.bb-ico--calm .bb-ico__disc,.bb-ico--calm .bb-ico__play{transition:none}',
      '@-webkit-keyframes bbIcoRun{to{-webkit-transform:rotate(360deg);transform:rotate(360deg)}}',
      '@keyframes bbIcoRun{to{transform:rotate(360deg)}}'
    ].join('\n')));
    (d.head || d.documentElement).appendChild(st);
  }

  // node: the svg of the button; other icons are left alone
  function busy(node, on, calm) {
    if (!node || !node.getAttribute) return;
    var c = String(node.getAttribute('class') || '');
    if (!/(?:^|\s)bb-ico(?:\s|$)/.test(c)) return;
    c = c.replace(/\s*bb-ico--(?:busy|calm)/g, '');
    node.setAttribute('class', c + (on ? ' bb-ico--busy' + (calm ? ' bb-ico--calm' : '') : ''));
  }

  BB.BlueIcon = { svg: svg, injectCss: injectCss, busy: busy };
})(typeof window !== 'undefined' ? window : global);
