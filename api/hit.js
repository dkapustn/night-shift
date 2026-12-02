// Посещения сайта для Пульта (kapusta-pult.vercel.app): страна по заголовку Vercel, устройство по User-Agent,
// откуда пришёл человек. Ни IP, ни cookie не храним: «посетитель» — хэш дня, IP и браузера с солью, назавтра другой.
// Пишем в ту же базу, что и статистика игры, с e: 'site' (правила базы разрешают только добавлять записи).
const crypto = require('node:crypto');

const DB = 'https://nightshift-d39a6-default-rtdb.europe-west1.firebasedatabase.app/events.json';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python|node-fetch|axios|go-http|java\/|facebookexternalhit|embedly|whatsapp|telegram|discord|vercel/i;

function device(ua) {
  const d = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'phone' : 'desktop';
  const o = /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Android/i.test(ua) ? 'Android' : /Windows/i.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/i.test(ua) ? 'macOS' : /CrOS/i.test(ua) ? 'ChromeOS' : /Linux/i.test(ua) ? 'Linux' : 'другая';
  const b = /YaBrowser/i.test(ua) ? 'Яндекс' : /Edg\//i.test(ua) ? 'Edge' : /OPR\/|Opera/i.test(ua) ? 'Opera' : /Firefox|FxiOS/i.test(ua) ? 'Firefox'
    : /SamsungBrowser/i.test(ua) ? 'Samsung' : /Chrome|CriOS/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'другой';
  return { d, o, b };
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const cut = (s, n) => String(s || '').slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  const ua = String(req.headers['user-agent'] || '');
  if (!ua || BOT.test(ua)) { res.statusCode = 204; return res.end(); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  const k = ['v', 'd', 'i'].includes(body.k) ? body.k : 'v'; // просмотр, скачивание, переход на itch
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const today = new Date().toISOString().slice(0, 10);
  const salt = process.env.VISIT_SALT || 'night-shift';
  const u = crypto.createHash('sha256').update(`${salt}|${today}|${ip}|${ua}`).digest('hex').slice(0, 12);
  const ref = host(body.r);
  const rec = {
    e: 'site', id: (body.test ? 'agent-' : 'site-') + u, k, // test — проверка агента: запись есть, но Пульт и stats.py её не считают
    a: ['win', 'mac'].includes(body.a) ? body.a : '',
    c: cut(req.headers['x-vercel-ip-country'], 2),
    l: body.l === 'ru' ? 'ru' : 'en',
    r: ref && ref !== host('https://' + (req.headers.host || '')) ? cut(ref, 60) : '',
    s: cut(body.s, 40).replace(/[^\w.\-]/g, ''),
    ...device(ua),
  };
  try { await fetch(DB, { method: 'POST', body: JSON.stringify(rec), signal: AbortSignal.timeout(5000) }); } catch {}
  res.statusCode = 204;
  res.end();
};
