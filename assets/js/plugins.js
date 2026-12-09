/* ZooVet — ЛР №10. Ініціалізація JS-плагінів, підключених через CDN:
 *   Swiper.js v11  — слайдер «Відгуки клієнтів» (#reviews)
 *   Fancybox v5    — галерея клініки (#gallery)
 *   Typed.js 2.0   — ефект друку в заголовку Hero
 * Усі три бібліотеки написані на чистому JS і не потребують jQuery.
 * Код обгорнуто в DOMContentLoaded: плагіни шукають елементи в DOM, тож розмітка має бути вже розібрана.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Користувач просив систему зменшити анімацію — вимикаємо автоплей і друк тексту.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Swiper.js: відгуки клієнтів ---------- */
  if (typeof Swiper !== 'undefined' && document.querySelector('.reviews-swiper')) {
    new Swiper('.reviews-swiper', {
      loop: true,                 // після останнього відгуку — знову перший
      speed: 600,                 // тривалість анімації переходу, мс
      spaceBetween: 24,
      grabCursor: true,           // курсор-«рука»: видно, що картки можна тягнути
      watchSlidesProgress: true,
      autoplay: reduceMotion ? false : {
        delay: 3500,              // пауза між перемиканнями, мс
        disableOnInteraction: false,
        pauseOnMouseEnter: true   // зупинка, поки курсор над карткою (можна дочитати відгук)
      },
      keyboard: { enabled: true, onlyInViewport: true }, // стрілки ← → на клавіатурі
      pagination: {
        el: '.reviews-pagination',
        clickable: true
      },
      navigation: {
        prevEl: '.reviews-prev',
        nextEl: '.reviews-next'
      },
      a11y: {
        prevSlideMessage: 'Попередній відгук',
        nextSlideMessage: 'Наступний відгук',
        paginationBulletMessage: 'Перейти до відгуку {{index}}',
        slideLabelMessage: 'Відгук {{index}} з {{slidesLength}}'
      },
      // mobile-first: базово 1 картка, далі — за шириною вікна
      slidesPerView: 1,
      breakpoints: {
        320: { slidesPerView: 1, spaceBetween: 16 },
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
      }
    });
  }

  /* ---------- 2. Fancybox v5: галерея клініки ---------- */
  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind('[data-fancybox="clinic-gallery"]', {
      Carousel: {
        transition: 'fade'       // плавне згасання між фото замість зсуву
      },
      Images: {
        zoom: true,              // анімація «виростання» з мініатюри
        Panzoom: { maxScale: 3 } // збільшення до 300 %
      },
      Thumbs: { type: 'classic' },
      Toolbar: {
        display: {
          left: ['infobar'],
          middle: [],
          right: ['zoomIn', 'zoomOut', 'slideshow', 'fullscreen', 'thumbs', 'close']
        }
      },
      l10n: {
        CLOSE: 'Закрити',
        NEXT: 'Наступне фото',
        PREV: 'Попереднє фото',
        ZOOMIN: 'Збільшити',
        ZOOMOUT: 'Зменшити',
        TOGGLE_ZOOM: 'Змінити масштаб',
        TOGGLE_THUMBS: 'Показати мініатюри',
        TOGGLE_SLIDESHOW: 'Слайд-шоу',
        TOGGLE_FULLSCREEN: 'На весь екран',
        IMAGE_ERROR: 'Зображення не знайдено',
        MODAL: 'Закрити вікно можна клавішею Esc'
      }
    });
  }

  /* ---------- 3. Typed.js: ефект друку в Hero ---------- */
  if (typeof Typed !== 'undefined' && document.getElementById('typed-text') && !reduceMotion) {
    new Typed('#typed-text', {
      strings: ['вашого котика', 'вашого песика', 'вашого улюбленця'],
      typeSpeed: 50,   // мс на символ під час друку
      backSpeed: 30,   // мс на символ під час стирання
      backDelay: 1800, // пауза перед стиранням готового рядка
      startDelay: 400,
      loop: true,
      smartBackspace: true // стирає лише різну частину («вашого» лишається)
    });
  }
});
