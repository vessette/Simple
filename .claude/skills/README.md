# Project skills

Skills in this folder load on demand: Claude reads a skill's `SKILL.md` only when a task matches its description or when it is invoked by name (`/skill-name`). CLAUDE.md keeps a one-line pointer to each.

## Copied from the Enterprise repo (2026-12-14)

These nine were copied unchanged from `ColaberryEnterprise_AI_LeadershipAccelerator/.claude/skills/` because CLAUDE.md already pointed to them:

`telemetry-emission`, `openclaw-outreach`, `build-case-study`, `screenshot-review`, `baseline-ui`, `frontend-design`, `fixing-accessibility`, `fixing-motion-performance`, `ui-ux-design`

They describe the Enterprise codebase. The files they name (`backend/...`, `frontend/...`, `scripts/capture*.js`, the case-study scripts) are in that repo, not this one: Agent has no `backend/` or `frontend/` folder. Treat them as reference until that code exists here, and re-copy from the Enterprise repo to pick up changes.

## Moved out of CLAUDE.md (2026-12-14)

The rest were written from sections of this repo's CLAUDE.md, so that file only carries rules that apply on every turn.

| Skill | Moved from |
|---|---|
| `session-log` | Logging, Reporting & Progress Tracking |
| `harden-feature` | Idempotency & Replayability, Failure-First Design, Build-Break-Harden Loop |
| `finish-story` | When you finish a story, The `.colaberry/` files |
| `test-plan` | Testing & Validation Rules, Test Strategy Framework |
| `structured-logging` | Observability Framework |
| `deploy-prod` | The deploy procedure in Tooling Assumptions |
| `escalate` | Confidence, Diagnostic Mode & Stall Detection, Escalation Protocol |
| `security-checklist` | Security Enforcement Layer |
| `api-contracts` | Contract Enforcement Layer, Production Readiness Principles |
| `use-subagents` | Subagent Usage Pattern |

The `brief-me` skill is installed for the user account (`~/.claude/skills/brief-me`), not in this folder.
