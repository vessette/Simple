---
name: session-log
description: How to keep this repo's per-session progress log, docs/sessions/CC-<id>.md: the session start protocol, the required entry format, the verification-evidence rule, the end-of-session audit, the HTML change report (scripts/generateSessionChangelog.js), the autonomy-log fields, and why PROGRESS.md is sealed. Use at the start of a session, after finishing any change, before committing, and before ending a session.
---

# Session log

Moved from CLAUDE.md on 2026-12-14. CLAUDE.md keeps the hard gate in a few lines; this skill holds the procedure. Hooks in `.claude/hooks/` now do the mechanical parts: `session-start.js` mints the Session ID and lists recent logs, `guard-bash.js` refuses a commit to gated folders without a session log and refuses `git add -A` and `git stash`, and `guard-files.js` refuses writes to `PROGRESS.md`.

## Logging, Reporting & Progress Tracking

This section is **gated**. Failure to update progress is a process violation, not an oversight, and blocks Definition of Done.

### Per-change autonomy log (target)

When the autonomy log writer lands in `/backend`, every change appends one entry to `/tmp/autonomy_log.json`:

```json
{
  "timestamp": "ISO-8601",
  "change_summary": "what was done",
  "files_touched": ["..."],
  "assumptions": ["..."],
  "confidence": 0.0,
  "tests_added": ["..."],
  "directives_updated": ["..."],
  "escalation_triggered": false
}
```

Until that writer exists, Claude must include the same information in the commit message body and the corresponding session-log note. The autonomy_log gate becomes a hard Definition of Done requirement once the writer ships.

### Progress log update rule (HARD GATE, ENFORCED NOW)

After every completed implementation change, before marking the change "done" in any sense, Claude MUST update **this session's progress log**. Non-compliance is a violation, not a forgetting.

**Where the log lives (changed 2026-08-23):** one markdown file per session at

```
docs/sessions/CC-<YYYYMMDD>-<id>.md
```

named for your Session ID. Create it on your first logged change. `PROGRESS.md` at the repo root is a **sealed archive** of everything written before the cutover: read it for history, never append to it.

**Why it changed:** every session used to append to one shared `PROGRESS.md`, so nearly every PR touched the same region of the same file. `.gitattributes` sets `merge=union`, but git honours merge drivers **locally only** — GitHub recomputes mergeability with a plain three-way merge and reports `CONFLICTING`. Clearing that needs a push, and branch protection sets both `dismiss_stale_reviews` and `require_last_push_approval`, so the push **permanently destroys the approval**. That cost four approvals in one week and once stranded thirteen at a time. Per-session files remove the shared write target entirely.

**What goes in the log:** code, prompts that ship, infra/config that affects runtime, in-repo docs.

**What does NOT go in the log:** Basecamp ticket creation, ad-hoc data pulls, memory file additions, discovery/dry-run script outputs that don't ship, external API calls that don't land code, deploy commands shipping already-tracked code.

**Required entry format** (append under the relevant task within your own session file):

```markdown
- [x] <task name>
  - Date: YYYY-MM-DD
  - Session: CC-<YYYYMMDD>-<id>
  - What changed: <one line>
  - Verification: <test name | deploy URL | "user confirmed" | "TypeScript passes">
  - Notes: <only if blocker, deviation, or non-obvious decision>
```

**Hard gates:**
1. **No code change is "done" without an entry in this session's log.** Definition of Done explicitly blocks on this.
2. **No `[x]` mark without verification evidence on the same line.** Forbidden: marking complete based on intent. Required: a concrete artifact (test result, deploy confirmation, user statement, or `tsc` pass).
3. **Every commit that touches `/backend`, `/frontend`, `/scripts`, `/nginx`, `/directives`, or `/docs` must also touch `docs/sessions/CC-<id>.md`.** If it doesn't, the change is incomplete. (`docs/sessions/` itself is exempt — the log is not work needing its own log.)
4. **End-of-session audit (REQUIRED):** Before ending any session, Claude must:
   - List every file modified in the session
   - Confirm each modification has a corresponding entry in `docs/sessions/CC-<id>.md`
   - If any entry is missing, write it before ending
   - State explicitly in the session-end summary: "Session CC-<id>: progress audit: N changes, N entries, audit clean."

