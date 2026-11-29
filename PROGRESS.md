# PROGRESS — BLUE-BUTTON NEXT 2.7.1 (ветка harvest-2.7.1)

Если работа прервалась: прочитать этот файл, затем продолжить с раздела «Дальше».

## Как устроена работа
- Репозиторий: `C:\Users\Administrator\Documents\sinia_knopka.io` (склонирован с GitHub, ветка `harvest-2.7.1`, main не трогаем).
- В репозитории был только бандл. Модуль PluginHarvest теперь лежит в `src/discovery/plugin_harvest.js`
  и вставляется в бандл командой:
  `node tools/splice_module.js blue_button_next_2_4_0_full_2.js src/discovery/plugin_harvest.js src/discovery/plugin_harvest.js`
- Все тесты: `bash tests/run_all.sh` (Git Bash: `"C:\Program Files\Git\bin\bash.exe" tests/run_all.sh`).
- ES5-проверка: `node tests/check_es5.js blue_button_next_2_4_0_full_2.js`
- Живой тест: Lampa Desktop запущена с `--remote-debugging-port=9222`; скрипт
  `scratchpad/serve_local.js` (CDP Fetch) подменяет загрузку бандла с github.io на локальный файл —
  список плагинов пользователя не меняется. Скрипты запросов: `scratchpad/q*.js` через `scratchpad/cdp.js`.
  (scratchpad = C:\TEMP\claude\cca31e69ee2ffb7e\61fae913-1394-4b1f-b707-5cca48408dc3\scratchpad)

## Сделано (проверено вживую в Lampa Desktop 1.8.0 / lampa.mx 3.4.8)
1. Проводка 2.7.0 на месте (destroyAll/refreshAdapters, ветка plugin_harvest, таймаут harv_*, bb9_harvest_on, HARVEST в диагностике).
2. Список плагинов: только video + onContextLauch + зарегистрированный компонент. Исключены
   blacklist_add (его onContextLauch переключает чёрный список карточки — 2.7.0 вызывал его при каждом поиске!),
   Lumio Онлайн (выключен по просьбе), IPTV/спорт/Community, adult. ZORIO (IPTV) и КиноБаза (каталог) — нет onContextLauch.
   UAFresh (UAKino ofresh, `uakino_online`) добавлен как «кнопочный» плагин (нет в Manifest).
3. Онлайн Мод: окно каждого балансера создаётся уже с этим балансером (Storage.get/field/cache подменены
   только на время конструктора). В 2.7.0 строки одного балансера попадали в окно другого.
4. Lampac (FilmUA `lampackinohub`, Cinema `cinema_online`): общий шлюз — окна стартуют по одному; пока окно
   стартует, чтение `online_last_balanser` возвращает нужный балансер (в Storage ничего не пишется).
   Подпись балансера — по фактическому выбранному в окне sort. Дубли балансеров отбрасываются.
5. Ошибки строк («Заблокировано правообладателем!») и пустые окна («Нет подключения к сети», accsdb) идут
   в причины, не в варианты. Нужен вход → статус AUTH_REQUIRED «Нужен вход в аккаунт <плагин>».
6. Настройки: ключи balanser/_choice/_filter/clarification_search восстанавливаются после поиска,
   после поздних записей (1,5 с) и при закрытии экрана. Проверено: storageChanged = {} после поиска.
7. Живые частичные результаты (source:partial) для фильмов; список перерисовывается раз в 1,5 с.
8. Кэш с harvest-строками не используется (окна закрыты). Дедуп по URL между источниками.
9. Фильм «Начало»: в общем списке BLUE-BUTTON 107 строк, 32 от плагинов. FilmUA[Eneyida] запущен из
   списка BLUE-BUTTON → реальное видео 1920x800 играет; Назад → экран BLUE-BUTTON, стрелки работают.
10. Сериал «Ведьмак»: Онлайн Мод [Filmix] сезоны 1–4 + 6 озвучек; FilmUA/Cinema/UAFresh тоже собраны.

## Решения (принятые без владельца)
- Работаю правкой бандла через splice (src/ нет в репо).
- Пользовательский `content_blacklist` содержит «Сердце зверя» (1263337) — вероятно, скрыт 2.7.0 через
  blacklist_add. НЕ трогаю (это настройка пользователя), сообщаю в отчёте.
- Тестовые записи моего первого прогона на 2.7.0 (ключ 27205 в online_last_balanser, online_mod_last_balanser,
  online_choice_eneyida, online_choice_cdnvideohub) удалены — их до теста не было.
- CDNVideoHub (и в Онлайн Мод, и в Cinema) сам отвечает «Не удалось извлечь ссылку» — проблема источника.

11. Сериал: сезон/озвучка из фильтра окна, номер серии Lampac из `.online-prestige__episode-number` — вживую ок
    (FilmUA/Cinema s4 e1..8 «Дубляж [Dragon Money Studio]», Онлайн Мод s1..s4).
12. «Ведьмак» через экран BLUE-BUTTON: Онлайн Мод → Сезон 1 → Серия 1 → «Онлайн Мод [Filmix]» → реальное видео
    s01e01 играет (720x405). Назад → BLUE-BUTTON, пульт `content`.
13. Retry: 15/15 старых окон уничтожены сразу, новый поиск без пересечений. Выход с экрана: окон 0, обёртки сняты.
14. Диагностика открывается комбинацией с пульта, раздел HARVEST: по плагину кол-во вариантов, причины пустых, пропущенные.
15. Тесты: tests/run_all.sh (ES5 бандла и модуля, самотест ES5-проверки, синхронность модуля, 19 юнит-тестов) — все проходят.
    Тест нашёл ошибку `\b` после кириллицы (VIEWED_RE и др.) — исправлено.

16. CHANGELOG.md, docs/PLUGIN_HARVEST.md.
17. Финальный живой прогон на последнем бандле: «Начало» — 32 варианта плагинов, реальное видео от FilmUA[Eneyida],
    UAFresh, Cinema[HDVB], Cinema[VK]; «Ведьмак» — папки встроенных + плагинов, Онлайн Мод[Filmix] s01e01 играет;
    storage без изменений; Назад → BLUE-BUTTON, пульт `content`.
18. Аудит Storage после перезапуска: ключей 27205/71912 нет, online_mod_balanser=kodik, blacklist не тронут.
19. Lampa запущена в обычном режиме (без --remote-debugging-port).

## Дальше
- Ждём владельца: посмотреть diff (`git diff main..harvest-2.7.1`), решить про публикацию.
- Побочный эффект живых тестов: реальные запуски видео добавили «Начало» и «Ведьмак» в историю/отметки просмотра Lampa
  (так делает сам плагин при воспроизведении).
