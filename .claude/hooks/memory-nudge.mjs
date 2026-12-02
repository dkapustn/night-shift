// Напоминание пополнить память. Хук Stop Claude Code: срабатывает, когда Claude закончил ответ.
//
// Если с прошлой проверки в разговоре шла работа (правки файлов или коммит), а в память
// ничего не записано, хук один раз останавливает конец ответа и просит Claude проверить,
// нет ли нового решения, запрета или грабли. Нечего записать — Claude просто заканчивает.
// Разговор без работы хук не трогает, чтобы не тратить лимиты.
//
// Копию кладёт в каждый проект `sync-core.mjs` (.claude/hooks/memory-nudge.mjs + Stop в
// .claude/settings.json), поэтому оно работает и с Мака, и в облаке. В ~/.claude/settings.json
// стоит запуск с --global для разговоров вне проектов; внутри проекта он уступает проектному.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const WORK_EDITS = 3;   // столько правок файлов без записи в память — уже повод спросить

// С 09.11.2026 на Маке запоминает Писец (_system/scribe.mjs, хук after-turn), шагов сессии это не тратит. Напоминание осталось только для облака.
if (fs.existsSync(path.join(os.homedir(), 'cabbage', 'Projects', 'brain-memory', '_system', 'scribe.mjs'))) process.exit(0);

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
if (input.stop_hook_active) process.exit(0);

if (process.argv.includes('--global')) {
  const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || '';
  if (dir && fs.existsSync(path.join(dir, '.claude', 'hooks', 'memory-nudge.mjs'))) process.exit(0);
}

const file = input.transcript_path;
if (!file || !fs.existsSync(file)) process.exit(0);

const stateDir = path.join(os.homedir(), '.claude', 'memory-nudge');
const stateFile = path.join(stateDir, `${input.session_id || 'unknown'}.json`);
let state = { line: 0 };
try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch {}

const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
// Запись в память — правка .claude/memory.md (или старого места, CLAUDE.md), файла в
// brain-memory/global/, ГЛАВНОЕ.md или вызов инструмента brain → write.
const MEMORY_FILE = /\.claude[\\/]memory\.md$|(^|[\\/])CLAUDE\.md$|brain-memory[\\/]global[\\/]|ГЛАВНОЕ\.md$/;
const isMemory = (part) => {
  const inp = part.input || {};
  if (/^mcp__brain__write$/.test(part.name)) return true;
  if (/^(Edit|Write|MultiEdit)$/.test(part.name)) return MEMORY_FILE.test(inp.file_path || '');
  if (part.name === 'Bash') {
    const c = inp.command || '';
    return /brain-memory[\\/]global[\\/]|ГЛАВНОЕ\.md|\.claude[\\/]memory\.md/.test(c) || (/CLAUDE\.md/.test(c) && /END:memory/.test(c));
  }
  return false;
};

let edits = 0;
let committed = false;
for (let i = state.line; i < lines.length; i++) {
  let row;
  try { row = JSON.parse(lines[i]); } catch { continue; }
  const content = row?.message?.content;
  if (row.type !== 'assistant' || !Array.isArray(content)) continue;
  for (const part of content) {
    if (part.type !== 'tool_use') continue;
    const text = JSON.stringify(part.input || {});
    if (isMemory(part)) { edits = 0; committed = false; continue; }
    if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(part.name)) edits++;
    if (part.name === 'Bash' && /git\s+commit/.test(text)) committed = true;
  }
}

if (edits < WORK_EDITS && !committed) process.exit(0);

fs.mkdirSync(stateDir, { recursive: true });
fs.writeFileSync(stateFile, JSON.stringify({ line: lines.length }));

process.stdout.write(JSON.stringify({
  decision: 'block',
  reason:
    'Проверка памяти: в этом разговоре шла работа, а в память ничего не записано. ' +
    'Есть ли новое решение Дениса, запрет, грабля или причина, которых нет ни в коде, ни в памяти? ' +
    'Если есть — запиши инструментом brain (write): о проекте — в его память, о самом Денисе — в «Общее». ' +
    'Без инструмента (в облаке) — в .claude/memory.md проекта перед строкой END:memory ' +
    '(заголовок «## » с самим фактом коротко, у каждой записи свой; под ним *крючок* (с ГГГГ-ММ-ДД), потом «Почему» и «Как применять»). ' +
    'Есть старая запись на ту же тему — перепиши её, а не добавляй вторую. Одной строкой скажи, что записал. ' +
    'Если нового нет — ничего не пиши и не упоминай эту проверку, просто закончи.',
}));
