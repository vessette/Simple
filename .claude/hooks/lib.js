// Shared helpers for this repo's Claude Code hooks.
//
// Every hook reads one JSON object on stdin (the event payload Claude Code sends)
// and answers on stdout. Failure policy: a hook that hits an unexpected error
// writes the error class and message to stderr and exits 1. Claude Code reports
// that as a non-blocking hook error and lets the action go ahead, so a broken
// hook is visible but never bricks a session. Nothing is swallowed silently.
'use strict';

const fs = require('fs');
const path = require('path');

function readInput() {
  const raw = fs.readFileSync(0, 'utf8');
  return raw.trim() ? JSON.parse(raw) : {};
}

// The repo root: Claude Code sets CLAUDE_PROJECT_DIR for hooks.
function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd();
}

// A path relative to the repo root, with forward slashes, for matching.
function repoRelative(input, filePath) {
  const abs = path.resolve(projectDir(input), filePath);
  return path.relative(projectDir(input), abs).split(path.sep).join('/');
}

// PreToolUse: refuse the tool call and tell Claude why.
function denyTool(reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
}

// SessionStart / UserPromptSubmit: add text to Claude's context.
function addContext(eventName, text) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: eventName, additionalContext: text },
  }));
  process.exit(0);
}

function run(name, handler) {
  try {
    handler(readInput());
    process.exit(0);
  } catch (err) {
    process.stderr.write(`[hook:${name}] ${err.name || 'Error'}: ${err.message}\n`);
    process.exit(1);
  }
}

module.exports = { readInput, projectDir, repoRelative, denyTool, addContext, run };
