// PreToolUse hook on Bash and PowerShell: refuses shell commands CLAUDE.md forbids.
//
//   H1  git add -A / --all / .  and  git stash   (shared working tree)
//   H4  docker compose ... up --build            (raw production deploy)
//
// A rule matches only where a command starts: the start of the line, after
// ; & | ( or a newline, or as the first word of an `ssh host "..."` or
// `bash -c "..."` string. So `grep "git stash" CLAUDE.md` is not refused.
// Heredoc bodies (commit messages, file contents) are removed before matching.
'use strict';

const { denyTool, run } = require('./lib');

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

if (require.main === module) {
  run('guard-bash', (input) => {
    const command = (input.tool_input && input.tool_input.command) || '';
    const hit = findViolation(command);
    if (hit) denyTool(hit.reason);
  });
}

module.exports = { findViolation, stripHeredocs };
