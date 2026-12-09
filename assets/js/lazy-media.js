/* ZooVet — ЛР №12. Ліниве завантаження локального відео (Performance).
 * Файл assets/video/hero-video.mp4 важить ~5 МБ і розташований далеко нижче першого екрана.
 * Раніше <video autoplay> завантажував його одразу разом зі сторінкою (98 % ваги сторінки за Lighthouse).
 * Тепер у розмітці лише постер і data-src, а реальна адреса підставляється, коли відео
 * наближається до області перегляду (IntersectionObserver, запас 200 px).
 * prefers-reduced-motion: відео підвантажується, але не запускається автоматично — користувач тисне Play сам.
 */
(function () {
  'use strict';

  const videos = document.querySelectorAll('video[data-lazy-video]');
  if (!videos.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadVideo(video) {
    video.querySelectorAll('source[data-src]').forEach((source) => {
      source.src = source.dataset.src;
      source.removeAttribute('data-src');
    });
    video.removeAttribute('data-lazy-video');
    video.load();
    if (!reduceMotion) {
      // play() повертає Promise; браузер може відхилити автоплей — це не помилка для користувача
      video.play().catch(() => {});
    }
  }

  // Старі браузери без IntersectionObserver: просто завантажуємо одразу
  if (!('IntersectionObserver' in window)) {
    videos.forEach(loadVideo);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target); // кожне відео обробляється один раз — без зайвих слухачів
      loadVideo(entry.target);
    });
  }, { rootMargin: '200px 0px' });

  videos.forEach((video) => observer.observe(video));
})();
