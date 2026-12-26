// ==================== MODULE: src/ui/player_intro.js ====================

/*
 * How Lampa's built-in player opens
 * Strict ES5. One full-screen "stage" above the player: the film's picture, its title and what is
 * being started. When the video really has a frame, the stage dissolves and the cinema bars open.
 *   - magic button: the stage grows out of the button and stays during the whole search;
 *   - any other start of the built-in player (every plugin): the stage covers the black screen
 *     while the video loads. Next episodes, IPTV and trailers are not covered.
 * Only transform and opacity are animated on TVs; elsewhere the growing circle is a clip-path, so the
 * picture is already inside it. The stage never takes keys or clicks, except
 * its own buttons in the magic mode, and it always leaves: on error, on close, after MAX_WAIT_MS.
 * z-index 52: above the player (50), below Lampa's menus (55) and video ads (60).
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var MAX_WAIT_MS = 9000;   // a slow video: show the player's own loading indicator after this
  var MIN_SHOW_MS = 650;    // shorter would be a flash
  var OPEN_MS = 900;        // the opening itself (see the CSS)
  var stage = null;         // the only one: { el, card, magic, shownAt, leaving, timers }
  var hooked = false;

  function doc() { return root.document; }
  function esc(s) { return BB.Utils.escapeHtml(String(s === undefined || s === null ? '' : s)); }
  // auto (as the system and Lampa say) | full | calm | off
  function mode() { return String(BB.Storage.get('player_intro', 'auto')); }
  function lampaField(name) { try { return root.Lampa.Storage.field(name); } catch (e) { return undefined; } }

  // "Reduce motion" of the system and Lampa's own switches ("animation" off, "light version") mean no
  // movement. The user can still ask for it here: Windows often has its animations off for speed only.
  function isCalm() {
    var m = mode();
    if (m === 'full') return false;
    if (m === 'calm' || m === 'off') return true;
    try { if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
    return lampaField('animation') === false || lampaField('light_version') === true;
  }

  function canClip() {
    try { if (root.Lampa.Platform.tv()) return false; } catch (e) {}
    try { return !!(root.CSS && root.CSS.supports && root.CSS.supports('clip-path', 'circle(1px at 0px 0px)')); } catch (e2) { return false; }
  }

  function injectCss() {
    var d = doc();
    if (!d || d.getElementById('bb210-intro-css')) return;
    var OUT = 'cubic-bezier(.23,1,.32,1)', INOUT = 'cubic-bezier(.77,0,.175,1)';
    var css = [
      '.bbi{position:fixed;top:0;left:0;width:100%;height:100%;z-index:52;overflow:hidden;pointer-events:none;color:#fff;opacity:1;transition:opacity .18s ease}',
      '.bbi--gone,.bbi--under{opacity:0}',
      // the button grows into the screen
      '.bbi__iris{position:absolute;border-radius:50%;background:#0a0d14;transform:scale(.1);opacity:0;will-change:transform,opacity;transition:transform .56s ' + INOUT + ',opacity .12s ease}',
      '.bbi--on .bbi__iris{transform:scale(1);opacity:1}',
      '.bbi--plain .bbi__iris{display:none}',
      '.bbi__scene{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;background:#0a0d14;opacity:0;transform:scale(1.06);will-change:transform,opacity;transition:opacity .42s ' + OUT + ' .26s,transform .9s ' + OUT + ' .26s}',
      '.bbi--plain .bbi__scene{transition-delay:0s;transition-duration:.24s,.7s}',
      '.bbi--on .bbi__scene{opacity:1;transform:scale(1)}',
      '.bbi--clip .bbi__iris{display:none}',
      '.bbi--clip .bbi__scene{opacity:1;transform:none;will-change:clip-path,opacity;transition:clip-path .6s ' + INOUT + ' .12s}',
      '.bbi--clip .bbi__img{transform:scale(1.14);transition:opacity .3s ease,transform 1.1s ' + OUT + '}',
      '.bbi--clip.bbi--on .bbi__img{transform:scale(1)}',
      '.bbi__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s ease}',
      '.bbi__img--ready{opacity:1}',
      '.bbi__shade{position:absolute;top:0;left:0;width:100%;height:100%;background:linear-gradient(0deg,rgba(6,8,13,.94) 0%,rgba(6,8,13,.62) 38%,rgba(6,8,13,.34) 100%)}',
      '.bbi__bar{position:absolute;left:0;width:100%;height:11%;background:#000;will-change:transform;transition:transform .6s ' + OUT + ' .3s}',
      '.bbi__bar--t{top:0;transform:translateY(-100%)}',
      '.bbi__bar--b{bottom:0;transform:translateY(100%)}',
      '.bbi--on .bbi__bar{transform:translateY(0)}',
      '.bbi__body{position:absolute;left:6%;right:6%;bottom:17%;max-width:46em}',
      '.bbi__row{opacity:0;transform:translateY(1em);transition:opacity .36s ' + OUT + ',transform .5s ' + OUT + '}',
      '.bbi--on .bbi__row{opacity:1;transform:translateY(0)}',
      '.bbi--on .bbi__row:nth-child(1){transition-delay:.34s}.bbi--on .bbi__row:nth-child(2){transition-delay:.4s}.bbi--on .bbi__row:nth-child(3){transition-delay:.46s}.bbi--on .bbi__row:nth-child(4){transition-delay:.52s}',
      '.bbi--plain.bbi--on .bbi__row{transition-delay:.08s}',
      '.bbi__title{font-size:3em;font-weight:700;line-height:1.1;text-shadow:0 .05em .5em rgba(0,0,0,.5);max-height:2.2em;overflow:hidden}',
      '.bbi__pick{margin-top:.55em;font-size:1.35em;line-height:1.3;min-height:1.3em;color:#e8ecf4}',
      '.bbi__pick span{display:inline-block;transition:opacity .16s ease}',
      '.bbi__pick--swap span{opacity:0}',
      '.bbi__line{margin-top:.9em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}',
      '.bbi__line .bb-ico{width:1.5em;height:1.5em;margin-right:.6em;-webkit-flex-shrink:0;flex-shrink:0;color:#fff}',
      '.bbi__state{font-size:1.05em;color:#aab4c4;min-height:1.3em}',
      '.bbi__track{margin-top:.8em;height:.22em;width:22em;max-width:100%;border-radius:1em;background:rgba(255,255,255,.16);overflow:hidden}',
      '.bbi__fill{height:100%;width:100%;background:#4c8dff;transform:scaleX(.03);transform-origin:0 50%;transition:transform .5s ' + OUT + '}',
      '.bbi__acts{margin-top:1.5em;margin-left:-.1em;pointer-events:auto}',
      '.bbi__btn{display:inline-block;margin:0 .7em .5em 0;padding:.62em 1.25em;border-radius:.6em;background:rgba(255,255,255,.14);font-size:1.05em;font-weight:600;cursor:pointer;transition:background-color .15s ease,color .15s ease}',
      '.bbi__btn.focus{background:#fff;color:#0a0d14}',
      '@media (hover:hover) and (pointer:fine){.bbi__btn:hover{background:#fff;color:#0a0d14}}',
      '.bbi--starting .bbi__acts{visibility:hidden}',
      // the video is there: words leave first, the picture dissolves towards the viewer, the bars open
      '.bbi--open .bbi__row{opacity:0;transform:translateY(-.6em);transition:opacity .2s ' + OUT + ',transform .3s ' + OUT + ';transition-delay:0s!important}',
      '.bbi--open .bbi__iris{opacity:0;transition:none}',
      '.bbi--open .bbi__scene,.bbi--clip.bbi--open .bbi__scene{opacity:0;transform:scale(1.1);transition:opacity .6s ' + OUT + ' .1s,transform .8s ' + OUT + ' .1s}',
      '.bbi--open .bbi__bar{transition:transform .72s ' + INOUT + ' .16s}',
      '.bbi--open .bbi__bar--t{transform:translateY(-101%)}',
      '.bbi--open .bbi__bar--b{transform:translateY(101%)}',
      // no movement: the same steps as plain fades
      '.bbi--calm .bbi__iris,.bbi--calm .bbi__bar{display:none}',
      '.bbi--calm .bbi__scene,.bbi--calm .bbi__row,.bbi--calm.bbi--open .bbi__scene,.bbi--calm.bbi--open .bbi__row{transform:none;transition:opacity .25s ease;transition-delay:0s!important}',
      '@media (max-width:640px){.bbi__body{bottom:14%}.bbi__title{font-size:2em}.bbi__pick{font-size:1.15em}.bbi__bar{height:8%}.bbi__btn{padding:1.5em 1.5em}}'
    ].join('\n');
    var st = d.createElement('style');
    st.id = 'bb210-intro-css';
    st.appendChild(d.createTextNode(css));
    (d.head || d.documentElement).appendChild(st);
  }

  // The picture the film card shows right now is already in memory: no black pause
  function pagePicture(card) {
    try {
      var file = /[^\/]+$/.exec(String(card.backdrop_path || ''));
      var list = doc().querySelectorAll('.full-start__background');
      for (var i = list.length - 1; i >= 0 && file; i--) if (list[i].src && list[i].src.indexOf(file[0]) !== -1 && list[i].naturalWidth) return list[i].src;
    } catch (e) {}
    return '';
  }

  function pictures(card) {
    var out = [];
    function add(path, size) {
      if (!path) return;
      if (/^(?:https?:)?\/\//i.test(path)) { out.push(path); return; }
      if (path.charAt(0) !== '/') return;
      try { out.push(root.Lampa.TMDB.image('t/p/' + size + path)); } catch (e) { out.push('https://image.tmdb.org/t/p/' + size + path); }
    }
    card = card || {};
    add(pagePicture(card));
    add(card.backdrop_path, 'w1280');
    add(card.background_image, 'w1280');
    add(card.poster_path, 'w780');
    add(card.img, 'w780');
    return out;
  }

  function loadPicture(st, list) {
    var img = st.el.querySelector('.bbi__img');
    var n = 0;
    function ready() { img.className = 'bbi__img bbi__img--ready'; }
    img.onload = ready;
    img.onerror = function () { if (list[++n]) img.src = list[n]; };
    if (list[0]) img.src = list[0];
    if (img.complete && img.naturalWidth) ready();
  }

  function originOf(el) {
    try {
      var node = el && el.jquery ? el[0] : el;
      var r = node && node.getBoundingClientRect();
      if (r && r.width) return { x: r.left + Math.min(r.width / 2, r.height / 2), y: r.top + r.height / 2 };
    } catch (e) {}
    return { x: root.innerWidth / 2, y: root.innerHeight / 2 };
  }

  function remove(st) {
    if (!st) return;
    clearInterval(st.watch);
    clearTimeout(st.cap);
    clearTimeout(st.openT);
    if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
    if (stage === st) stage = null;
  }

  /* opts: { card, title, magic, origin (element) } */
  function show(opts) {
    var d = doc();
    if (!d || !d.body) return null;
    injectCss();
    BB.BlueIcon.injectCss();
    remove(stage);
    var o = opts || {}, card = o.card || {};
    var el = d.createElement('div');
    var calm = isCalm(), clip = !!o.magic && !calm && canClip(), clipTo = '';
    el.className = 'bbi' + (o.magic ? ' bbi--magic' : ' bbi--plain') + (calm ? ' bbi--calm' : '') + (clip ? ' bbi--clip' : '');
    el.innerHTML =
      '<div class="bbi__iris"></div>' +
      '<div class="bbi__scene"><img class="bbi__img" alt=""/><div class="bbi__shade"></div></div>' +
      '<div class="bbi__bar bbi__bar--t"></div><div class="bbi__bar bbi__bar--b"></div>' +
      '<div class="bbi__body">' +
        '<div class="bbi__row bbi__title">' + esc(o.title || card.title || card.name || '') + '</div>' +
        '<div class="bbi__row bbi__pick"><span></span></div>' +
        (o.magic ? '<div class="bbi__row"><div class="bbi__line">' + BB.BlueIcon.svg('bb-ico--busy' + (calm ? ' bb-ico--calm' : '')) + '<div class="bbi__state"></div></div><div class="bbi__track"><div class="bbi__fill"></div></div></div><div class="bbi__row bbi__acts"></div>' : '') +
      '</div>';
    if (o.magic) {
      var at = originOf(o.origin), iris = el.querySelector('.bbi__iris');
      var far = Math.sqrt(Math.pow(Math.max(at.x, root.innerWidth - at.x), 2) + Math.pow(Math.max(at.y, root.innerHeight - at.y), 2));
      var size = Math.ceil(far * 2);
      iris.style.width = iris.style.height = size + 'px';
      iris.style.left = Math.round(at.x - size / 2) + 'px';
      iris.style.top = Math.round(at.y - size / 2) + 'px';
      iris.style.transform = 'scale(' + Math.max(0.01, 36 / size) + ')';
      if (clip) {
        var c = ' at ' + Math.round(at.x) + 'px ' + Math.round(at.y) + 'px)';
        el.querySelector('.bbi__scene').style.clipPath = 'circle(0px' + c;
        clipTo = 'circle(' + Math.ceil(far) + 'px' + c;
      }
    }
    d.body.appendChild(el);
    var st = { el: el, magic: !!o.magic, shownAt: Date.now(), leaving: false, pick: '' };
    stage = st;
    loadPicture(st, pictures(card));
    el.offsetWidth; // the start state must be laid out before the class changes it
    if (o.magic) el.querySelector('.bbi__iris').style.transform = '';
    if (clip) el.querySelector('.bbi__scene').style.clipPath = clipTo;
    el.className += ' bbi--on';
    // a window of Lampa (18+, a disclaimer) has the same level as the player: the stage steps aside
    st.watch = setInterval(function () {
      var m = d.querySelector('.modal');
      toggle(el, 'bbi--under', !!(m && m.offsetWidth));
    }, 200);
    return st;
  }

  function toggle(el, cls, on) {
    var has = (' ' + el.className + ' ').indexOf(' ' + cls + ' ') !== -1;
    if (on && !has) el.className += ' ' + cls;
    else if (!on && has) el.className = (' ' + el.className + ' ').replace(' ' + cls + ' ', ' ').replace(/^\s+|\s+$/g, '');
  }

  function setPick(text) {
    var st = stage;
    if (!st || st.leaving || st.pick === text) return;
    var box = st.el.querySelector('.bbi__pick'), span = box.firstChild;
    var first = !st.pick;
    st.pick = text;
    if (first) { span.textContent = text; return; }
    toggle(box, 'bbi__pick--swap', true);
    clearTimeout(st.swapT);
    st.swapT = setTimeout(function () { span.textContent = st.pick; toggle(box, 'bbi__pick--swap', false); }, 170);
  }
  function setState(text, part) {
    if (!stage || !stage.magic) return;
    stage.el.querySelector('.bbi__state').textContent = text;
    if (part !== undefined) stage.el.querySelector('.bbi__fill').style.transform = 'scaleX(' + Math.max(0.03, Math.min(1, part)).toFixed(3) + ')';
  }
  function setStarting(on) { if (stage) toggle(stage.el, 'bbi--starting', on); }

  // The film is on the screen: open the curtain
  function open() {
    var st = stage;
    if (!st || st.leaving || st.openT) return;
    st.openT = setTimeout(function () {
      if (st.leaving) return;
      st.leaving = true;
      toggle(st.el, 'bbi--open', true);
      setTimeout(function () { remove(st); }, OPEN_MS + 60);
    }, Math.max(0, MIN_SHOW_MS - (Date.now() - st.shownAt)));
  }

  // Nothing to open (cancelled, error, player closed): leave at once
  function close() {
    var st = stage;
    if (!st || st.gone) return;
    st.leaving = st.gone = true;
    toggle(st.el, 'bbi--gone', true);
    setTimeout(function () { remove(st); }, 200);
  }

  function isMagic() { return !!(stage && stage.magic); }

  // ------------------------------------------------------------------ every start of the player
  function onStart(data) {
    if (isMagic()) return; // the magic button already shows the stage and rules it
    if (mode() === 'off' || !data) return;
    if (data.iptv || data.tv || data.continue_play || /youtu\.?be/i.test(String(data.url || ''))) return;
    var card = data.card;
    if (!card) { try { var a = root.Lampa.Activity.active(); card = a && (a.movie || a.card); } catch (e) {} }
    if (!card || !pictures(card).length) return;
    var st = show({ card: card });
    if (!st) return;
    var t = String(data.title || '').replace(/<[^>]*>/g, '').trim();
    if (t && t !== (card.title || card.name)) setPick(t);
    st.cap = setTimeout(function () { if (stage === st) open(); }, MAX_WAIT_MS);
  }

  function hook() {
    var Lm = root.Lampa;
    if (hooked || !Lm || !Lm.Player || !Lm.Player.listener || !Lm.PlayerVideo || !Lm.PlayerVideo.listener) return;
    hooked = true;
    function ready() { if (stage && !stage.magic) open(); }
    Lm.Player.listener.follow('start', function (data) { try { onStart(data); } catch (e) { close(); } });
    Lm.Player.listener.follow('destroy', function () { if (stage && !stage.magic) close(); });
    Lm.PlayerVideo.listener.follow('canplay', ready);
    Lm.PlayerVideo.listener.follow('timeupdate', function (e) { if (e && e.current > 0) ready(); });
    Lm.PlayerVideo.listener.follow('error', function (e) { if (stage && !stage.magic && e && e.fatal) close(); });
  }

  BB.PlayerIntro = {
    hook: hook,
    show: show,
    open: open,
    close: close,
    setPick: setPick,
    setState: setState,
    setStarting: setStarting,
    element: function () { return stage && stage.el; },
    calm: isCalm,
    injectCss: injectCss
  };
})(typeof window !== 'undefined' ? window : global);


