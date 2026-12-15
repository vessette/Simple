// UserPromptSubmit hook (H6): adds the live state of the last 5 PRs to every
// message, so a reply never repeats "open, waiting for your merge" from an
// earlier turn (CLAUDE.md: check a PR's merge state before mentioning it).
//
// Runs `gh pr list` with an 8-second timeout. If gh is missing, signed out or
// offline, the context says so instead of listing stale PRs, and the prompt
// goes ahead. Times are written in Central, per CLAUDE.md.
//
// Test overrides: HOOK_GH_FIXTURE (a JSON file used instead of calling gh)
// and HOOK_GH_BIN (the gh executable).
'use strict';

const fs = require('fs');
const { spawnSync } = require('child_process');
const { addContext, projectDir, run } = require('./lib');

const FIELDS = 'number,title,state,mergedAt,url';
const TIMEOUT_MS = 8000;

function central(iso) {
  const d = new Date(iso);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short',
  }).formatToParts(d).map((p) => [p.type, p.value]));
  return `${parts.hour}:${parts.minute} ${parts.dayPeriod} ${parts.timeZoneName} on ${parts.year}-${parts.month}-${parts.day}`;
}

function fetchPrs(cwd) {
  if (process.env.HOOK_GH_FIXTURE) {
    return { prs: JSON.parse(fs.readFileSync(process.env.HOOK_GH_FIXTURE, 'utf8')) };
  }
  const gh = process.env.HOOK_GH_BIN || 'gh';
  const res = spawnSync(gh, ['pr', 'list', '--state', 'all', '--limit', '5', '--json', FIELDS], {
    cwd, encoding: 'utf8', timeout: TIMEOUT_MS,
  });
  if (res.error) return { error: `${res.error.code || res.error.name}: ${res.error.message}` };
  if (res.status !== 0) return { error: (res.stderr || `gh exited ${res.status}`).trim().split('\n')[0] };
  return { prs: JSON.parse(res.stdout || '[]') };
}

function describe(result, now = new Date()) {
  const header = `Live PR state from gh at ${central(now.toISOString())}. ` +
    'Use this, not earlier replies, before naming a PR or asking for a merge.';
  if (result.error) return `${header}\nPR state unavailable (${result.error}). Run gh pr view <n> --json state,mergedAt before naming a PR.`;
  if (!result.prs.length) return `${header}\nNo pull requests in this repo.`;
  const lines = result.prs.map((p) => {
    const when = p.state === 'MERGED' && p.mergedAt ? ` ${central(p.mergedAt)}` : '';
    return `- #${p.number} ${p.state}${when}: ${p.title} (${p.url})`;
  });
  return [header, ...lines].join('\n');
}

if (require.main === module) {
  run('pr-status', (input) => {
    addContext('UserPromptSubmit', describe(fetchPrs(projectDir(input))));
  });
}

module.exports = { central, describe };
