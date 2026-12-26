// ==================== MODULE: src/magic/index.js ====================

/*
 * MAGIC BUTTON — start of the plugin. Strict ES5.
 * The search and the sources belong to BLUE-BUTTON NEXT (window.BB8). It is loaded from here when it is
 * not installed. The modules above are run only when BLUE-BUTTON is ready, in whatever order the two
 * scripts came. BLUE-BUTTON NEXT 2.10.x still has this button inside: then nothing is done here.
 */
var BLUE = 'https://fikus-sup4ik.github.io/sinia_knopka.io/blue_button';
var WAIT_MS = 60000;

function installed(re) {
  var list = [];
  try { list = window.Lampa.Storage.get('plugins', '[]') || []; } catch (e) {}
  for (var i = 0; i < list.length; i++) {
    var p = list[i], url = typeof p === 'string' ? p : p && p.url;
    if (url && re.test(url) && (typeof p === 'string' || Number(p.status) !== 0)) return true;
  }
  return false;
}

function loadBlue() {
  if (window.plugin_blue_button_next_loaded || installed(/sinia_knopka\.io\/blue_button/)) return; // Lampa loads it itself
  var s = document.createElement('script');
  s.async = true;
  s.src = BLUE;
  document.body.appendChild(s);
}

function fits(version) {
  var v = String(version || '').split('.');
  return Number(v[0]) > 2 || (Number(v[0]) === 2 && Number(v[1]) >= 10);
}

function registerSettings(BB) {
  var api = window.Lampa.SettingsApi;
  if (!api) return;
  var ID = 'magic_button', P = BB.STORAGE_PREFIX; // the same names as in 2.10.0: the choice of the user stays
  function ui(ru, uk) { return BB.I18n.getLang() === 'uk' ? uk : ru; }
  api.addComponent({
    component: ID,
    name: ui('Смотреть сразу', 'Дивитися одразу'),
    icon: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.2 20.9 14.7 10.4l-1.6-1.6L2.6 19.3a1.13 1.13 0 0 0 1.6 1.6Z" fill="currentColor"/><path d="M17.2 2.2l1.15 3.25L21.6 6.6l-3.25 1.15L17.2 11l-1.15-3.25L12.8 6.6l3.25-1.15L17.2 2.2Z" fill="currentColor"/></svg>'
  });
  api.addParam({
    component: ID,
    param: { name: P + 'magic_on', type: 'trigger', default: true },
    field: { name: ui('Показывать на карточке фильма', 'Показувати на картці фільму'), description: ui('Одно нажатие: сама выбирает лучшую озвучку и популярный источник и открывает плеер', 'Одне натискання: сама обирає найкраще озвучення й популярне джерело та відкриває плеєр') }
  });
  api.addParam({
    component: ID,
    param: { name: P + 'magic_prefetch', type: 'trigger', default: true },
    field: { name: ui('Готовить видео заранее', 'Готувати відео заздалегідь'), description: ui('Поиск начинается, как только открыта карточка фильма, поэтому кнопка срабатывает почти сразу. Выключите, если интернет платный или устройство слабое.', 'Пошук починається, щойно відкрито картку фільму, тому кнопка спрацьовує майже одразу. Вимкніть, якщо інтернет платний або пристрій слабкий.') }
  });
  api.addParam({
    component: ID,
    param: { name: P + 'player_intro', type: 'select', values: { auto: ui('Как в системе', 'Як у системі'), full: ui('Полная', 'Повна'), calm: ui('Спокойная, без движения', 'Спокійна, без руху'), off: ui('Выключена', 'Вимкнена') }, default: 'auto' },
    field: { name: ui('Анимация открытия плеера', 'Анімація відкриття плеєра'), description: ui('Для встроенного плеера Lampa, из любого плагина. Если в Windows выключены эффекты анимации, выберите «Полная».', 'Для вбудованого плеєра Lampa, з будь-якого плагіна. Якщо у Windows вимкнено ефекти анімації, оберіть «Повна».') }
  });
}

// true: done or not needed; false: BLUE-BUTTON is not ready yet
function install() {
  var BB = window.BB8;
  if (!BB || !BB.SearchEngine || !BB.PlayerManager || !BB.getBootState || !BB.getBootState().button) return false;
  if (BB.MagicPlay) return true;
  if (!fits(BB.VERSION)) {
    if (window.Lampa.Noty) window.Lampa.Noty.show('BLUE-BUTTON NEXT ' + BB.VERSION + ': потрібна версія 2.10 або новіша');
    return true;
  }
  modules();
  BB.MagicPlay.attach();
  try { registerSettings(BB); } catch (e) {}
  return true;
}

window.magic_button = { version: VERSION, modules: modules, _fits: fits };

if (window.Lampa && typeof document !== 'undefined') {
  try { loadBlue(); } catch (e) {}
  var until = Date.now() + WAIT_MS;
  (function wait() {
    var done = false;
    try { done = install(); } catch (e) { done = true; if (window.console) console.log('MAGIC BUTTON', e); }
    if (!done && Date.now() < until) setTimeout(wait, 150);
  })();
}
