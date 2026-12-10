/* ZooVet — перемикач світлої / темної теми.
 * Тема застосовується ще в <head> (inline-скрипт), щоб не було «спалаху» світлої сторінки.
 * Тут — лише кнопка: перемикання класу html.dark, збереження вибору в localStorage,
 * aria-pressed і підпис для скрінрідера. Якщо користувач не обирав тему вручну,
 * сайт слідує системному налаштуванню (prefers-color-scheme) і реагує на його зміну.
 */
(function () {
  'use strict';

  const KEY = 'zoovet-theme';
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(isDark) {
    root.classList.toggle('dark', isDark);
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isDark));
    const label = isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  apply(root.classList.contains('dark'));

  if (btn) {
    btn.addEventListener('click', () => {
      const isDark = !root.classList.contains('dark');
      apply(isDark);
      try { localStorage.setItem(KEY, isDark ? 'dark' : 'light'); } catch (e) { /* приватний режим — просто не зберігаємо */ }
    });
  }

  // Системна тема змінилась (наприклад, нічний режим ОС) — підлаштовуємось, лише якщо вибору вручну не було
  media.addEventListener('change', (e) => {
    if (!saved()) apply(e.matches);
  });
})();
