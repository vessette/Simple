// Drift guard: every capability brief that claims a test count states the real one.
//
// WHY THIS EXISTS. Each brief ends with a line like "Tests: foo.test.js, 6 tests". A brief is
// what the accountable manager reads, and the count is the evidence for "this is tested", so a
// wrong one quietly weakens every other claim on the page. On 2026-12-09 five of the 29 briefs
// that quote a count were out of date: churn-risk said 6 and had 7, enrollment-checkout 10 and
// had 11, seat-capacity 5 and had 6, strategy-call-no-show 14 and had 16, team-licenses 7 and
// had 8. Every one UNDERSTATED, because tests were added and the sentence was not revisited.
//
// Understating is the harmless direction and it is still a defect: nobody can tell by looking
// whether a stale number is an understatement or an overstatement, so neither can be trusted.
//
// The count is taken the same way the brief means it: `test(` declarations across that
// capability's own *.test.js files. Validated on 2026-12-09 against `node --test` for all 32
// capabilities, agreeing on every one. A brief that quotes no count is not required to.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const DECL = /^\s*test\s*\(/gm;
const CLAIM = /(\d+)\s+tests\b/;

function capabilityFolders() {
  return fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

function declaredTests(folder) {
  const dir = path.join(ROOT, folder);
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.test.js'))
    .reduce((n, f) => n + (fs.readFileSync(path.join(dir, f), 'utf8').match(DECL) || []).length, 0);
}

/** The briefs in one folder that quote a count, as [file, claimed, line]. */
function claims(folder) {
  const dir = path.join(ROOT, folder);
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = CLAIM.exec(line);
      if (m) out.push([f, Number(m[1]), i + 1]);
    });
  }
  return out;
}

test('every capability brief that claims a test count states the real one', () => {
  const wrong = [];
  for (const folder of capabilityFolders()) {
    const actual = declaredTests(folder);
    for (const [file, claimed, line] of claims(folder)) {
      if (claimed !== actual) wrong.push(`${folder}/${file}:${line} claims ${claimed}, actual ${actual}`);
    }
  }
  assert.deepStrictEqual(wrong, [], `Stale test counts in capability briefs:\n  ${wrong.join('\n  ')}`);
});

test('the guard is actually looking at something, so a silent zero cannot pass it', () => {
  const folders = capabilityFolders();
  assert.ok(folders.length >= 30, `expected at least 30 capability folders, found ${folders.length}`);
  const counted = folders.filter((f) => claims(f).length > 0);
  assert.ok(counted.length >= 25, `expected at least 25 briefs quoting a count, found ${counted.length}`);
  assert.ok(folders.every((f) => declaredTests(f) > 0), 'every capability folder should declare at least one test');
});
