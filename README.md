# ZooVet — лендинг ветеринарної клініки

Адаптивний односторінковий сайт-візитка ветеринарної клініки «ZooVet» (м. Львів): калькулятор вартості операцій і вакцинації та форма зворотного зв’язку з клієнтською валідацією.
Проєкт створено в межах курсу «Технології веб-розробки та дизайну» (НУ «Львівська політехніка», кафедра САП), ЛР №4–12.

## Живе демо

- Vercel: https://zoovet-landing.vercel.app/
- GitHub Pages: https://olenaserednytskapp2025-wq.github.io/zoovet-landing/
- Netlify: https://zoovet-landing.netlify.app/

## Технології

- HTML5 (семантичні теги `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `form`, `label`)
- Tailwind CSS v4: тема в `src/tailwind.css` (`@theme`), зібраний статичний файл `assets/css/tailwind.css` (ЛР №12; до ЛР №11 — браузерний CDN `@tailwindcss/browser@4`)
- Власний CSS (`assets/css/styles.css`): змінні `:root`, медіа, іконки станів полів форми
- JavaScript без бібліотек:
  - `assets/js/menu.js` — мобільне меню та dropdown «Послуги»;
  - `assets/js/validation.js` — валідація форми (RegEx), стани полів, модальне вікно успіху (ЛР №9);
  - `assets/js/plugins.js` — ініціалізація JS-плагінів (ЛР №10);
  - `assets/js/widget.js` — інтерактивний калькулятор вартості з обробкою edge cases (ЛР №11);
  - `assets/js/lazy-media.js` — ліниве завантаження відео (ЛР №12);
  - `assets/js/weather.js` — інформер погоди на Open-Meteo API (ЛР №12)
- JS-плагіни на чистому JS (без jQuery) через CDN jsDelivr (ЛР №10):
  - [Swiper.js v11](https://swiperjs.com/) — слайдер «Відгуки клієнтів»;
  - [Fancybox v5](https://fancyapps.com/fancybox/) — галерея клініки з переглядом на весь екран;
  - [Typed.js 2.0](https://mattboldt.com/demos/typed-js/) — ефект друку в заголовку Hero
- Інтеграції: YouTube-відео, Google Maps, погода Open-Meteo (до ЛР №12 — weatherwidget.io)
- CI/CD: GitHub Actions (`.github/workflows/deploy.yml`) + Vercel

## Форма зворотного зв’язку (ЛР №9)

| Поле | Тип | Правило |
|---|---|---|
| Ім’я (`username`) | text | обов’язкове, 2–50 символів: літери, пробіл, дефіс, апостроф |
| Email (`email`) | email | обов’язкове, `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/` |
| Телефон (`phone`) | tel | обов’язкове, `/^\+380\d{9}$/` |
| Тема (`topic`) | select | необов’язкове |
| Повідомлення (`message`) | textarea | обов’язкове, 10–1000 символів |
| Згода (`agreement`) | checkbox | обов’язкова |

- Помилки з’являються під полем після першої взаємодії (`blur`) і оновлюються під час введення (`input`); `submit` перевіряє всі поля.
- Стани: normal / focus / error (червона рамка, «!») / success (зелена рамка, «✓»); `aria-invalid`, `aria-describedby`, `aria-live`.
- Номер `0501234567` або `+380 (50) 123-45-67` автоматично приводиться до `+380501234567` з підказкою під полем.
- Бекенду немає: після успішної перевірки показується модальне вікно (Esc, клік по фону, кнопка «Закрити»), а форма очищується.

## Інтерактивні компоненти (ЛР №10)

| Компонент | Секція | Налаштування |
|---|---|---|
| Swiper.js v11 | `#reviews`, 6 відгуків | `loop`, autoplay 3,5 с з паузою при наведенні, стрілки, клікабельна пагінація, клавіатура, брейкпоінти 1 / 2 / 3 слайди (320 / 768 / 1024 px), українські підписи a11y |
| Fancybox v5 | `#gallery`, 5 фото | один альбом `data-fancybox="clinic-gallery"`, підписи `data-caption`, перехід `fade`, зум до 300 %, мініатюри, слайд-шоу, свайп на смартфоні |
| Typed.js | Hero, `#typed-text` | 3 рядки, `typeSpeed: 50`, `backSpeed: 30`, `loop: true`; скрінрідер читає статичний заголовок |

- CSS плагінів підключено в `<head>` (без FOUC), JS — перед `</body>`, ініціалізація — у `DOMContentLoaded`.
- За `prefers-reduced-motion: reduce` автоплей слайдера і друк тексту вимикаються.
- У галереї використано 3D-талісман ZooVet з ЛР №3, у картках відгуків — іконки послуг проєкту.

## Інтерактивний віджет «Калькулятор вартості» (ЛР №11)

Секція `#calculator`, логіка — `assets/js/widget.js` (Vanilla JS, замикання IIFE, без глобальних змінних).
Сума перераховується миттєво (`input` / `change`), без кнопки «Розрахувати».

| Параметр | Елемент | Значення | Вплив на ціну |
|---|---|---|---|
| Послуга | `select#service-type` (групи `optgroup`) | вакцинація 450, огляд 350, чистка зубів 1200; **хірургія**: стерилізація 1800, ушивання рани 900, операція на очах 2200, видалення пухлини 2600, порожнинна 4200, ортопедія 5500 | базова ціна, ₴ |
| Тварина | `radio` `#pet-cat`, `#pet-dog` | кіт / собака | ×1 / ×1,2 |
| Вага | `input#pet-weight` (number, 0,5–80, крок 0,1) | кг | до 5 кг ×1; 5–15 ×1,15; 15–30 ×1,3; понад 30 ×1,5 |
| Аналіз крові | `checkbox#opt-blood` | так / ні | +450 ₴ |
| Чипування | `checkbox#opt-chip` | так / ні | +350 ₴ |
| Виклик додому | `checkbox#opt-home` | так / ні | +600 ₴ |
| Стаціонар після операції | `checkbox#opt-stay` | так / ні | +800 ₴ |
| Захисний комір / попона | `checkbox#opt-cone` | так / ні | +250 ₴ |

`total = округлення_до_10(база × kТварини × kВаги) + додаткові послуги`. Приклад: операція, собака 20 кг, аналіз крові → 1800 × 1,2 × 1,3 = 2810 + 450 = **3 260 ₴**.

- Захист у 3 рівні: HTML5 (`min`, `max`, `step`, `required`) → JS (`parseFloat`, `Number.isFinite`, межі, округлення до 0,1, перевірка значень `select`/`radio`) → безпечний вивід (`textContent`, `createElement`, без `innerHTML`).
- Порожнє поле, 0, від'ємні, надвеликі значення, `1e309`, `--5` — повідомлення під полем, сума «—», кнопка запису вимкнена. NaN / Infinity / undefined на екран не потрапляють.
- Якщо розмітки віджета немає, скрипт пише попередження в консоль і не ламає решту сторінки.
- Кнопка «Записатися з цим розрахунком» заповнює тему та повідомлення форми ЛР №9 (захист від подвійного кліку).

## Аудит, оптимізація та CI/CD (ЛР №12)

[![CI/CD Production Deploy](https://github.com/olenaserednytskapp2025-wq/zoovet-landing/actions/workflows/deploy.yml/badge.svg)](https://github.com/olenaserednytskapp2025-wq/zoovet-landing/actions/workflows/deploy.yml)

Аудит: Google Lighthouse (PageSpeed Insights, Mobile, Navigation). Що змінено:

| Напрям | Зміна |
|---|---|
| Performance | Tailwind CDN-компілятор (59 КіБ JS, блокував рендеринг) → статичний ``assets/css/tailwind.css``; шрифт Inter і CSS плагінів — без блокування (``media="print" onload``); усі скрипти з ``defer`` |
| Performance | відео 5 МБ — ліниве (``preload="none"``, постер WebP, IntersectionObserver); логотип 51 КіБ PNG → 9,5 КіБ WebP (``<picture>``); значок галереї 21 КіБ → 1,4 КіБ; ``srcset``/``sizes`` для фото Unsplash |
| Accessibility | зони дотику крапок слайдера 10 px → 44×44 px; ``role="group"`` Swiper перенесено з ``<article>`` на обгортку; субтитри ``<track kind="captions">`` для відео |
| Best Practices | weatherwidget.io (помилки CORS у консолі, Angular 1.5.8) → власний віджет на Open-Meteo API; заголовки безпеки й кешування у ``vercel.json`` |
| SEO | ``canonical``, Open Graph, Twitter Card, ``theme-color``, ``robots.txt``, ``sitemap.xml`` |

### CI/CD

Кожен ``git push`` у ``main`` запускає GitHub Actions:

1. **Build & quality checks** — збірка Tailwind CSS (``@tailwindcss/cli``), HTMLHint, Lighthouse CI (``lighthouserc.json``, поріг 90).
2. **Deploy to Vercel** — ``vercel pull`` + ``vercel deploy --prod`` (потрібен секрет ``VERCEL_TOKEN``: Vercel → Account Settings → Tokens; GitHub → Settings → Secrets and variables → Actions). Без секрету продакшн оновлює Git-інтеграція Vercel.

Перезібрати CSS локально (потрібен Node.js):

```bash
npx @tailwindcss/cli@4 -i ./src/tailwind.css -o ./assets/css/tailwind.css --minify
```

## Головна сторінка та анімації

- **Hero — повноширинний фото-банер** (`<picture>`: вертикальне кадрування на смартфоні, широке на комп'ютері), градієнтне затемнення для контрасту тексту, ефект Ken Burns, «плаваюча» картка й лапки, стрілка прокрутки.
- **Лічильники переваг** (12+ років, 5 800+ пацієнтів, 1 300+ операцій) рахують від 0 при появі на екрані.
- **Хірургія: ціни та розрахунок** (`#surgery-prices`) — 6 операцій; кнопка «Розрахувати» (`data-calc-service`) одразу обирає операцію в калькуляторі й підсвічує його.
- **Як проходить візит** — 4 кроки з фото клініки; **Наші пацієнти** — нескінченна стрічка фото (CSS-анімація, пауза при наведенні); **FAQ** — акордеон `<details>`.
- Поява блоків при прокрутці (`assets/js/animations.js`, IntersectionObserver, лише `opacity`/`transform` — без зсуву макета). За `prefers-reduced-motion` усі декоративні анімації вимикаються.

## Структура

```
index.html                 — сторінка лендингу
assets/css/tailwind.css    — зібраний Tailwind CSS (ЛР №12)
assets/css/styles.css      — змінні та допоміжні стилі
src/tailwind.css           — вхідний файл Tailwind: тема @theme
assets/js/menu.js          — меню та dropdown
assets/js/validation.js    — валідація форми зворотного зв’язку
assets/js/plugins.js       — Swiper, Fancybox, Typed.js (ЛР №10)
assets/js/widget.js        — калькулятор вартості (ЛР №11)
assets/js/lazy-media.js    — ліниве відео (ЛР №12)
assets/js/weather.js       — погода Open-Meteo (ЛР №12)
assets/js/theme.js         — перемикач світлої/темної теми
assets/js/animations.js    — поява блоків і лічильники
.github/workflows/deploy.yml — CI/CD-конвеєр (ЛР №12)
lighthouserc.json          — пороги Lighthouse CI
vercel.json                — кешування та заголовки безпеки
robots.txt, sitemap.xml    — SEO
assets/icons/              — іконки послуг і favicon
assets/images/             — логотип і зображення Hero
assets/video/              — відео-талісман
```

## Запуск локально

1. Клонувати репозиторій:
   ```bash
   git clone https://github.com/olenaserednytskapp2025-wq/zoovet-landing.git
   ```
2. Відкрити папку у VS Code і запустити `index.html` через розширення Live Server
   (або просто відкрити файл у браузері).
3. Потрібен інтернет: шрифт, JS-плагіни та фото підключено через CDN.

## Примітки

- Валідація лише клієнтська (UX). Якщо з’явиться сервер, він мусить перевіряти ті самі правила повторно.
- Фото тварин і лікарів — Unsplash, відео — YouTube, карта — Google Maps.

## Автор

Середницька О.А., ст. гр. ПП-23
