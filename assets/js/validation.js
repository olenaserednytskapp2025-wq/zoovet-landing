/*
 * ZooVet — ЛР №9. Клієнтська валідація форми зворотного зв'язку.
 * Без сторонніх бібліотек. Підключається з defer, тому DOM уже готовий.
 *
 * Логіка подій:
 *   input  — оновлює стан поля; помилку показує лише після того, як поле вже «торкнули»
 *            (blur) або після спроби надіслати форму. Зелений стан — одразу, щойно значення коректне.
 *   blur   — фінальна перевірка поля (поле стає «торкнутим»).
 *   submit — preventDefault(), перевірка всіх полів; при хоча б одній помилці форма не «надсилається».
 *
 * ВАЖЛИВО: клієнтська валідація — це зручність (UX), а не безпека.
 * Сервер, якщо він з'явиться, мусить перевіряти ті самі правила повторно.
 */

// ---------- Регулярні вирази ----------

// Ім'я: 2–50 символів; українські та латинські літери, пробіл, дефіс, апостроф (' ’ ʼ).
// Цифри, емодзі, HTML-теги та інші символи не допускаються.
const REGEX_NAME = /^[A-Za-zА-ЩЬЮЯҐЄІЇа-щьюяґєії' ’ʼ-]{2,50}$/;

// Email: локальна частина @ домен . зона з 2+ літер.
//   ^                  — початок рядка
//   [a-zA-Z0-9._%+-]+  — один або більше дозволених символів до @
//   @                  — обов'язковий символ @
//   [a-zA-Z0-9.-]+     — домен (gmail, ukr, lpnu …)
//   \.                 — звичайна крапка (екранована, бо «.» без \ означає «будь-який символ»)
//   [a-zA-Z]{2,}       — доменна зона, мінімум 2 літери (ua, com, info)
//   $                  — кінець рядка
const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Телефон: строго +380 і рівно 9 цифр, без пробілів, дужок, дефісів і літер.
//   ^      — початок рядка (нічого перед +380)
//   \+     — символ «+» (екранований, бо + — квантифікатор)
//   380    — код України
//   \d{9}  — рівно 9 цифр
//   $      — кінець рядка (нічого після 9-ї цифри)
const REGEX_PHONE = /^\+380\d{9}$/;

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;

// ---------- Елементи DOM ----------

const form = document.getElementById('feedbackForm');
const fields = {
  username:  { input: document.getElementById('username'),  error: document.getElementById('nameError') },
  email:     { input: document.getElementById('email'),     error: document.getElementById('emailError') },
  phone:     { input: document.getElementById('phone'),     error: document.getElementById('phoneError') },
  message:   { input: document.getElementById('message'),   error: document.getElementById('messageError') },
  agreement: { input: document.getElementById('agreement'), error: document.getElementById('agreementError') },
};
const phoneHint = document.getElementById('phoneHint');
const PHONE_HINT_DEFAULT = phoneHint.textContent;
const counter = document.getElementById('messageCounter');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');
const modal = document.getElementById('successModal');
const modalCard = modal.querySelector('[role="dialog"]');
const modalClose = document.getElementById('modalClose');

// Поля, з якими користувач уже взаємодіяв (blur) — лише для них показуємо помилки під час введення.
const touched = new Set();
let submitAttempted = false;
let isSubmitting = false;

// ---------- UI-функції станів ----------

/** Стан error: червона рамка, текст помилки під полем, aria-invalid="true". */
function showError(input, errorEl, message) {
  input.classList.remove('border-gray-300', 'border-green-500');
  input.classList.add('border-red-500');
  input.setAttribute('aria-invalid', 'true');
  input.closest('.field').dataset.state = 'error';
  errorEl.textContent = message;          // textContent, а не innerHTML: введення не може стати HTML-кодом
  errorEl.classList.remove('hidden');
}

/** Стан success: зелена рамка та позначка ✓, помилку приховано. */
function showSuccess(input, errorEl) {
  input.classList.remove('border-gray-300', 'border-red-500');
  input.classList.add('border-green-500');
  input.setAttribute('aria-invalid', 'false');
  input.closest('.field').dataset.state = 'success';
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

/** Стан normal: сіра рамка, без позначок (поле ще не перевірялося). */
function clearError(input, errorEl) {
  input.classList.remove('border-red-500', 'border-green-500');
  input.classList.add('border-gray-300');
  input.setAttribute('aria-invalid', 'false');
  delete input.closest('.field').dataset.state;
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

// ---------- Функції валідації ----------
// Кожна повертає текст помилки або '' (порожній рядок), якщо значення коректне.

function validateName(value) {
  const v = value.trim();
  if (v === '') return 'Введіть ваше ім’я.';
  if (v.length < 2) return 'Ім’я має містити щонайменше 2 символи.';
  if (!REGEX_NAME.test(v)) return 'Використовуйте лише літери, пробіл, дефіс або апостроф.';
  return '';
}

function validateEmail(value) {
  const v = value.trim();
  if (v === '') return 'Введіть електронну адресу.';
  if (!REGEX_EMAIL.test(v)) return 'Введіть коректну електронну адресу, наприклад name@gmail.com.';
  return '';
}

function validatePhone(value) {
  const v = value.trim();
  if (v === '') return 'Введіть номер телефону.';
  if (/[^\d+\s()-]/.test(v)) return 'Номер може містити лише цифри та «+» на початку.';
  if (!REGEX_PHONE.test(v)) return 'Введіть номер у форматі +380XXXXXXXXX (12 цифр після «+»).';
  return '';
}

// Довжину рахуємо в символах (Array.from), а не в UTF-16 одиницях: емодзі 🐶 = 1 символ, а не 2.
const charCount = (str) => Array.from(str).length;

function validateMessage(value) {
  const length = charCount(value.trim());
  if (length === 0) return 'Напишіть повідомлення.';
  if (length < MESSAGE_MIN) return `Повідомлення занадто коротке: ${length} з ${MESSAGE_MIN} символів.`;
  if (length > MESSAGE_MAX) return `Повідомлення задовге: максимум ${MESSAGE_MAX} символів.`;
  return '';
}

function validateAgreement(checked) {
  return checked ? '' : 'Потрібна ваша згода з політикою конфіденційності.';
}

const validators = {
  username: () => validateName(fields.username.input.value),
  email: () => validateEmail(fields.email.input.value),
  phone: () => validatePhone(fields.phone.input.value),
  message: () => validateMessage(fields.message.input.value),
  agreement: () => validateAgreement(fields.agreement.input.checked),
};

/**
 * Перевіряє одне поле й оновлює його UI.
 * force = true — показати помилку навіть для «неторкнутого» поля (blur, submit).
 */
function checkField(name, force = false) {
  const { input, error } = fields[name];
  const message = validators[name]();
  if (message === '') {
    showSuccess(input, error);
  } else if (force || touched.has(name) || submitAttempted) {
    showError(input, error, message);
  } else {
    clearError(input, error); // користувач ще вводить — не «кричимо» помилкою передчасно
  }
  return message === '';
}

// ---------- UX для телефону (окремо від RegEx) ----------
/**
 * Нормалізація номера під час виходу з поля або вставлення:
 *   - прибирає пробіли, дужки й дефіси: «+380 (50) 123-45-67» → «+380501234567»;
 *   - 0501234567 (10 цифр з 0)  → +380501234567;
 *   - 380501234567 (без «+»)    → +380501234567.
 * Літери та зайві цифри НЕ видаляються — їх показує помилка, щоб не змінювати введення мовчки.
 * Про кожне автоперетворення повідомляємо в підказці під полем.
 */
function normalizePhone(raw) {
  const v = raw.trim();
  if (/[^\d+\s()-]/.test(v)) return v;          // є літери/інші символи — не чіпаємо
  let digits = v.replace(/[\s()-]/g, '');
  if (/^0\d{9}$/.test(digits)) digits = '+38' + digits;
  else if (/^380\d{9}$/.test(digits)) digits = '+' + digits;
  return digits;
}

function applyPhoneNormalization() {
  const input = fields.phone.input;
  const before = input.value;
  const after = normalizePhone(before);
  if (after !== before.trim() && after !== '') {
    input.value = after;
    phoneHint.textContent = `Номер автоматично приведено до формату +380: ${after}`;
  } else {
    phoneHint.textContent = PHONE_HINT_DEFAULT;
  }
}

// ---------- Слухачі подій полів ----------

Object.keys(fields).forEach((name) => {
  const { input } = fields[name];
  const eventName = input.type === 'checkbox' ? 'change' : 'input';

  input.addEventListener(eventName, () => {
    if (name === 'phone') phoneHint.textContent = PHONE_HINT_DEFAULT;
    checkField(name);
  });

  input.addEventListener('blur', () => {
    // Порожнє поле, з якого просто «пройшли» Tab-ом, не підсвічуємо до спроби надіслати
    if (input.type !== 'checkbox' && input.value.trim() === '' && !submitAttempted) return;
    if (name === 'phone') applyPhoneNormalization();
    touched.add(name);
    checkField(name, true);
  });
});

// Вставлення номера з пробілами/дужками — одразу нормалізуємо
fields.phone.input.addEventListener('paste', () => {
  setTimeout(() => { applyPhoneNormalization(); checkField('phone'); }, 0);
});

// Лічильник символів повідомлення
function updateCounter() {
  counter.textContent = `${charCount(fields.message.input.value)} / ${MESSAGE_MAX}`;
}
fields.message.input.addEventListener('input', updateCounter);

// ---------- Надсилання ----------

form.addEventListener('submit', (e) => {
  e.preventDefault();                 // бекенду немає: сторінка не перезавантажується
  if (isSubmitting) return;           // захист від швидкого повторного натискання
  submitAttempted = true;

  applyPhoneNormalization();
  const results = Object.keys(fields).map((name) => checkField(name, true));
  const firstInvalid = Object.keys(fields).find((name, i) => !results[i]);

  if (firstInvalid) {
    const count = results.filter((ok) => !ok).length;
    formStatus.textContent = `Форму не надіслано: виправте помилки (${count}).`;
    fields[firstInvalid].input.focus(); // фокус на перше поле з помилкою
    return;
  }

  // Імітація надсилання: коротка затримка, кнопка заблокована
  isSubmitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Надсилання…';

  setTimeout(() => {
    form.reset();                     // очищення полів
    Object.keys(fields).forEach((name) => clearError(fields[name].input, fields[name].error));
    touched.clear();
    submitAttempted = false;
    phoneHint.textContent = PHONE_HINT_DEFAULT;
    updateCounter();
    submitBtn.disabled = false;
    submitBtn.textContent = 'Надіслати';
    isSubmitting = false;
    formStatus.textContent = '';
    openModal();
  }, 600);
});

// ---------- Модальне вікно ----------

function openModal() {
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('overflow-hidden'); // блокуємо прокрутку сторінки під вікном
  modalClose.focus();
}

function closeModal() {
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('overflow-hidden');
  // Повертаємо фокус на кнопку «Надіслати»: під час імітації надсилання вона була disabled,
  // тому браузер скинув з неї фокус на body і запам'ятовувати activeElement немає сенсу.
  submitBtn.focus();
}

modalClose.addEventListener('click', closeModal);

// Клік по затемненню закриває вікно; клік усередині білої картки — ні
modal.addEventListener('click', (e) => {
  if (!modalCard.contains(e.target)) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (modal.classList.contains('hidden')) return;
  if (e.key === 'Escape') {
    closeModal();
  } else if (e.key === 'Tab') {
    // Пастка фокусу: у вікні одна кнопка, тож Tab / Shift+Tab залишають фокус на ній
    e.preventDefault();
    modalClose.focus();
  }
});

updateCounter();
