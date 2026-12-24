// Оглавление памяти проекта в начале разговора. Хук SessionStart Claude Code.
//
// С 27.10.2026 память проекта лежит не в CLAUDE.md, а в `.claude/memory.md`: целиком её Claude
// больше не читает в каждом разговоре. Вместо этого хук кладёт в начало разговора оглавление —
// название каждой записи, — а запись целиком Claude читает, когда тема касается дела
// (инструмент brain → read на Маке или сам файл в облаке).
//
// Копию кладёт в каждый проект `sync-core.mjs` (.claude/hooks/memory-index.mjs + SessionStart
// в .claude/settings.json), поэтому оглавление приходит и в облачных сессиях.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
// Рабочая копия (git worktree) держит memory.md того дня, когда её завели, а brain пишет в главную папку: оглавление берём оттуда.
// В облаке и в самой главной папке .git — папка, а не файл, там всё как было.
const home = (() => {
  try {
    const m = /^gitdir: (.*)\/\.git\/worktrees\/[^/]+\s*$/.exec(fs.readFileSync(path.join(dir, '.git'), 'utf8'));
    if (m && fs.existsSync(path.join(m[1], '.claude', 'memory.md'))) return m[1];
  } catch {}
  return dir;
})();
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const block = (t) => {
  const b = t.indexOf('<!-- BEGIN:memory -->'), e = t.indexOf('<!-- END:memory -->', b + 1);
  return b >= 0 && e > b ? t.slice(b, e) : '';
};

// Что было в прошлый раз: последний ход другой сессии этого проекта из вечного архива разговоров Мозга (только на Маке).
// До 23.12.2026 строка бралась из вызовов wrap_up, но Claude Code перестал их писать, и она молча пропала.
const LIMIT = 9300;   // вывод хука длиннее 10 000 знаков Claude Code прячет в файл и показывает только первые 2 КБ
function lastRecap() {
  if (input.source && input.source !== 'startup') return '';
  const file = path.join(os.homedir(), 'Library', 'Application Support', 'Мозг', 'prompts', 'chats.jsonl');
  if (!fs.existsSync(file)) return '';
  const name = path.basename(home.replace(/\/\.claude\/worktrees\/.*$/, ''));
  const fd = fs.openSync(file, 'r');
  let text = '';
  try {
    const size = fs.fstatSync(fd).size, n = Math.min(size, 600_000);
    const buf = Buffer.alloc(n);
    fs.readSync(fd, buf, 0, n, size - n);
    text = buf.toString('utf8');
  } finally { fs.closeSync(fd); }
  const flat = (t, n) => {
    const s = String(t || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`#]+/g, '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
  };
  for (const line of text.split('\n').reverse()) {
    if (!line.includes(`"${name}"`)) continue;
    let t;
    try { t = JSON.parse(line); } catch { continue; }
    if (t.project !== name || t.session === input.session_id || !t.a || Date.now() / 1000 - t.at > 14 * 86400) continue;
    const when = new Date(t.at * 1000).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    return `В прошлый раз в этом проекте (${when}) Денис: «${flat(t.q, 160)}». Ответ: ${flat(t.a, 380)}\n\n`;
  }
  return '';
}
let recap = '';
try { recap = lastRecap(); } catch {}

const entries = [];
const seen = new Set();
for (const text of [block(read(path.join(home, '.claude', 'memory.md'))), block(read(path.join(home, 'CLAUDE.md')))]) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('## ')) continue;
    const title = lines[i].slice(3).trim();
    if (seen.has(title)) continue;
    seen.add(title);
    // С 07.11.2026 только названия, без крючков: оглавление читается в каждом шаге, а крючки
    // удваивали его (в WorldKit 18 тысяч знаков). Название и есть сам факт, остальное — в read.
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j++;
    const m = /^\*.*\*\s*\(с [^)]*, важность ([1-5])/.exec(lines[j] || '');
    // цифры ещё нет: как обычное знание проекта, посередине
    entries.push({ title, rank: m ? +m[1] : 3 });
  }
}
// Общие правила семьи (Unity, Сайты, iPhone): живут один раз в brain-memory/global, название «Unity · Факт». В облаке их нет.
try {
  const vault = path.join(os.homedir(), 'cabbage', 'Projects', 'brain-memory');
  const fam = JSON.parse(read(path.join(vault, '_system', 'families.json')));
  const base = path.basename(home.replace(/\/\.claude\/worktrees\/.*$/, ''));
  // Unity и сайт видно по самой папке: список отставал от новых и переименованных игр
  const unity = fs.existsSync(path.join(dir, 'ProjectSettings', 'ProjectVersion.txt'));
  const site = ['vercel.json', '.vercel', 'next.config.js', 'next.config.mjs', 'next.config.ts', 'vite.config.js', 'vite.config.ts'].some((f) => fs.existsSync(path.join(dir, f)));
  const mine = Object.keys(fam).filter((f) => (f === 'Unity' && unity) || (f === 'Сайты' && site) || fam[f].some((p) => p.toLowerCase() === base.toLowerCase()));
  if (mine.length) {
    for (const f of fs.readdirSync(path.join(vault, 'global'))) {
      if (!f.endsWith('.md') || !f.includes(' · ')) continue;
      const title = f.slice(0, -3);
      const names = title.slice(0, title.indexOf(' · ')).split(',').map((x) => x.trim());
      if (!names.every((n) => fam[n]) || !names.some((n) => mine.includes(n)) || seen.has(title)) continue;
      seen.add(title);
      const m = /^importance: ([1-5])$/m.exec(read(path.join(vault, 'global', f)));
      entries.push({ title, rank: m ? +m[1] : 3 });
    }
  }
} catch {}
if (!entries.length) { if (recap) process.stdout.write(recap); process.exit(0); }
// важное сверху, внутри одной цифры порядок записей как в файле; не влезло в предел — хвост неважного заменяет одна строка
const sorted = entries.map((e, i) => [e, i]).sort((a, b) => b[0].rank - a[0].rank || a[1] - b[1])
  .map(([e]) => `- ${e.title.length > 110 ? e.title.slice(0, 109).replace(/\s+\S*$/, '') + '…' : e.title}`);

const name = path.basename(home);
const head = recap +
  `Память проекта ${name}: ${entries.length} записей в .claude/memory.md — решения Дениса, запреты, грабли и их причины, которых нет в коде.\n` +
  'Перед работой над темой из оглавления прочитай запись целиком: инструмент brain (read) или сам файл. ' +
  'Тема не из оглавления, другой проект или общая память — brain (search). ' +
  'Новое решение, запрет или граблю — brain (write) или в .claude/memory.md до строки END:memory.\n\n' +
  'Оглавление (важное сверху):\n';
let room = LIMIT - head.length - 120, n = 0;
while (n < sorted.length && room - sorted[n].length - 1 >= 0) { room -= sorted[n].length + 1; n++; }
const rest = sorted.length - n;
process.stdout.write(head + sorted.slice(0, n).join('\n') + '\n' +
  (rest ? `И ещё ${rest} записей поменьше важностью: по теме их найдёт brain (search), все названия — grep '^## ' .claude/memory.md\n` : ''));
