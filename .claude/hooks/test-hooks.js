#!/usr/bin/env node
// Tests for this repo's Claude Code hooks. One command:  node .claude/hooks/test-hooks.js
//
// Each case runs a hook script the way Claude Code does (JSON on stdin) and
// checks the outcome: 'deny' (PreToolUse refusal), 'allow' (no output, exit 0),
// or a custom check on the parsed stdout. Exits 1 if any case fails.
'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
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

// H5: brief at the end of every reply (Stop)
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'hook-tests-'));
function transcript(name, entries) {
  const p = path.join(TMP, `${name}.jsonl`);
  fs.writeFileSync(p, entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
  return p;
}
const user = (text) => ({ type: 'user', message: { role: 'user', content: text } });
const toolResult = () => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } });
const said = (text) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } });
const BRIEF = 'Done.\n\n---\n\n# \u{1F9ED} Task\n\n**Status:** ok';
const stop = (extra) => ({ hook_event_name: 'Stop', stop_hook_active: false, ...extra });

t('H5 blocks reply without brief', 'check-brief.js', stop({ last_assistant_message: 'All done, the file is updated.' }), 'block');
t('H5 allows reply with brief', 'check-brief.js', stop({ last_assistant_message: BRIEF }), 'allow');
t('H5 allows short clarifying question', 'check-brief.js', stop({ last_assistant_message: 'Which branch should this go on?' }), 'allow');
t('H5 blocks long text ending in a question', 'check-brief.js',
  stop({ last_assistant_message: `${'x'.repeat(700)} Want me to commit?` }), 'block');
t('H5 never blocks twice in a turn', 'check-brief.js',
  { hook_event_name: 'Stop', stop_hook_active: true, last_assistant_message: 'no brief' }, 'allow');
t('H5 reads transcript: last text has brief', 'check-brief.js',
  stop({ transcript_path: transcript('ok', [user('go'), said('working'), toolResult(), said(BRIEF)]) }), 'allow');
t('H5 reads transcript: last text lacks brief', 'check-brief.js',
  stop({ transcript_path: transcript('bad', [user('go'), said('working'), toolResult(), said('Finished.')]) }), 'block');
t('H5 transcript: no text this turn', 'check-brief.js',
  stop({ transcript_path: transcript('none', [said('old reply'), user('go'), toolResult()]) }), 'allow');
t('H5 transcript missing', 'check-brief.js', stop({ transcript_path: path.join(TMP, 'nope.jsonl') }), 'allow');

// H6: live PR state on every prompt (UserPromptSubmit)
const fixture = path.join(TMP, 'prs.json');
fs.writeFileSync(fixture, JSON.stringify([
  { number: 112, title: 'Living pages', state: 'MERGED', mergedAt: '2026-12-14T21:14:00Z', url: 'https://github.com/o/r/pull/112' },
  { number: 113, title: 'Hooks', state: 'OPEN', mergedAt: null, url: 'https://github.com/o/r/pull/113' },
]));
const ctx = (r) => (r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.additionalContext) || '';
const prompt = { hook_event_name: 'UserPromptSubmit', prompt: 'hi' };
t('H6 lists PRs with Central merge time', 'pr-status.js', prompt,
  (r) => r.code === 0 && /#112 MERGED 3:14 PM CST on 2026-12-14/.test(ctx(r)) && /#113 OPEN: Hooks/.test(ctx(r)),
  { HOOK_GH_FIXTURE: fixture });
t('H6 says unavailable when gh is missing', 'pr-status.js', prompt,
  (r) => r.code === 0 && /PR state unavailable/.test(ctx(r)),
  { HOOK_GH_BIN: path.join(TMP, 'no-such-gh') });
t('H6 empty list', 'pr-status.js', prompt,
  (r) => r.code === 0 && /No pull requests/.test(ctx(r)),
  { HOOK_GH_FIXTURE: (fs.writeFileSync(path.join(TMP, 'empty.json'), '[]'), path.join(TMP, 'empty.json')) });

// H3: session log in every gated commit (runs against a throwaway git repo)
const REPO = path.join(TMP, 'repo');
const sh = (args) => spawnSync('git', args, { cwd: REPO, encoding: 'utf8' });
fs.mkdirSync(path.join(REPO, 'scripts'), { recursive: true });
fs.mkdirSync(path.join(REPO, 'docs', 'sessions'), { recursive: true });
sh(['init', '-q']);
for (const f of ['scripts/a.js', 'scripts/b.js', 'docs/sessions/CC-1.md', 'docs/guide.md', 'CLAUDE.md']) {
  fs.writeFileSync(path.join(REPO, f), 'x\n');
}
const inRepo = { CLAUDE_PROJECT_DIR: REPO };
sh(['add', 'scripts/a.js']);
t('H3 blocks staged script without log', 'guard-bash.js', bash('git commit -m "x"'), 'deny', inRepo);
t('H3 allows when add stages the log in the same command', 'guard-bash.js',
  bash('git add docs/sessions/CC-1.md && git commit -m "x"'), 'allow', inRepo);
t('H3 blocks when add stages only gated files', 'guard-bash.js',
  bash('git add scripts/b.js docs/guide.md && git commit -m x'), 'deny', inRepo);
t('H3 ignores non-commit commands', 'guard-bash.js', bash('git status'), 'allow', inRepo);
t('H3 commit text in heredoc does not matter', 'guard-bash.js',
  bash("git add \"docs/sessions/CC-1.md\" && git commit -F - <<'EOF'\nscripts/x\nEOF"), 'allow', inRepo);
const REPO2 = path.join(TMP, 'repo2');
fs.mkdirSync(REPO2);
spawnSync('git', ['init', '-q'], { cwd: REPO2 });
fs.writeFileSync(path.join(REPO2, 'CLAUDE.md'), 'x\n');
spawnSync('git', ['add', 'CLAUDE.md'], { cwd: REPO2 });
t('H3 allows commits outside gated folders', 'guard-bash.js', bash('git commit -m x'), 'allow', { CLAUDE_PROJECT_DIR: REPO2 });
t('H3 allows nothing staged', 'guard-bash.js', bash('git commit -m x'), 'allow',
  { CLAUDE_PROJECT_DIR: (fs.mkdirSync(path.join(TMP, 'repo3')), spawnSync('git', ['init', '-q'], { cwd: path.join(TMP, 'repo3') }), path.join(TMP, 'repo3')) });

// H7: session ID minted at startup
const sessCtx = (r) => (r.out && r.out.hookSpecificOutput && r.out.hookSpecificOutput.additionalContext) || '';
t('H7 mints an ID and lists recent logs', 'session-start.js', { hook_event_name: 'SessionStart', source: 'startup' },
  (r) => r.code === 0 && /Session ID for this session: CC-\d{8}-[a-z0-9]{4}\b/.test(sessCtx(r)) && /docs\/sessions\/CC-1\.md/.test(sessCtx(r)),
  inRepo);
t('H7 works with no sessions folder', 'session-start.js', { hook_event_name: 'SessionStart', source: 'startup' },
  (r) => r.code === 0 && /No session logs yet/.test(sessCtx(r)), { CLAUDE_PROJECT_DIR: REPO2 });
const { mintId } = require(path.join(HOOKS, 'session-start.js'));
t('H7 never reuses a taken ID', 'session-start.js', {}, () => {
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) { const id = mintId(seen, '20261214'); if (seen.has(`${id}.md`)) return false; seen.add(`${id}.md`); }
  return true;
});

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
