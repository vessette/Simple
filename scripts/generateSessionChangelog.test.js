// Run: node --test scripts/generateSessionChangelog.test.js
const test = require('node:test');
const assert = require('node:assert');
const { parseEntries } = require('./generateSessionChangelog');

test('per-entry Verification line still works', () => {
  const [e] = parseEntries('- [x] Did a thing\n- Date: 2026-12-14\n- Verification: tests pass\n');
  assert.equal(e.verification, 'tests pass');
  assert.equal(e.date, '2026-12-14');
});

test('a group\'s **Evidence** block fills every entry in it, with the heading time', () => {
  const md = [
    '## Release 1 (8:20 PM CST)', '',
    '- [x] First change', '- [x] Second change', '- Files (outside): `a.js`', '',
    '**Evidence**', '- 10 tests pass', '- live check matched', '',
    '## Release 2 (8:30 PM CST)', '', '- [x] Third change', '- Evidence: diff empty',
  ].join('\n');
  const [a, b, c] = parseEntries(md);
  assert.equal(a.verification, '10 tests pass · live check matched');
  assert.equal(b.verification, a.verification);
  assert.equal(a.date, '8:20 PM CST');
  assert.match(b.notes, /Files: `a\.js`/);
  assert.equal(c.verification, 'diff empty');
  assert.equal(c.date, '8:30 PM CST');
});

test('an entry with no evidence anywhere stays blank, so the warning still fires', () => {
  const [e] = parseEntries('## Group (9:00 PM CST)\n- [x] Unproven change\n');
  assert.equal(e.verification, '');
});

test('renderHtml takes its own heading and source line', () => {
  const { renderHtml } = require('./generateSessionChangelog');
  const html = renderHtml('CC-1', parseEntries('- [x] A\n- Verification: ok\n'), { heading: 'Instruction changes', source: 'two logs' });
  assert.match(html, /<h1>Instruction changes<\/h1>/);
  assert.match(html, /Sourced from <code>two logs<\/code>/);
  assert.match(html, /Central/);
});

test('a Why line is read and shown as its own row', () => {
  const { renderHtml } = require('./generateSessionChangelog');
  const [e] = parseEntries('- [x] A\n  - Why: it was missing\n  - Verification: ok\n');
  assert.equal(e.why, 'it was missing');
  assert.match(renderHtml('CC-1', [e]), /<span class="k">Why<\/span><span class="v">it was missing<\/span>/);
});
