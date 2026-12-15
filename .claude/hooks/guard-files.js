// PreToolUse hook on Edit, Write and NotebookEdit: refuses writes to files
// CLAUDE.md says must never be edited by hand (H2).
//
//   PROGRESS.md   sealed archive since 2026-08-23; each session logs to
//                 docs/sessions/CC-<id>.md instead
//   system/**     portal-owned, auto-generated state maps
//
// Only file-tool writes are covered. A shell redirect (`>> PROGRESS.md`) is not.
'use strict';

const { denyTool, repoRelative, run } = require('./lib');

const PROTECTED = [
  {
    test: (rel) => rel.toLowerCase() === 'progress.md',
    reason:
      'Blocked by CLAUDE.md: PROGRESS.md is a sealed archive. Read it for history, never append. ' +
      "Log this session's work in docs/sessions/CC-<id>.md (see /session-log).",
  },
  {
    test: (rel) => /^system\//i.test(rel),
    reason:
      'Blocked by CLAUDE.md: /system holds portal-owned, auto-generated state maps. Do not edit them by hand.',
  },
];

function findProtected(input, filePath) {
  if (!filePath) return null;
  const rel = repoRelative(input, filePath);
  if (rel.startsWith('..')) return null; // outside the repo
  return PROTECTED.find((p) => p.test(rel)) || null;
}

if (require.main === module) {
  run('guard-files', (input) => {
    const ti = input.tool_input || {};
    const hit = findProtected(input, ti.file_path || ti.notebook_path);
    if (hit) denyTool(hit.reason);
  });
}

module.exports = { findProtected };
