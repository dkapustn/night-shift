// Night Shift — сайт игры. Один файл: язык, часы смены, сканер, ночи, кадры, трейлер.
const ITCH = 'https://kapustn.itch.io/night-shift'; // адрес страницы itch.io; пусто — кнопка спрятана
const WIN_ZIP = 'https://github.com/dkapustn/night-shift/releases/latest/download/NightShift-Windows.zip';
const MAC_ZIP = 'https://github.com/dkapustn/night-shift/releases/latest/download/NightShift-Mac.zip';

const T = {
  en: {
    title: 'Night Shift — warehouse horror game',
    desc: 'Your first week on the night shift. The system says you have a partner. Free first-person horror for Windows and macOS.',
    'bar.logo': 'NIGHT SHIFT', 'nav.dl': 'Download', 'logo.1': 'NIGHT', 'logo.2': 'SHIFT',
    tagline: 'Your first week on the night shift. The system says you have a partner.',
    'cta.free': 'Download free', 'cta.trailer': 'Trailer', 'hero.meta': 'Windows · macOS · 16+',
    'intro.1': "You're the new picker at a huge warehouse. Seven nights, Monday to Sunday, 10 PM to 6 AM. The scanner calls out a slot, a red light blinks above it, you walk over and scan.",
    'intro.2': 'After your first order the system logs in a second picker. Nobody else is on the schedule. From then on your scanner beeps twice. Only one of those beeps is yours.',
    'intro.3': 'The guy before you disappeared on a Friday. He was never found.',
    'nights.h': 'Seven nights. Each one darker than the last.',
    'nights.note': 'After every order another section of lights goes out.',
    'him.tag': 'Partner · logged in 10:47 PM',
    'him.text': "He hunts by sound and by light. He won't step under a lamp. He waits at the edge until the lamp gives up.",
    'f1.h': 'Ten cameras in the booth.', 'f1.p': "Sometimes he's on them. Sometimes you are.",
    'f2.tag': '14 notes · 6 tapes', 'f2.h': 'Danny left notes.',
    'f2.p': 'Danny, the guy before you, left 14 notes and 6 recordings. Find them all for the other ending.',
    'f3.tag': 'Between orders', 'f3.h': 'Something happens.',
    'f3.p': "A forklift with nobody in it. An empty vest hanging in the aisle. An alarm you have to shut off by hand. A blackout where the only rule is don't move.",
    'fx.1b': 'EN · RU', 'fx.1': 'full voice acting', 'fx.2b': '7', 'fx.2': 'nights, 10 PM to 6 AM',
    'fx.3b': '2', 'fx.3': 'endings', 'fx.4b': 'Gamepad', 'fx.4': 'or mouse and keyboard',
    'exit.sign': 'EXIT', 'exit.h': 'Make it to the exit.', 'exit.sub': 'Free. Headphones recommended.',
    'dl.win': '10 / 11 · 64-bit · 72 MB', 'dl.mac': 'Apple Silicon · 68 MB', 'dl.go': 'Download', 'dl.soon': 'Soon',
    'dl.itch': 'Also on itch.io: pay what you want',
    'dl.smart': 'Windows may say “Windows protected your PC”: click More info, then Run anyway.',
    warn: 'Blood, gore, loud sudden sounds and flashing lights. 16+.',
    telemetry: 'The game anonymously reports the night number, how many times you were caught, your graphics card, average frame rate and error messages, so I can see where people quit and what breaks. No personal data. You can turn it off in the settings.',
    foot: 'a game by kapopus', 'foot.top': 'Back to 10 PM ↑',
    days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], hours: '10 PM – 6 AM',
    partner: n => `Partner: ${n} scan${n === 1 ? '' : 's'}`,
    os: { win: 'Windows · 72 MB', mac: 'macOS · 68 MB', phone: 'for PC and Mac' },
  },
  ru: {
    title: 'Ночная смена — хоррор на складе',
    desc: 'Первая неделя в ночную смену. Система пишет, что у тебя есть напарник. Бесплатный хоррор от первого лица для Windows и macOS.',
    'bar.logo': 'НОЧНАЯ СМЕНА', 'nav.dl': 'Скачать', 'logo.1': 'НОЧНАЯ', 'logo.2': 'СМЕНА',
    tagline: 'Первая неделя в ночную смену. Система пишет, что у тебя есть напарник.',
    'cta.free': 'Скачать бесплатно', 'cta.trailer': 'Трейлер', 'hero.meta': 'Windows · macOS · 16+',
    'intro.1': 'Ты новенький комплектовщик на огромном складе. Семь ночей, с понедельника по воскресенье, с 22:00 до 06:00. Сканер называет ячейку, над ней мигает красный огонёк, подходишь и сканируешь.',
    'intro.2': 'После первого заказа в системе отмечается второй. Больше в графике никого нет. С этого момента сканер пищит два раза. Только один из них твой.',
    'intro.3': 'Комплектовщик до тебя пропал в пятницу. Его так и не нашли.',
    'nights.h': 'Семь ночей. Каждая темнее прошлой.',
    'nights.note': 'После каждого заказа гаснет ещё часть света.',
    'him.tag': 'Напарник · в системе с 22:47',
    'him.text': 'Он идёт на звук и на свет. Под лампу не заходит: ждёт у края, пока лампа не сдастся.',
    'f1.h': 'Десять камер в будке.', 'f1.p': 'Иногда на них он. Иногда ты.',
    'f2.tag': '14 записок · 6 записей', 'f2.h': 'Лёша оставил записки.',
    'f2.p': 'Лёша, который работал до тебя, оставил 14 записок и 6 записей. Найди всё, будет другая концовка.',
    'f3.tag': 'Между заказами', 'f3.h': 'Что-то происходит.',
    'f3.p': 'Погрузчик без водителя. Пустой жилет в проходе. Тревога, которую надо снять руками. Темнота, в которой нельзя двигаться.',
    'fx.1b': 'RU · EN', 'fx.1': 'полная озвучка', 'fx.2b': '7', 'fx.2': 'ночей, с 22:00 до 06:00',
    'fx.3b': '2', 'fx.3': 'концовки', 'fx.4b': 'Геймпад', 'fx.4': 'или мышь и клавиатура',
    'exit.sign': 'ВЫХОД', 'exit.h': 'Дойди до выхода.', 'exit.sub': 'Бесплатно. Лучше в наушниках.',
    'dl.win': '10 / 11 · 64 бит · 72 МБ', 'dl.mac': 'Apple Silicon · 68 МБ', 'dl.go': 'Скачать', 'dl.soon': 'Скоро',
    'dl.itch': 'Ещё на itch.io: заплати сколько хочешь',
    'dl.smart': 'Windows может написать «Система Windows защитила ваш компьютер»: нажми «Подробнее», потом «Выполнить в любом случае».',
    warn: 'Кровь, жестокие сцены, громкие резкие звуки и вспышки света. 16+.',
    telemetry: 'Игра анонимно отправляет номер ночи, число поимок, модель видеокарты, средние кадры и тексты ошибок, чтобы видеть, где люди бросают и что ломается. Никаких личных данных. Выключается в настройках.',
    foot: 'игра kapopus', 'foot.top': 'Назад в 22:00 ↑',
    days: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'], hours: '22:00 – 06:00',
    partner: n => `Напарник: ${n} ${plural(n, 'скан', 'скана', 'сканов')}`,
    os: { win: 'Windows · 72 МБ', mac: 'macOS · 68 МБ', phone: 'для ПК и Mac' },
  },
};
function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
}

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
let lang = params.get('lang') || localStorage.getItem('lang') ||
  ((navigator.languages || [navigator.language]).some(l => /^(ru|uk|be|kk)/i.test(l)) ? 'ru' : 'en');
