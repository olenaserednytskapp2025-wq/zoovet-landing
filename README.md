# ZooVet — лендинг ветеринарної клініки

Адаптивний односторінковий сайт-візитка ветеринарної клініки «ZooVet» (м. Львів): калькулятор вартості операцій і вакцинації та форма зворотного зв’язку з клієнтською валідацією.
Проєкт створено в межах курсу «Технології веб-розробки та дизайну» (НУ «Львівська політехніка», кафедра САП), ЛР №4–10.

## Живе демо

- Vercel: https://zoovet-landing.vercel.app/
- GitHub Pages: https://olenaserednytskapp2025-wq.github.io/zoovet-landing/
- Netlify: https://zoovet-landing.netlify.app/

## Технології

- HTML5 (семантичні теги `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `form`, `label`)
- Tailwind CSS v4 (браузерний CDN `@tailwindcss/browser@4`, тема через `@theme`)
- Власний CSS (`assets/css/styles.css`): змінні `:root`, медіа, іконки станів полів форми
- JavaScript без бібліотек:
  - `assets/js/menu.js` — мобільне меню та dropdown «Послуги»;
  - `assets/js/validation.js` — валідація форми (RegEx), стани полів, модальне вікно успіху (ЛР №9);
  - `assets/js/plugins.js` — ініціалізація JS-плагінів (ЛР №10)
- JS-плагіни на чистому JS (без jQuery) через CDN jsDelivr (ЛР №10):
  - [Swiper.js v11](https://swiperjs.com/) — слайдер «Відгуки клієнтів»;
  - [Fancybox v5](https://fancyapps.com/fancybox/) — галерея клініки з переглядом на весь екран;
  - [Typed.js 2.0](https://mattboldt.com/demos/typed-js/) — ефект друку в заголовку Hero
- Інтеграції: YouTube-відео, Google Maps, інформер погоди weatherwidget.io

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

## Структура

```
index.html                 — сторінка лендингу
assets/css/styles.css      — змінні та допоміжні стилі
assets/js/menu.js          — меню та dropdown
assets/js/validation.js    — валідація форми зворотного зв’язку
assets/js/plugins.js       — Swiper, Fancybox, Typed.js (ЛР №10)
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
3. Потрібен інтернет: Tailwind і JS-плагіни підключено через CDN.

## Примітки

- Валідація лише клієнтська (UX). Якщо з’явиться сервер, він мусить перевіряти ті самі правила повторно.
- Фото тварин і лікарів — Unsplash, відео — YouTube, карта — Google Maps.

## Автор

Середницька О.А., ст. гр. ПП-23
