/* ZooVet — ЛР №12. Інформер погоди у Львові на відкритому API Open-Meteo (https://open-meteo.com/).
 * Замінює сторонній weatherwidget.io, який тягнув Angular 1.5.8 (56 КіБ без кешування),
 * писав помилки CORS у консоль і знижував оцінку Lighthouse «Best Practices».
 * - запит робиться лише коли блок наближається до екрана (IntersectionObserver);
 * - вивід лише через textContent / createElement (без innerHTML);
 * - якщо мережа недоступна — показуємо зрозуміле повідомлення, сторінка працює далі.
 */
(function () {
  'use strict';

  const root = document.getElementById('weather');
  const nowEl = document.getElementById('weather-now');
  const daysEl = document.getElementById('weather-days');
  if (!root || !nowEl || !daysEl) return;

  const API = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude=49.84&longitude=24.03'
    + '&current=temperature_2m,weather_code,wind_speed_10m'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min'
    + '&timezone=Europe%2FKyiv&forecast_days=3';

  // Коди погоди WMO → короткий опис українською та емодзі (емодзі приховано від скрінрідера)
  function describe(code) {
    if (code === 0) return ['☀️', 'Ясно'];
    if (code <= 2) return ['🌤️', 'Мінлива хмарність'];
    if (code === 3) return ['☁️', 'Хмарно'];
    if (code <= 48) return ['🌫️', 'Туман'];
    if (code <= 57) return ['🌦️', 'Мряка'];
    if (code <= 67) return ['🌧️', 'Дощ'];
    if (code <= 77) return ['❄️', 'Сніг'];
    if (code <= 82) return ['🌧️', 'Злива'];
    if (code <= 86) return ['🌨️', 'Снігопад'];
    return ['⛈️', 'Гроза'];
  }

  const t = (v) => `${Math.round(v) > 0 ? '+' : ''}${Math.round(v)}°`;
  const dayName = new Intl.DateTimeFormat('uk-UA', { weekday: 'short' });

  function icon(symbol) {
    const s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    s.className = 'weather-icon';
    s.textContent = symbol;
    return s;
  }

  function render(data) {
    const cur = data.current;
    const [sym, text] = describe(cur.weather_code);
    nowEl.textContent = '';
    nowEl.append(icon(sym));
    const temp = document.createElement('strong');
    temp.className = 'weather-temp';
    temp.textContent = t(cur.temperature_2m);
    nowEl.append(temp, ` ${text}, вітер ${Math.round(cur.wind_speed_10m)} км/год`);

    daysEl.textContent = '';
    data.daily.time.forEach((iso, i) => {
      const [dSym, dText] = describe(data.daily.weather_code[i]);
      const li = document.createElement('li');
      li.className = 'weather-day';
      const name = document.createElement('span');
      name.className = 'weather-day-name';
      name.textContent = i === 0 ? 'Сьогодні' : dayName.format(new Date(iso + 'T12:00:00'));
      const range = document.createElement('span');
      range.textContent = `${t(data.daily.temperature_2m_min[i])} … ${t(data.daily.temperature_2m_max[i])}`;
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = dText;
      li.append(name, icon(dSym), sr, range);
      li.title = dText;
      daysEl.append(li);
    });
    root.setAttribute('aria-busy', 'false');
  }

  function fail() {
    nowEl.textContent = 'Прогноз тимчасово недоступний. Спробуйте оновити сторінку пізніше.';
    root.setAttribute('aria-busy', 'false');
  }

  function load() {
    fetch(API)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((data) => {
        if (!data || !data.current || !data.daily || !Array.isArray(data.daily.time)) throw new Error('format');
        render(data);
      })
      .catch(fail);
  }

  if (!('IntersectionObserver' in window)) { load(); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
  }, { rootMargin: '300px 0px' });
  io.observe(root);
})();
