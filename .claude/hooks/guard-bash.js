// PreToolUse hook on Bash and PowerShell: refuses shell commands CLAUDE.md forbids.
//
//   H1  git add -A / --all / .  and  git stash   (shared working tree)
//   H4  docker compose ... up --build            (raw production deploy)
//   H3  git commit touching backend/ frontend/ scripts/ nginx/ directives/ docs/
//       without a docs/sessions/ log; counts what is staged, what `git add`
//       stages earlier in the same command, and `-a` changes
//
// A rule matches only where a command starts: the start of the line, after
// ; & | ( or a newline, or as the first word of an `ssh host "..."` or
// `bash -c "..."` string. So `grep "git stash" CLAUDE.md` is not refused.
// Heredoc bodies (commit messages, file contents) are removed before matching.
'use strict';

const { spawnSync } = require('child_process');
const { denyTool, projectDir, run } = require('./lib');

// Where a command can start, plus optional sudo / env / VAR=value prefixes.
const START =
  String.raw`(?:^|[;&|(\n]\s*|(?:ssh(?:\s+-\S+)*\s+\S+|(?:ba)?sh\s+-c)\s+["'])\s*` +
  String.raw`(?:(?:sudo|env)\s+|[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*`;
const GIT = String.raw`git(?:\s+-C\s+(?:"[^"]*"|'[^']*'|\S+))?\s+`;
const ARGS = String.raw`[^;&|\n]*?`;

const RULES = [
  {
    id: 'H1',
    re: new RegExp(START + GIT + 'add' + ARGS + String.raw`\s(?:-A|--all|\.)(?=\s|$|[;&|"'])`, 'm'),
    reason:
      'Blocked by CLAUDE.md (Concurrent-instance safety): never `git add -A`, `--all` or `.`. ' +
      'Other sessions may have uncommitted work in this tree. Stage explicit paths: `git add <file> <file>`.',
  },
  {
    id: 'H1',
    re: new RegExp(START + GIT + String.raw`stash\b(?!\s+(?:list|show)\b)`, 'm'),
    reason:
      'Blocked by CLAUDE.md (Concurrent-instance safety): never `git stash` in this shared tree. ' +
      "It captures other sessions' work, and popping it elsewhere takes their changes.",
  },
  {
    id: 'H4',
    re: new RegExp(START + String.raw`docker(?:-compose|\s+compose)\b` + ARGS + String.raw`\bup\b` + ARGS + '--build', 'm'),
    reason:
      'Blocked by CLAUDE.md (Tooling Assumptions): do not run `docker compose ... up --build` directly. ' +
      'Concurrent deploys have collided and left the backend down. Use `scripts/deploy-prod.sh` (see /deploy-prod).',
  },
];

// Remove heredoc bodies: <<EOF ... EOF, <<'EOF', <<"EOF", <<-EOF.
function stripHeredocs(cmd) {
  return cmd.replace(/<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(?=\n|$)/g, '<<HEREDOC');
}

function findViolation(command) {
  const cmd = stripHeredocs(command);
  return RULES.find((rule) => rule.re.test(cmd)) || null;
}

// H3: a commit that touches gated folders must also carry a session log.
const COMMIT_RE = new RegExp(START + GIT + String.raw`commit\b([^;&|\n]*)`, 'm');
const ADD_RE = new RegExp(START + GIT + String.raw`add\b([^;&|\n]*)`, 'gm');
const GATED = ['backend/', 'frontend/', 'scripts/', 'nginx/', 'directives/', 'docs/'];
const isSessionLog = (p) => /^docs\/sessions(\/|$)/.test(p);
const isGated = (p) => !isSessionLog(p) && GATED.some((g) => p === g.slice(0, -1) || p.startsWith(g));

function words(args) {
  return (args.match(/"[^"]*"|'[^']*'|\S+/g) || [])
    .map((w) => w.replace(/^["']|["']$/g, ''))
    .filter((w) => w && !w.startsWith('-'))
    .map((w) => w.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/$/, ''));
}

function git(cwd, args) {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 5000 });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr.trim()}`);
  return res.stdout.split('\n').map((s) => s.trim()).filter(Boolean);
}

function commitGateViolation(command, cwd) {
  const cmd = stripHeredocs(command);
  const commit = COMMIT_RE.exec(cmd);
  if (!commit) return null;
  const paths = new Set(git(cwd, ['diff', '--cached', '--name-only']));
  if (/(^|\s)(-a|--all)(\s|$)/.test(commit[1]) || /(^|\s)-[a-zA-Z]*a[a-zA-Z]*(\s|$)/.test(commit[1])) {
    git(cwd, ['diff', '--name-only']).forEach((p) => paths.add(p));
  }
  for (const m of cmd.slice(0, commit.index).matchAll(ADD_RE)) words(m[1]).forEach((p) => paths.add(p));
  const all = [...paths];
  const gated = all.filter(isGated);
  if (!gated.length || all.some(isSessionLog)) return null;
  return 'Blocked by CLAUDE.md (session log gate): this commit touches ' +
    `${gated.slice(0, 3).join(', ')}${gated.length > 3 ? ' and more' : ''} but no docs/sessions/CC-<id>.md. ` +
    "Add an entry to this session's log and stage it with the commit (see /session-log).";
}

if (require.main === module) {
  run('guard-bash', (input) => {
    const command = (input.tool_input && input.tool_input.command) || '';
    const hit = findViolation(command);
    if (hit) denyTool(hit.reason);
    const gate = commitGateViolation(command, projectDir(input));
    if (gate) denyTool(gate);
  });
}

module.exports = { findViolation, stripHeredocs, commitGateViolation };
