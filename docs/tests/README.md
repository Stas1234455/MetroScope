# Протокол от 24.12.2026

Сайт проверен локально по HTTP в подпапке /MetroScope/ с собственными копиями всех библиотек.

- check-*.json — 10 страниц × 5 ширин × 3 среды. Поле extra равно разности ширины документа и окна. Проверки проводились после загрузки JSON. В таблицах допустима локальная прокрутка.
- test-*.json — по 33 функциональные проверки. Некоторые содержат текст или числовой результат.
- chrome — Google Chrome for Testing Headless Shell 159.0.8154.112. firefox — Firefox 153.0. webkit — Playwright WebKit 26.5 для Linux. Запуска Safari для macOS/iOS не было.
- axe-*.json — нарушения по правилам axe-core 4.14.1 (wcag2a, wcag2aa, wcag21aa) при 1280 px. Пустой массив означает отсутствие автоматически выявленных нарушений.
- vsr.json — текстовый журнал виртуального диктора Guidepup 0.33.0 для формы ипотеки. Это проверка дерева доступности без озвучивания, не испытание VoiceOver или NVDA.
- vnu.json — проверка исходной разметки всех HTML в корне через Nu HTML Checker 26.12.22 (локальный движок валидатора W3C).
- lh-*.json — мобильная эмуляция Lighthouse 13.9.1 для четырёх страниц. Скорость зависит от машины и кэша. Отчёты получены в отдельных прогонах. Наиболее тяжёлая страница — карта.
- preprocessing.txt — журнал скрипта. offline.txt — открытие всех страниц через file: в Chrome.

## Повторение

Установить Python и Playwright, затем выполнить из корня проекта:

```sh
python -m pip install playwright
python -m playwright install chromium firefox webkit
npm install --prefix work axe-core@4.14.1
python tests/check.py chrome
python tests/check.py firefox
python tests/check.py webkit
python tests/actions.py chrome
python tests/actions.py firefox
python tests/actions.py webkit
```

При заданной переменной CHROME_PATH тест использует исполняемый файл Chrome for Testing. Иначе ключ chrome выбирает Chromium из Playwright. Для виртуального чтения после actions.py chrome установить модули jsdom и @guidepup/virtual-screen-reader и запустить node tests/vsr.cjs. Повторные результаты сохраняются в work/. Для проверки Safari открыть локальный проект на macOS и пройти сценарии test-webkit.json в Safari. Проверка публичного адреса возможна после публикации.
