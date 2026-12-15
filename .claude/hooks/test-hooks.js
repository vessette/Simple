#!/usr/bin/env node
// Tests for this repo's Claude Code hooks. One command:  node .claude/hooks/test-hooks.js
//
// Each case runs a hook script the way Claude Code does (JSON on stdin) and
// checks the outcome: 'deny' (PreToolUse refusal), 'allow' (no output, exit 0),
// or a custom check on the parsed stdout. Exits 1 if any case fails.
'use strict';

const { spawnSync } = require('child_process');
const path = require('path');

const HOOKS = __dirname;
const ROOT = path.resolve(HOOKS, '..', '..');

function runHook(script, payload, env = {}) {
  const res = spawnSync(process.execPath, [path.join(HOOKS, script)], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT, ...env },
    timeout: 15000,
  });
  let out = null;
  if (res.stdout.trim()) out = JSON.parse(res.stdout);
  return { code: res.status, out, stderr: res.stderr };
}

function outcome(r) {
  if (r.code !== 0) return `exit ${r.code}: ${r.stderr.trim()}`;
  if (!r.out) return 'allow';
  const hso = r.out.hookSpecificOutput || {};
  if (hso.permissionDecision === 'deny') return 'deny';
  if (r.out.decision === 'block') return 'block';
  return 'output';
}

const bash = (command) => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } });
const write = (file_path) => ({ hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path, content: 'x' } });

const cases = [];
const t = (name, script, payload, expected, env) => cases.push({ name, script, payload, expected, env });

// H1: shared-tree git commands
t('H1 git add -A', 'guard-bash.js', bash('git add -A'), 'deny');
t('H1 git add --all after cd', 'guard-bash.js', bash('cd repo && git add --all'), 'deny');
t('H1 git add .', 'guard-bash.js', bash('git add .'), 'deny');
t('H1 git -C dir add .', 'guard-bash.js', bash('git -C "some dir" add . && git commit -m x'), 'deny');
t('H1 git stash', 'guard-bash.js', bash('git stash'), 'deny');
t('H1 git stash pop', 'guard-bash.js', bash('git status; git stash pop'), 'deny');
t('H1 allows git add explicit paths', 'guard-bash.js', bash('git add CLAUDE.md docs/sessions/CC-1.md'), 'allow');
t('H1 allows ./relative path', 'guard-bash.js', bash('git add ./scripts/x.js'), 'allow');
t('H1 allows git stash list', 'guard-bash.js', bash('git stash list'), 'allow');
t('H1 allows grep for the words', 'guard-bash.js', bash('grep -n "git stash" CLAUDE.md'), 'allow');
t('H1 ignores heredoc commit text', 'guard-bash.js',
  bash("git commit -F - <<'EOF'\nnever git stash or git add -A\nEOF"), 'allow');
t('H1 PowerShell tool too', 'guard-bash.js',
  { hook_event_name: 'PreToolUse', tool_name: 'PowerShell', tool_input: { command: 'git add -A' } }, 'deny');

// H4: raw production deploys
t('H4 docker compose up --build', 'guard-bash.js', bash('docker compose up -d --build'), 'deny');
t('H4 docker-compose with -f', 'guard-bash.js', bash('docker-compose -f prod.yml up --build -d'), 'deny');
t('H4 inside ssh string', 'guard-bash.js', bash('ssh deploy@host "cd /srv/app && docker compose up -d --build"'), 'deny');
t('H4 ssh first word', 'guard-bash.js', bash('ssh host "docker compose up -d --build"'), 'deny');
t('H4 allows deploy-prod.sh', 'guard-bash.js', bash('ssh host "cd /srv/app && DRY_RUN=1 scripts/deploy-prod.sh"'), 'allow');
t('H4 allows compose up without build', 'guard-bash.js', bash('docker compose up -d'), 'allow');
t('H4 allows compose ps', 'guard-bash.js', bash('docker compose ps'), 'allow');

// H2: protected files
t('H2 PROGRESS.md', 'guard-files.js', write(path.join(ROOT, 'PROGRESS.md')), 'deny');
t('H2 relative progress.md', 'guard-files.js', write('progress.md'), 'deny');
t('H2 system/ map', 'guard-files.js', write(path.join(ROOT, 'system', 'ui', 'ui_map.json')), 'deny');
t('H2 allows session log', 'guard-files.js', write(path.join(ROOT, 'docs', 'sessions', 'CC-1.md')), 'allow');
t('H2 allows docs/system-notes.md', 'guard-files.js', write(path.join(ROOT, 'docs', 'system-notes.md')), 'allow');
t('H2 allows file outside repo', 'guard-files.js', write(path.join(ROOT, '..', 'PROGRESS.md')), 'allow');
t('H2 empty payload', 'guard-files.js', {}, 'allow');

// Extra suites added by later hooks register themselves here.
for (const extra of ['test-hooks.extra.js']) {
  try { require(path.join(HOOKS, extra))(t, { ROOT, runHook }); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
}

let failed = 0;
for (const c of cases) {
  const r = runHook(c.script, c.payload, c.env);
  const got = outcome(r);
  const ok = typeof c.expected === 'function' ? c.expected(r) : got === c.expected;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name}${ok ? '' : `  (expected ${typeof c.expected === 'function' ? 'check' : c.expected}, got ${got})`}`);
}
console.log(`\n${cases.length - failed}/${cases.length} passed`);
process.exit(failed ? 1 : 0);
