# ZooVet — лендинг ветеринарної клініки

Адаптивний односторінковий сайт-візитка ветеринарної клініки «ZooVet» (м. Львів) з калькулятором вартості операцій і вакцинації та онлайн-записом на прийом.
Проєкт створено в межах курсу «Технології веб-розробки та дизайну» (НУ «Львівська політехніка», кафедра САП), ЛР №4–8.

## Живе демо

- GitHub Pages: https://olenaserednytskapp2025-wq.github.io/zoovet-landing/
- Netlify: https://zoovet-landing.netlify.app/

## Технології

- HTML5 (семантичні теги `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- Tailwind CSS v4 (браузерний CDN `@tailwindcss/browser@4`, тема через `@theme`)
- Власний CSS (`custom-styles.css`): змінні `:root` для медіа, кадрування Hero, фокус
- JavaScript (`js/menu.js`): мобільне меню та dropdown «Послуги»
- Інтеграції: YouTube-відео, Google Maps, інформер погоди weatherwidget.io, Netlify Forms

## Структура

```
index.html          — сторінка лендингу
custom-styles.css   — змінні та допоміжні стилі
js/menu.js          — меню та dropdown
assets/icons/       — іконки послуг і favicon
assets/images/      — логотип і зображення Hero
assets/video/       — відео-талісман
```

## Запуск локально

1. Клонувати репозиторій:
   ```bash
   git clone https://github.com/olenaserednytskapp2025-wq/zoovet-landing.git
   ```
2. Відкрити папку у VS Code і запустити `index.html` через розширення Live Server
   (або просто відкрити файл у браузері).
3. Для стилів потрібен інтернет: Tailwind підключено через CDN.

## Примітки

- Форма запису працює через Netlify Forms (`data-netlify="true"`), тому заявки приймаються лише у версії на Netlify; на GitHub Pages форма відображається, але не надсилає дані.
- Фото тварин і лікарів — Unsplash, відео — YouTube, карта — Google Maps.

## Автор

Середницька О.А., ст. гр. ПП-23
