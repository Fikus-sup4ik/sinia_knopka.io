# PROGRESS — BLUE-BUTTON NEXT 2.7.1 (ветка harvest-2.7.1)

Если работа прервалась: прочитать этот файл, затем продолжить с раздела «Дальше».

## Как устроена работа
- Репозиторий: `C:\Users\Administrator\Documents\sinia_knopka.io` (склонирован с GitHub, ветка `harvest-2.7.1`, main не трогаем).
- В репозитории только бандл, `src/` нет. Модуль PluginHarvest правится в `src_harvest_2_7_1.js`
  и вставляется в бандл командой:
  `node tools/splice_module.js blue_button_next_2_4_0_full_2.js src/discovery/plugin_harvest.js src_harvest_2_7_1.js`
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

## Дальше
- [ ] Сериал: сезон/озвучка из фильтра окна, номер серии Lampac из `.online-prestige__episode-number` (код написан, проверить).
- [ ] Select.close-обёртка (ошибки 'onBack' от Lampac) — проверить.
- [ ] Ведьмак через экран BLUE-BUTTON + запуск серии Онлайн Мод [Filmix] вживую.
- [ ] Retry закрывает старые окна; закрытие экрана уничтожает окна (проверить вживую).
- [ ] Тесты (tests/run_all.sh нет — создать), CHANGELOG.md, docs, переместить модуль в src/discovery/.
- [ ] Вернуть Lampa без debug-порта, финальный коммит, отчёт.
