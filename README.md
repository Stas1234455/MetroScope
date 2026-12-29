# MetroScope — рынок жилья Мельбурна

Многостраничный статический веб-сервис по дисциплине «WEB-дизайн». Цель — сравнить цены завершённых продаж в районах Мельбурна, проверить их связь с типом жилья и расстоянием, рассчитать ежемесячный платёж. Даты с 28.01.2016 по 17.03.2018. Все суммы в AUD. Автор проекта — С. А. Маракуца, группа 301.

![Обзор](docs/screens/index.jpg)

## Запуск без установки

Распаковать архив целиком. Открыть `index.html` в браузере. Для file:// собрана отдельная копия данных `js/portable.js`. В этом режиме браузеры могут ограничить перенос избранного между страницами. Для защиты предпочтителен HTTP.

В Windows достаточно запустить `START.bat` при установленном Node.js. В других системах — `node scripts/preview.cjs` или `python -m http.server 8173 --bind 127.0.0.1`, затем [открыть сайт локально](http://127.0.0.1:8173/). Веб-приложение полностью клиентское. Программа предварительного просмотра лишь отдаёт статические файлы. Никакой установки npm для просмотра не требуется.

## Материалы проекта

- [Исполняемый блокнот MetroScope.ipynb](MetroScope.ipynb) с результатами запуска. [Открыть Google Colab для импорта](https://colab.research.google.com/#fileId=upload) → Файл → Открыть блокнот → Загрузить → MetroScope.ipynb → Среда выполнения → Выполнить все. Данные скачиваются с Kaggle, при необходимости принимается исходный ZIP. Временная среда Colab создаёт MetroScope-data.zip.
- [Данные Tony Pino, Melbourne Housing Market, версия 27](https://www.kaggle.com/datasets/anthonypino/melbourne-housing-market). Источник автора — опубликованные результаты Domain. В отличие от наборов объявлений эта таблица содержит коды результатов торгов, районы, расстояния до центра и требуемый период.
- [Карта сайта](docs/structure.png) и её [исходник Graphviz](docs/structure.dot).
- [30 макетов](docs/wireframes) и [снимки всех страниц](docs/screens) на 320, 768 и 1280 пикселях.
- [Проверки интерфейса, доступности и данных](docs/tests/README.md). Сведения о средах и ограничениях приведены в протоколе.

## Структура проекта

| Папка или файл | Назначение |
| --- | --- |
| `blocks` | CSS-стили компонентов по методологии БЭМ |
| `data` | JSON-данные о ценах, районах и продажах |
| `docs` | Документация, макеты и скриншоты сайта |
| `fonts` | Локальные шрифты Manrope и Open Sans |
| `images` | Фотографии, логотип и иконки сайта |
| `js` | JavaScript: логика страниц и интерактивность |
| `scripts` | Скрипты подготовки данных, стилей и запуска |
| `tests` | Автоматические проверки сайта и данных |
| `vendor` | Сторонние библиотеки графиков и карты |
| `.gitignore` | Исключения файлов из системы Git |
| `LICENSE` | Лицензия MIT на исходный код проекта |
| `MetroScope.ipynb` | Блокнот Python: обработка данных Kaggle |
| `README.md` | Описание проекта, структура и запуск |
| `START.bat` | Запуск сайта в Windows |
| `style.css` | Общие стили и подключение CSS-модулей |

## Навигация

| Файл | Назначение |
| --- | --- |
| index.html | Показатели города, регионы и три лидирующих района |
| suburbs.html | Поиск, тип жилья, регион, сортировка и страницы по 12 карточек |
| suburb.html?name=Richmond | Квартальные медианы, пропуски, типы и близкие районы |
| objects.html | 2 500 продаж, фильтры, сравнение двух или трёх объектов, иллюстрации типов застройки |
| map.html | 1 951 точка, группировка, типы и выбор из списка |
| factors.html | Расстояние до центра, тип жилья и комнатность |
| compare.html | Сравнение двух районов, медианы и средние |
| mortgage.html | Аннуитет, проценты и цена квадратного метра |
| favorites.html | До пяти районов и выбранные объекты в localStorage |
| about.html | Методика, словарь, лицензии, разметка Schema.org Dataset |

![Карта продаж](docs/screens/action-map.jpg)

## Подготовка данных

1. В архиве Kaggle выбран Melbourne_housing_FULL.csv, 5 018 236 байт, 34 857 строк × 21 поле. Путь к CSV или архиву можно передать скрипту. Проверяется SHA-256 исходной версии. Сам CSV в Git не включён.
2. Исключены один полный дубль без цены и ещё 7 609 строк с отсутствующей ценой. Даты распознаны как день/месяц/год. Положительных цен 27 247.
3. Порог 99-го процентиля равен 3 400 540 AUD. Исключены 273 более дорогих наблюдения. Осталось 26 974 результата с ценой, медиана 865 000 AUD.
4. Для статистики продаж сохранены S, SP, SA (21 131 строка, медиана 852 000 AUD). PI и VB не подтверждают продажу. В агрегатах all сохранена серия по всем ценовым результатам. Неизвестный регион восстанавливается по району только при наличии однозначного соответствия. Сумма региональных численностей включает одну запись группы Unknown.
5. Группировка по кварталу, типу, району, региону, дистанции и комнатности предшествует отбору объектов. Нет цены в квартале — null, нулевая площадь не используется. Порог каталога — 10 подтверждённых продаж. Доступно 269 районов.
6. Воспроизводимый отбор 2 500 объектов с random_state=301. Полный адрес удалён, координаты округлены до 0,001°. Пропущенные координаты не восстанавливаются. Идентификатор равен номеру строки данных CSV, начиная с единицы.
7. Строгая сериализация без NaN в data/sales.json, suburbs.json, factors.json и regions.json. Обработка доступна как блокнот и скрипт.

```sh
python -m pip install pandas numpy
python scripts/prepare.py
python scripts/portable.py
python scripts/styles.py
```

Итоговые файлы уже включены. Скрипт portable.py обновляет только резерв для локального открытия. При запуске по HTTP страницы используют fetch() для нужных JSON. Для платёжной формулы S = цена − взнос, r = годовой процент / 1200, n = годы × 12. При r > 0 сумма платежа равна S × r / (1 − (1 + r)⁻ⁿ), при r = 0 она равна S / n. Округление денежных сумм — при выводе. Это учебная модель без банковских комиссий, налогов и страхования.

## Исходники и зависимости

Десять HTML5-страниц в корне. Папка blocks/ содержит 9 блоков Nested БЭМ с elements/ и modifiers/. Каждый элемент и модификатор вынесен в отдельный файл, style.css подключает все модули через @import. JavaScript в js/ построен из общего файла и сценариев страниц. В vendor/ лежат Chart.js 4.4.9 (MIT), Leaflet 1.9.4 (BSD-2-Clause), Leaflet.markercluster 1.5.3 (MIT) и обобщённая схема районов. В fonts/ локальные Manrope и Open Sans (SIL Open Font License), в images/ — фотографии, собственный знак и пиктограммы Lucide (лицензия в images/LUCIDE-LICENSE). Сторонние лицензии включены в соответствующие папки. Авторский код — [MIT](LICENSE).

## Данные и иллюстрации

Преобразованные данные Tony Pino предоставлены на условиях [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Коммерческое использование данных не предусмотрено. [Границы районов штата Виктория](https://github.com/tonywr71/GeoJson-Data/blob/master/suburb-2-vic.geojson) упрощены и обрезаны по области карты. Они иллюстрируют размещение точек и не заменяют кадастровый план.

Снимки из Wikimedia Commons уменьшены и переведены в WebP. Это примеры городской застройки, а не фотографии отдельных сделок.

- [Вид через реку Ярру на деловой центр Мельбурна](https://commons.wikimedia.org/wiki/File:Yarra_River_&_City_Skyline.jpg) — Donaldytong, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Файлы `city-*.webp`.
- [Набережная Ярры с видом на высотные здания](https://commons.wikimedia.org/wiki/File:Melbourne_skyline_2008.jpg) — Ari Bakker, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Файлы `river-*.webp`.
- [Жилые дома на Драммонд-стрит в Карлтоне](https://commons.wikimedia.org/wiki/File:Drummond_Street_Terraces,_Carlton,_Victoria_Australia_(4556911383).jpg) — Rexness, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Файлы `terrace-*.webp`.
- [Кирпичный фасад Gordon Apartments в центре Мельбурна](https://commons.wikimedia.org/wiki/File:Gordon_Apartments_Little_Bourke_Street.jpg) — HappyWaldo, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Файлы `brick-*.webp`.
- [Многоквартирный дом Melbourne Terrace Apartments](https://commons.wikimedia.org/wiki/File:Melbourne_Terrace_Apartments.jpg) — Created by Elekhh 2011, cropped by PastelLilac, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Файлы `flats-*.webp`.
- [Вечерний Мельбурн и огни на берегах Ярры](https://commons.wikimedia.org/wiki/File:Melbourne_skyline_at_night.jpg) — Reinis Traidas from Riga, Latvia, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Файлы `night-*.webp`.
- [Городская застройка Мельбурна у реки Ярры](https://commons.wikimedia.org/wiki/File:Melbourne_and_the_Yarra.jpg) — Hourann Bosci, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Файлы `skyline-*.webp`.

## Состояние публикации

Подготовлена локальная версия. Публичный репозиторий, GitHub Pages и общедоступный адрес Colab не создавались. Приведённые ниже **шаблоны** действуют только после публикации проекта с таким именем и веткой main.

- Репозиторий — `https://github.com/Stas1234455/MetroScope`
- GitHub Pages — `https://stas1234455.github.io/MetroScope/`
- Google Colab — `https://colab.research.google.com/github/Stas1234455/MetroScope/blob/main/MetroScope.ipynb`

В корне архива отдельно расположен MetroScope.bundle с полной историей. Для восстановления репозитория выполнить `git clone MetroScope.bundle MetroScope-Git`. Ветки объединены локально. Слияния через GitHub Pull Request и испытание опубликованной версии в Safari требуют отдельного выполнения. Перед сдачей следует проверить фактические ссылки и заменить этот раздел действующими адресами.

## Project links

- Repository: https://github.com/Stas1234455/MetroScope
- Website: https://stas1234455.github.io/MetroScope/