if (!T[lang]) lang = 'en';

const ua = navigator.userAgent;
const os = /iPhone|iPad|Android/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(ua)) ? 'phone'
  : /Win/i.test(ua) ? 'win' : /Mac/i.test(ua) ? 'mac' : 'other';

function applyLang() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  document.querySelector('meta[name=description]').content = t.desc;
  document.querySelectorAll('[data-i]').forEach(el => { const v = t[el.dataset.i]; if (typeof v === 'string') el.textContent = v; });
  $('#lang').textContent = lang === 'ru' ? 'EN' : 'RU';
  document.querySelectorAll('[data-lang-img]').forEach(el => {
    const k = el.dataset.langImg;
    el.src = k === 'poster' ? `/video/poster-${lang}.jpg` : `/img/${k}-${lang}-s.webp`;
    if (k !== 'poster') { el.srcset = `/img/${k}-${lang}-s.webp 960w, /img/${k}-${lang}.webp 1920w`; el.sizes = '(max-width:800px) 100vw, 58vw'; }
  });
  $('#heroOs').textContent = t.os[os] || '';
  buildNights(); buildGrid(); clock(); scanDraw();
}
$('#lang').onclick = () => { lang = lang === 'ru' ? 'en' : 'ru'; localStorage.setItem('lang', lang); applyLang(); };

