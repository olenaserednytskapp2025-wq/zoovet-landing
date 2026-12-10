/* ZooVet — анімації інтерфейсу (Vanilla JS, IntersectionObserver).
 * 1) .reveal — плавна поява блоків під час прокрутки (opacity + transform, без зсуву макета → CLS = 0);
 * 2) [data-count] — лічильники в блоці переваг рахують від 0 до фінального числа, коли з'являються на екрані.
 * Без JavaScript або за prefers-reduced-motion: reduce увесь вміст видно одразу, числа — фінальні.
 * Клас html.js-anim ставить inline-скрипт у <head>, тож прихований стан не «блимає» при завантаженні.
 */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('[data-count]');

  // Немає підтримки або користувач просив менше руху — показуємо все без анімацій
  if (reduceMotion || !('IntersectionObserver' in window)) {
    root.classList.remove('js-anim');
    return;
  }

  /* ---------- 1. Поява блоків ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target); // анімація один раз — без зайвої роботи при прокрутці назад
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  revealEls.forEach((el) => revealObserver.observe(el));

  // Перехід за якорем (#faq тощо) одразу до блоку — показуємо його без очікування анімації
  window.addEventListener('hashchange', () => {
    const target = document.querySelector(location.hash);
    if (target) target.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  });

  /* ---------- 2. Лічильники ---------- */
  const fmt = new Intl.NumberFormat('uk-UA');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function runCounter(el) {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end) || end <= 0) return;
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = fmt.format(Math.round(end * easeOut(p))) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      counterObserver.unobserve(entry.target);
      runCounter(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => counterObserver.observe(el));
})();
