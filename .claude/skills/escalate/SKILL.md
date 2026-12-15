---
name: escalate
description: When and how to escalate in this repo: confidence scoring thresholds, the silent-assumption allowance, the five Diagnostic Mode steps, stall detection, escalation triggers, and the escalation process (/tmp/escalation.json fields and the owner email). Use when confidence is low, the same failure repeats, progress stalls, or a strategic or governance decision is needed.
---

# Escalate

Moved from CLAUDE.md on 2026-12-14 (the Confidence, Diagnostic Mode & Stall Detection and Escalation Protocol sections, word for word). The Autonomy Model, which decides what counts as strategic, stays in CLAUDE.md. Run Diagnostic Mode first; escalate only if it fails and the fix would cross a governance boundary.

## Confidence, Diagnostic Mode & Stall Detection

### Confidence scoring

Claude internally evaluates: directive clarity, test coverage strength, reversibility, architectural blast radius, compliance/security impact.

| Score | Action |
|---|---|
| > 0.80 | Proceed autonomously |
| 0.65 - 0.80 | Proceed + log assumptions |
| < 0.65 | Enter Diagnostic Mode |

Low confidence alone does not trigger escalation. Escalation occurs only if Diagnostic Mode resolution would cross a governance boundary.

### Silent assumption allowance

Up to **5 local implementation assumptions per iteration** are allowed if each is logged, tests validate behavior, and no governance boundary is crossed. More than 5 required, enter Diagnostic Mode. This prevents decision paralysis.

### Diagnostic Mode (steps)

1. Root cause analysis
2. Minimal corrective change
3. Add protective test
4. Retry once
5. Log reasoning

Escalate only if architectural boundary crossed, governance rule triggered, or irreversible change required.

### Stall detection

A stall = same failure 3 times, OR no meaningful diff across 2 loops, OR no progress within iteration window. Response: enter Diagnostic Mode (above). If unresolved AND strategic, escalate. **Infinite retry loops are prohibited.**

---

## Escalation Protocol

Claude must never halt silently. Escalation must be rare and high-signal.

**Triggers** (any one):
- Architecture pattern conflict, schema redesign, external dependency required
- Compliance/security boundary touched, production infrastructure change
- Repeated failure after Diagnostic Mode
- Directive conflict affecting system behavior
- Strategic ambiguity affecting future constraints
- Any item from the Strategic decisions list (Autonomy Model in CLAUDE.md)

**Process:**
1. Write `/tmp/escalation.json` with: problem summary, root cause, options, risks, recommendation, required decision
2. Notify the owner. Until a dedicated `notify_owner` worker exists in `/backend`, the operational substitute is a Mandrill email to `ali@colaberry.com` containing the escalation contents.
3. Continue work that is not blocked by the escalation.