// скачивание: на Windows кнопка первого экрана качает сразу
if (os === 'win') { $('#heroDl').href = WIN_ZIP; $('#dlWin').classList.add('me'); }
if (os === 'mac') { $('#heroDl').href = MAC_ZIP; $('#dlMac').classList.add('me'); }
if (ITCH) { const a = $('#itch'); a.href = ITCH; a.hidden = false; }

// посещения и клики «Скачать» для Пульта (api/hit.js): ни IP, ни cookie не хранятся; ?me — свои заходы не считать, ?me=0 — снова считать
if (params.has('me')) params.get('me') === '0' ? localStorage.removeItem('ns-me') : localStorage.setItem('ns-me', '1');
function hit(k, a) {
  if (localStorage.getItem('ns-me') || navigator.webdriver) return;
  const body = JSON.stringify({ k, a, l: lang, r: document.referrer, s: params.get('utm_source') || params.get('ref') || '' });
  try { navigator.sendBeacon('/api/hit', body) || fetch('/api/hit', { method: 'POST', body, keepalive: true }); } catch {}
}
hit('v');
$('#dlWin').addEventListener('click', () => hit('d', 'win'));
$('#dlMac').addEventListener('click', () => hit('d', 'mac'));
$('#heroDl').addEventListener('click', () => { if (/\.zip$/.test($('#heroDl').href)) hit('d', os); });
$('#itch').addEventListener('click', () => hit('i'));

// часы смены и лампы: прокрутка = ночь с 22:00 до 06:00
const lamps = [...document.querySelectorAll('.lamps i')];
function clock() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  const mins = Math.round(p * 480 / 5) * 5, h = (22 + Math.floor(mins / 60)) % 24, m = mins % 60;
  const mm = String(m).padStart(2, '0');
  $('#clock').textContent = lang === 'ru' ? `${String(h).padStart(2, '0')}:${mm}`
    : `${h % 12 || 12}:${mm} ${h >= 12 && h < 24 ? 'PM' : 'AM'}`;
  const off = Math.min(lamps.length, Math.floor(p * (lamps.length + 0.6)));
  lamps.forEach((l, i) => l.classList.toggle('off', i < off));
  $('.bar').classList.toggle('solid', scrollY > innerHeight * 0.6);
}
addEventListener('scroll', clock, { passive: true });
addEventListener('resize', clock);

