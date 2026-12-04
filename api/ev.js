// Статистика из самой игры (Telemetry.cs) идёт сюда, а отсюда в ту же базу Firebase /events.
// Зачем посредник: Vercel знает страну по заголовку, игра — нет. Пишем только страну (cc), ни IP, ни города.
// Пропускаем только поля игры, длину строк режем; не дошло — игра сама шлёт прямо в базу, как раньше.
const DB = 'https://nightshift-d39a6-default-rtdb.europe-west1.firebasedatabase.app/events.json';
const STR = { id: 40, e: 12, l: 4, p: 24, v: 16, g: 80, o: 80, m: 240 };
const NUM = ['n', 'c', 'q', 'f'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object' || !body.id || !body.e) { res.statusCode = 400; return res.end(); }
  const rec = {};
  for (const [k, n] of Object.entries(STR)) if (body[k] != null) rec[k] = String(body[k]).slice(0, n);
  for (const k of NUM) if (Number.isFinite(+body[k])) rec[k] = Math.round(+body[k]);
  const cc = String(req.headers['x-vercel-ip-country'] || '').slice(0, 2);
  if (cc) rec.cc = cc;
  try {
    const r = await fetch(DB, { method: 'POST', body: JSON.stringify(rec), signal: AbortSignal.timeout(6000) });
    res.statusCode = r.ok ? 204 : 502;
  } catch { res.statusCode = 502; }
  res.end();
};
