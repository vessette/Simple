// SessionStart hook (H7): mints this session's ID and lists the latest session
// logs, the two mechanical steps of CLAUDE.md's session start protocol.
//
// ID format: CC-<YYYYMMDD>-<4 lowercase alphanumerics>, dated in Central time,
// never one that already has a log in docs/sessions/. Runs on startup and
// /clear only (settings matcher); a resumed or compacted session keeps its ID.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { addContext, projectDir, run } = require('./lib');

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const RECENT = 5;

function centralDate(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}`;
}

function suffix() {
  return Array.from(crypto.randomBytes(4), (b) => ALPHABET[b % ALPHABET.length]).join('');
}

function sessionLogs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /^CC-.+\.md$/.test(f))
    .map((f) => ({ f, mtime: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
}

function mintId(taken, date = centralDate()) {
  for (let i = 0; i < 50; i += 1) {
    const id = `CC-${date}-${suffix()}`;
    if (!taken.has(`${id}.md`)) return id;
  }
  throw new Error('could not mint an unused session ID in 50 tries');
}

function message(root) {
  const dir = path.join(root, 'docs', 'sessions');
  const logs = sessionLogs(dir);
  const id = mintId(new Set(logs.map((l) => l.f)));
  const recent = logs.slice(0, RECENT).map((l) => `- docs/sessions/${l.f}`);
  return [
    `Session ID for this session: ${id} (minted by the session-start hook).`,
    `Log changes in docs/sessions/${id}.md and put the ID in commit bodies. See /session-log for the entry format.`,
    recent.length ? `Most recent session logs (newest first):\n${recent.join('\n')}` : 'No session logs yet.',
  ].join('\n');
}

if (require.main === module) {
  run('session-start', (input) => addContext('SessionStart', message(projectDir(input))));
}

module.exports = { centralDate, mintId, message };
