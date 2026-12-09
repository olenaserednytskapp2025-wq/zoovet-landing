const nav = document.querySelector('#site-nav');
const burger = document.querySelector('#menu-toggle');
const services = document.querySelector('#services-toggle');
const dropdown = document.querySelector('#services-menu');
function setDropdown(open) {
  dropdown.classList.toggle('hidden', !open);
  services.setAttribute('aria-expanded', String(open));
}
function setMobile(open) {
  nav.classList.toggle('hidden', !open);
  nav.classList.toggle('flex', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  if (!open) setDropdown(false);
}
burger.addEventListener('click', () => setMobile(burger.getAttribute('aria-expanded') !== 'true'));
services.addEventListener('click', () => setDropdown(services.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => {
  if (e.target.closest('a')) { setDropdown(false); if (!matchMedia('(min-width: 768px)').matches) setMobile(false); }
});
document.addEventListener('click', e => { if (!e.target.closest('#services-toggle, #services-menu')) setDropdown(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (services.getAttribute('aria-expanded') === 'true') { setDropdown(false); services.focus(); }
  else if (burger.getAttribute('aria-expanded') === 'true') { setMobile(false); burger.focus(); }
});
matchMedia('(min-width: 768px)').addEventListener('change', () => setMobile(false));
