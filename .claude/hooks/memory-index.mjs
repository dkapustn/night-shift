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
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const block = (t) => {
  const b = t.indexOf('<!-- BEGIN:memory -->'), e = t.indexOf('<!-- END:memory -->', b + 1);
  return b >= 0 && e > b ? t.slice(b, e) : '';
};

// Что было в прошлый раз: итог последней сессии в этом проекте (вызовы mcp__ccd_turn__wrap_up в записях сессий на Маке).
// Только в новой сессии и только там, где есть эти записи; за 300 мс, иначе без него.
function lastRecap() {
  if (input.source && input.source !== 'startup') return '';
  const started = Date.now();
  const base = dir.replace(/\/\.claude\/worktrees\/.*$/, '');
  const enc = (p) => p.replace(/[^a-zA-Z0-9]/g, '-');
  const me = enc(base), up = enc(path.dirname(base));
  const root = path.join(os.homedir(), '.claude', 'projects');
  const files = [];
  for (const folder of fs.readdirSync(root)) {
    if (folder !== me && folder !== up && !folder.startsWith(me + '--claude-worktrees-')) continue;
    const here = path.join(root, folder);
    for (const f of fs.readdirSync(here)) {
      if (!f.endsWith('.jsonl') || f === `${input.session_id}.jsonl`) continue;
      const p = path.join(here, f);
      try { files.push({ p, t: fs.statSync(p).mtimeMs }); } catch {}
    }
  }
  files.sort((a, b) => b.t - a.t);
  const fresh = Date.now() - 45 * 86400_000;
  for (const { p, t } of files.slice(0, 40)) {
    if (t < fresh || Date.now() - started > 300) break;
    const fd = fs.openSync(p, 'r');
    let text = '';
    try {
      const size = fs.fstatSync(fd).size, n = Math.min(size, 150_000);
      const buf = Buffer.alloc(n);
      fs.readSync(fd, buf, 0, n, size - n);
      text = buf.toString('utf8');
    } finally { fs.closeSync(fd); }
    for (let at = text.lastIndexOf('"mcp__ccd_turn__wrap_up"'); at >= 0; at = text.lastIndexOf('"mcp__ccd_turn__wrap_up"', at - 1)) {
      const from = text.lastIndexOf('\n', at) + 1;
      const to = text.indexOf('\n', at);
      let row;
      try { row = JSON.parse(text.slice(from, to < 0 ? undefined : to)); } catch { continue; }
      if (row.type !== 'assistant' || !(row.cwd === base || String(row.cwd || '').startsWith(base + '/'))) continue;
      const part = (row.message?.content || []).find((c) => c.name === 'mcp__ccd_turn__wrap_up');
      const recap = String(part?.input?.recap || '').replace(/\s+/g, ' ').trim();
      if (!recap) continue;
      const when = new Date(row.timestamp).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      return `В прошлый раз в этом проекте (${when}): ${recap}\n\n`;
    }
  }
  return '';
}
let recap = '';
try { recap = lastRecap(); } catch {}

const entries = [];
const seen = new Set();
for (const text of [block(read(path.join(dir, '.claude', 'memory.md'))), block(read(path.join(dir, 'CLAUDE.md')))]) {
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
  const base = path.basename(dir.replace(/\/\.claude\/worktrees\/.*$/, ''));
  const mine = Object.keys(fam).filter((f) => fam[f].some((p) => p.toLowerCase() === base.toLowerCase()));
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
// важное сверху, внутри одной цифры порядок записей как в файле
const shown = entries.map((e, i) => [e, i]).sort((a, b) => b[0].rank - a[0].rank || a[1] - b[1]).map(([e]) => `- ${e.title}`);

const name = path.basename(dir);
process.stdout.write(recap +
  `Память проекта ${name}: ${entries.length} записей в .claude/memory.md — решения Дениса, запреты, грабли и их причины, которых нет в коде.\n` +
  'Перед работой над темой из оглавления прочитай запись целиком: инструмент brain (read) или сам файл. ' +
  'Тема не из оглавления, другой проект или общая память — brain (search). ' +
  'Новое решение, запрет или граблю — brain (write) или в .claude/memory.md до строки END:memory.\n\n' +
  'Оглавление (важное сверху):\n' + shown.join('\n') + '\n');