// сканер: ячейка, огонёк, а со второго заказа — чужие сканы
const slots = ['07-24-B', '02-08-B', '04-22-B', '05-17-C', '11-03-A', '06-20-A', '09-14-C'];
let si = 0, partner = 0;
function scanDraw() {
  const n = si % 4, mins = 5 + si * 13, h = 22 + Math.floor(mins / 60), m = String(mins % 60).padStart(2, '0');
  $('#scSlot').textContent = slots[si % slots.length];
  $('#scCount').textContent = `${n}/4`;
  $('#scTime').textContent = lang === 'ru' ? `${h}:${m}` : `${h - 12}:${m} PM`;
  $('#scPartner').textContent = partner ? T[lang].partner(partner) : '';
  const done = [];
  for (let k = Math.max(0, si - 3); k < si; k++) done.push(`<div><b>✓</b>${slots[k % slots.length]}</div>`);
  $('#scLog').innerHTML = done.reverse().join('');
}
function scanStep() {
  const slot = $('#scSlot'), led = $('#scLed');
  led.classList.add('on'); setTimeout(() => led.classList.remove('on'), 160);
  slot.style.opacity = 0;
  setTimeout(() => {
    si++; if (si >= 2) partner += si % 3 === 0 ? 2 : 1;
    if (si > 9) { si = 0; partner = 0; }
    scanDraw(); slot.style.opacity = 1;
  }, 220);
}
setInterval(() => { led2(); }, 1100);
function led2() { const l = $('#scLed'); l.classList.toggle('on'); }
setInterval(scanStep, 3400);

// семь ночей: тот же проход, каждую ночь темнее
function buildNights() {
  const t = T[lang], box = $('#nights');
  box.innerHTML = t.days.map((d, i) => {
    const dark = Math.min(.96, (i / 6) ** .6 * .96);
    return `<div class="night" style="background:rgba(4,5,6,${dark.toFixed(3)})"><span><b>${d}</b><em>${t.hours}</em></span></div>`;
  }).join('');
}

// кадры
const shots = ['top', 'booth', 'board*', 'alarm', 'lift', 'vending', 'tape*', 'slot', 'lockers', 'leak'];
const src = (k, big) => `/img/${k.replace('*', '-' + lang)}${big ? '' : '-s'}.webp`;
function buildGrid() {
  $('#grid').innerHTML = shots.map((k, i) => `<button type="button" data-n="${i}"><img loading="lazy" src="${src(k)}" alt=""></button>`).join('');
}
let cur = 0;
const lb = $('#lb');
function show(i) { cur = (i + shots.length) % shots.length; $('#lbImg').src = src(shots[cur], true); }
$('#grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; show(+b.dataset.n); lb.hidden = false; };
lb.querySelector('.lb-prev').onclick = () => show(cur - 1);
lb.querySelector('.lb-next').onclick = () => show(cur + 1);
lb.onclick = e => { if (e.target === lb || e.target.classList.contains('lb-x')) lb.hidden = true; };
let tx = 0;
lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });

// трейлер
const vid = $('#vid'), v = $('#vidEl');
document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
  const small = innerWidth < 900 || (navigator.connection && navigator.connection.saveData);
  v.src = `/video/trailer-${lang}${small ? '-720' : ''}.mp4`;
  vid.hidden = false; v.play().catch(() => {});
});
$('#player').onclick = e => { if (!e.target.closest('[data-play]')) $('#player [data-play]').click(); };
function closeVid() { v.pause(); v.removeAttribute('src'); v.load(); vid.hidden = true; }
vid.onclick = e => { if (e.target === vid || e.target.classList.contains('lb-x')) closeVid(); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { lb.hidden = true; if (!vid.hidden) closeVid(); }
  if (!lb.hidden && e.key === 'ArrowRight') show(cur + 1);
  if (!lb.hidden && e.key === 'ArrowLeft') show(cur - 1);
});

// появление при прокрутке
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.intro-text,.scanner,.nights .h2,.him-in,.feat,.facts,.player,.grid,.exit-in').forEach(el => { el.classList.add('rv'); io.observe(el); });

if (navigator.webdriver) document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));
applyLang();
