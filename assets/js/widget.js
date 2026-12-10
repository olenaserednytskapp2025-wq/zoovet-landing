/*
 * ZooVet — ЛР №11. Інтерактивний віджет «Калькулятор вартості».
 * Vanilla JS, без jQuery і без глобальних змінних: увесь код у замиканні (IIFE),
 * тому віджет не конфліктує з menu.js, validation.js і plugins.js.
 *
 * Формула:
 *   total = округлення_до_10( basePrice[послуга] × kPet[тварина] × kWeight(вага) ) + Σ extras
 *
 * Захист (defensive programming):
 *   L1 — HTML5: type="number", min="0.5", max="80", step="0.1", required;
 *   L2 — JS: parseFloat + Number.isFinite, межі 0.5–80, округлення до 0.1, перевірка значень select/radio;
 *   L3 — безпечний вивід: лише textContent / createElement, жодного innerHTML.
 * Користувач ніколи не бачить NaN, Infinity, undefined чи від'ємну суму.
 */
(function () {
  'use strict';

  // ---------- Бізнес-правила ----------
  const SERVICES = Object.freeze({
    vaccination: { label: 'Вакцинація', price: 450, topic: 'Вакцинація' },
    diagnostics: { label: 'Огляд і консультація', price: 350, topic: 'Запис на прийом' },
    dental:      { label: 'Чистка зубів (УЗ)', price: 1200, topic: 'Запис на прийом' },
    // Хірургія: ціна «від» — для кота до 5 кг, включає наркоз, знеболення та моніторинг під час операції
    surgery:             { label: 'Стерилізація / кастрація', price: 1800, topic: 'Планова операція' },
    'surgery-wound':     { label: 'Обробка та ушивання рани', price: 900, topic: 'Планова операція' },
    'surgery-eye':       { label: 'Офтальмологічна операція', price: 2200, topic: 'Планова операція' },
    'surgery-soft':      { label: 'Видалення новоутворення', price: 2600, topic: 'Планова операція' },
    'surgery-abdominal': { label: 'Порожнинна операція', price: 4200, topic: 'Планова операція' },
    'surgery-ortho':     { label: 'Ортопедична операція', price: 5500, topic: 'Планова операція' },
  });
  const PETS = Object.freeze({
    cat: { label: 'кіт', k: 1 },
    dog: { label: 'собака', k: 1.2 },
  });
  const EXTRAS = Object.freeze({
    blood: { label: 'Загальний аналіз крові', price: 450 },
    chip:  { label: 'Чипування', price: 350 },
    home:  { label: 'Виклик лікаря додому', price: 600 },
    stay:  { label: 'Стаціонар після операції (1 доба)', price: 800 },
    cone:  { label: 'Захисний комір або попона', price: 250 },
  });
  const WEIGHT_MIN = 0.5;
  const WEIGHT_MAX = 80;

  // Коефіцієнт за вагою: до 5 кг — ×1; 5–15 кг — ×1.15; 15–30 кг — ×1.3; понад 30 кг — ×1.5
  function weightFactor(kg) {
    if (kg <= 5) return 1;
    if (kg <= 15) return 1.15;
    if (kg <= 30) return 1.3;
    return 1.5;
  }

  const roundTo10 = (n) => Math.round(n / 10) * 10;
  const money = (n) => n.toLocaleString('uk-UA') + ' ₴';
  const kgText = (n) => n.toLocaleString('uk-UA', { maximumFractionDigits: 1 }) + ' кг';

  // ---------- Валідація ваги (чиста функція: без DOM) ----------
  // Повертає { ok: true, value } або { ok: false, message }.
  function parseWeight(raw, badInput) {
    const text = String(raw ?? '').trim().replace(',', '.');
    if (badInput) return { ok: false, message: 'Введіть число, наприклад 4,5.' };
    if (text === '') return { ok: false, message: 'Вкажіть вагу тварини.' };
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) return { ok: false, message: 'Введіть число, наприклад 4,5.' };
    const n = parseFloat(text);
    if (!Number.isFinite(n)) return { ok: false, message: 'Введіть реальну вагу тварини.' };
    if (n <= 0) return { ok: false, message: 'Вага має бути більшою за 0 кг.' };
    if (n < WEIGHT_MIN) return { ok: false, message: 'Мінімальна вага — 0,5 кг.' };
    if (n > WEIGHT_MAX) return { ok: false, message: 'Максимальна вага — 80 кг. Для більших тварин уточніть ціну в адміністратора.' };
    const rounded = Math.round(n * 10) / 10;
    return { ok: true, value: rounded, rounded: rounded !== n };
  }

  // ---------- Розрахунок (чиста функція) ----------
  function calculate({ service, pet, weight, extras }) {
    const s = SERVICES[service];
    const p = PETS[pet];
    if (!s) return { ok: false, message: 'Оберіть послугу зі списку.' };
    if (!p) return { ok: false, message: 'Оберіть вид тварини.' };

    const main = roundTo10(s.price * p.k * weightFactor(weight));
    const lines = [{ label: `${s.label} — ${p.label}, ${kgText(weight)}`, price: main }];
    extras.forEach((key) => {
      if (EXTRAS[key]) lines.push({ label: EXTRAS[key].label, price: EXTRAS[key].price });
    });
    const total = lines.reduce((sum, l) => sum + l.price, 0);

    // Fail-safe: що б не сталося, некоректна сума не потрапляє на екран
    if (!Number.isFinite(total) || total <= 0) return { ok: false, message: 'Не вдалося розрахувати вартість. Оновіть сторінку.' };
    return { ok: true, total, lines, service: s, pet: p, weight };
  }

  // ---------- Ініціалізація ----------
  function init() {
    const ids = ['zv-calc', 'service-type', 'pet-weight', 'error-weight', 'total-price', 'price-breakdown', 'calc-error', 'calc-book'];
    const el = {};
    const missing = [];
    ids.forEach((id) => { el[id] = document.getElementById(id); if (!el[id]) missing.push('#' + id); });
    if (missing.length) {
      // Fail-safe: віджет вимикається, але решта сторінки працює без TypeError
      console.warn('[ZooVet calc] Віджет не запущено — не знайдено елементи:', missing.join(', '));
      return;
    }

    const form = el['zv-calc'];
    const weightInput = el['pet-weight'];
    const errorWeight = el['error-weight'];
    const totalEl = el['total-price'];
    const breakdown = el['price-breakdown'];
    const generalError = el['calc-error'];
    const bookBtn = el['calc-book'];
    let lastResult = null;
    let lastWarning = '';

    function setFieldError(message) {
      const hasError = Boolean(message);
      errorWeight.textContent = hasError ? '⚠ ' + message : '';
      errorWeight.classList.toggle('hidden', !hasError);
      errorWeight.classList.toggle('flex', hasError);
      weightInput.setAttribute('aria-invalid', String(hasError));
      weightInput.classList.toggle('border-red-600', hasError);
      weightInput.classList.toggle('bg-red-50', hasError);
      weightInput.classList.toggle('ring-4', hasError);
      weightInput.classList.toggle('ring-red-600/20', hasError);
      weightInput.classList.toggle('border-border', !hasError);
      weightInput.classList.toggle('bg-white', !hasError);
    }

    function setGeneralError(message) {
      generalError.textContent = message || '';
      generalError.classList.toggle('hidden', !message);
    }

    function showEmpty() {
      totalEl.textContent = '—';
      breakdown.replaceChildren();
      bookBtn.disabled = true;
      lastResult = null;
    }

    function render(result) {
      totalEl.textContent = money(result.total);
      const items = result.lines.map((line) => {
        const li = document.createElement('li');
        li.className = 'flex justify-between gap-3';
        const name = document.createElement('span');
        name.textContent = line.label;
        const price = document.createElement('span');
        price.className = 'whitespace-nowrap font-semibold tabular-nums';
        price.textContent = money(line.price);
        li.append(name, price);
        return li;
      });
      breakdown.replaceChildren(...items);
      bookBtn.disabled = false;
      lastResult = result;
    }

    function readState() {
      const checkedPet = form.querySelector('input[name="pet"]:checked');
      return {
        service: el['service-type'].value,
        pet: checkedPet ? checkedPet.value : '',
        extras: Array.from(form.querySelectorAll('input[name="extras"]:checked'), (c) => c.value),
      };
    }

    function update() {
      const w = parseWeight(weightInput.value, weightInput.validity.badInput);
      setFieldError(w.ok ? '' : w.message);
      if (!w.ok) { setGeneralError(''); showEmpty(); return; }

      const result = calculate({ ...readState(), weight: w.value });
      if (!result.ok) {
        // У консоль — лише один раз для кожної нової проблеми, щоб не засмічувати лог при швидкому введенні
        if (lastWarning !== result.message) console.warn('[ZooVet calc]', result.message, readState());
        lastWarning = result.message;
        setGeneralError(result.message);
        showEmpty();
        return;
      }
      lastWarning = '';
      setGeneralError('');
      render(result);
    }

    // Нормалізація десяткових значень після завершення введення (не під час набору — щоб не «стрибав» курсор)
    weightInput.addEventListener('change', () => {
      const w = parseWeight(weightInput.value, weightInput.validity.badInput);
      if (w.ok && w.rounded) weightInput.value = String(w.value);
      update();
    });
    form.addEventListener('input', update);   // миттєвий перерахунок для number
    form.addEventListener('change', update);  // select, radio, checkbox
    form.addEventListener('submit', (e) => { e.preventDefault(); update(); }); // Enter у полі не перезавантажує сторінку

    // Передати розрахунок у форму запису (ЛР №9). Захист від подвійного кліку — кнопка блокується на 1 с.
    bookBtn.addEventListener('click', () => {
      if (!lastResult || bookBtn.dataset.busy === '1') return;
      bookBtn.dataset.busy = '1';
      setTimeout(() => { delete bookBtn.dataset.busy; }, 1000);

      const topic = document.getElementById('topic');
      const message = document.getElementById('message');
      const booking = document.getElementById('booking');
      if (topic) topic.value = lastResult.service.topic;
      if (message) {
        const extras = lastResult.lines.slice(1).map((l) => l.label.toLowerCase());
        message.value = `Хочу записатися: ${lastResult.service.label.toLowerCase()}, ${lastResult.pet.label}, вага ${kgText(lastResult.weight)}`
          + (extras.length ? `; додатково: ${extras.join(', ')}` : '')
          + `. Орієнтовна вартість за калькулятором — ${money(lastResult.total)}.`;
        message.dispatchEvent(new Event('input', { bubbles: true })); // оновити лічильник і стан поля ЛР №9
      }
      if (booking) booking.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const firstField = document.getElementById('username');
      if (firstField) firstField.focus({ preventScroll: true });
    });

    // Кнопки «Розрахувати» в картках послуг і цінах на хірургію (data-calc-service) одразу обирають послугу в калькуляторі
    const select = el['service-type'];
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-calc-service]');
      if (!link) return;
      const key = link.dataset.calcService;
      if (!Object.prototype.hasOwnProperty.call(SERVICES, key)) return; // невідоме значення ігноруємо
      select.value = key;
      update();
      form.classList.remove('calc-flash');
      void form.offsetWidth;            // перезапуск CSS-анімації підсвічування
      form.classList.add('calc-flash');
      setTimeout(() => select.focus({ preventScroll: true }), 400);
    });

    update(); // початковий розрахунок за значеннями за замовчуванням
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