Gate 2 is file-agnostic and unchanged by the migration: evidence, not intent, is what makes a box tick.

If `docs/sessions/CC-<id>.md` does not exist, create it before marking any work done. Do not recreate or append to `PROGRESS.md`.

### Catch-up rule

If a session has done implementation work without updating its log along the way, write a single end-of-session entry covering everything that landed, dated for the day the work was done. Better to log late than not at all.

### Session start protocol

At the start of every session:
1. **Mint a unique Session ID before any logged work.** Format: `CC-<YYYYMMDD>-<4 random alphanumerics>` (e.g. `CC-20260522-7f3a`). Generate the random suffix fresh each session — never reuse one; `ls docs/sessions/` shows what is taken. Your log file is `docs/sessions/<SessionID>.md`, and the ID goes in commit bodies too.
2. Read `CLAUDE.md` (this file) fully
3. **Orient on recent progress — do NOT read the whole archive.** `PROGRESS.md` is ~5 MB / roughly 1.28M tokens; the old instruction to "read it fully" has been physically impossible for months, and pretending otherwise taught sessions to skip the step entirely. Instead:
   - `ls -t docs/sessions/CC-*.md | head -5` — the last few sessions' logs, which are small enough to actually read
   - `grep -n "<feature you're touching>" PROGRESS.md` — targeted search of the archive for history on your specific area
4. Summarize current state and the first unchecked task (lead with your Session ID)
5. **Make no code changes during this step**

### Concurrent-instance safety

**This is now structural, not honour-system.** Multiple Claude instances run against this repo at once. The old rules asked every session to behave politely around a file they were all writing to simultaneously — re-read the tail before appending, only touch your own entries, never tidy someone else's. Politeness enforced by instruction fails eventually, and it did.

Under per-session files a session **physically cannot** write to another session's log, because it writes only the file bearing its own Session ID. Two sessions cannot collide on a file only one of them ever opens. The guarantee no longer depends on anyone remembering it.

Two rules that were retired rather than carried over, because they described behaviour that was never actually happening:
- *"Append after the current last line."* Sessions inserted near the top as often as the bottom, so the archive is not chronological in either direction. With one file per session, position within your own file is yours to choose.
- *"Only ever edit or audit entries carrying your own Session ID."* Now enforced by file ownership instead of by instruction.

What still requires care:
- **Commit only the files you changed** (`git add <explicit paths>`, never `git add -A`). Another instance's uncommitted work may be sitting in the same working tree — on a shared checkout there are routinely hundreds of dirty files that are not yours.
- **Never `git stash`** in a shared tree. It captures other sessions' work, and popping it elsewhere silently steals their changes.

### Per-session change report (HTML)

After every completed change (same cadence as the progress gate), regenerate a detailed, styled HTML changelog for your session and open it in the user's browser:

```
node scripts/generateSessionChangelog.js <SessionID>
```

The script reads `docs/sessions/<SessionID>.md`, renders `docs/sessions/SESSION_<SessionID>.html` (one card per change: title, date, what changed, verification, files touched, notes), and auto-opens it. Pass `--no-open` to regenerate without launching the browser.

**Both files live in `docs/sessions/` and are told apart by prefix:**

| Path | Role |
|---|---|
| `docs/sessions/CC-<id>.md` | Source log. You write this by hand. |
| `docs/sessions/SESSION_CC-<id>.html` | Generated report. Never hand-edit. |

The distinct prefixes are deliberate: the generator's input glob `CC-*.md` cannot match its own `SESSION_*.html` output, nor a `README.md`.

The script **exits 1** if your session log is missing or has no entries, rather than rendering an empty report. It used to exit 0 on empty — which, given this command runs after every change, quietly committed blank HTML into the same directory. A missing log means the work was not recorded, which is precisely what the gate exists to catch.

### Verification rule

Before any coding work begins: confirm `CLAUDE.md` and your session log path, orient on recent progress per the Session start protocol, and summarize the rules and current state. No code changes during verification.
