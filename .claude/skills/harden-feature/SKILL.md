---
name: harden-feature
description: The checklist a feature runs before it counts as done in this repo: idempotency patterns (Mandrill dedup keys, Basecamp todo checks, webhook unique constraints, lead dedup, briefing run keys), the four Failure-First questions, the external-boundary table (timeout, retry, circuit breaker, fallback, dead-letter), forbidden error-handling patterns, and the Build-Break-Harden loop with its break list for the PR description. Use when building or changing any script, worker, webhook handler, external integration or side-effecting service, and before calling such a feature finished.
---

# Harden a feature

Moved from CLAUDE.md on 2026-12-14 (the Idempotency & Replayability, Failure-First Design and Build-Break-Harden sections, word for word). CLAUDE.md keeps the non-negotiable rule in one paragraph. Work through this in order: idempotency, failure paths, then BUILD, BREAK and HARDEN.

## Idempotency & Replayability (NON-NEGOTIABLE)

Every script, worker, webhook handler, and side-effecting service in this repo MUST be idempotent. Running the same operation twice with the same inputs must produce the same end state, with no duplicate side effects.

### Required behavior

- Same input ⇒ same output ⇒ same persisted state. No "first run / second run" divergence.
- Side effects (emails sent, rows inserted, payments triggered, tickets created) are gated by an idempotency key when the operation is replayable. Idempotency keys are stored and checked before the side effect fires.
- Failed runs leave the system in a state safe to re-run. Partial commits are forbidden; use transactions or compensating actions.
- Retry-safe by default. If a retry can produce a duplicate, the operation is broken until the duplicate is impossible.

### Concrete patterns required in this repo

| Operation | Idempotency mechanism |
|---|---|
| Mandrill email send | Application-level dedup table keyed on `(recipient, subject, business_event_id)` for transactional sends; campaign sends dedup by `(campaign_id, recipient)` |
| Basecamp todo create | Check existing todos in target list by content+assignee before POST |
| Database write from a webhook | Unique constraint on `(source_id, event_type)` plus `INSERT ... ON CONFLICT DO NOTHING` |
| Lead capture from external sources | Dedup by `(email + source)` before insert |
| Briefing service runs | Daily run keyed on `(date, recipient)` so re-running the cron does not double-send |

### Violations are production defects

A script that "works once but breaks on the second run" is broken, not "fragile." It must be fixed before the change ships. Idempotency violations are not nits.

---

## Failure-First Design

Design the failure path before the happy path. Every shipped system must answer four questions in writing (in code comments, directive doc, or session-log note):

1. **What happens if this fails?**
2. **Will it retry? With what strategy (exponential backoff, fixed delay, capped attempts)?**
3. **What is the recovery path if all retries are exhausted?** (escalation, dead-letter queue, manual intervention runbook)
4. **What is the explicit set of failure modes this code handles, vs the failure modes it does not handle?**

### Required for every external boundary

| Concern | Required behavior |
|---|---|
| Timeout | Every outbound HTTP, DB, or queue call has an explicit timeout (no infinite hangs) |
| Retry strategy | Documented in code: which exceptions retry, max attempts, backoff curve |
| Circuit breaker | When upstream fails N times in a window, stop calling and surface a clear error. See `openclawCircuitBreaker.ts` for the canonical pattern in this repo |
| Fallback | If primary path fails and a degraded path exists, fall back deterministically. If no fallback exists, fail fast and log clearly |
| Dead-letter handling | Failed jobs/messages that cannot be retried go to a dead-letter store with full context for manual triage |

### Forbidden patterns

- `try { ... } catch (e) {}` (silent swallow) is a production defect
- Catching and re-throwing without logging the error class and context
- Catching `Error` generically when a more specific class is expected (masks root cause)
- Retrying without an upper bound (infinite retry loops are explicitly prohibited; see Stall Detection in the Confidence section)
- "It works in dev so we'll fix it later" - if the failure path is undefined, the feature is not done

## Build-Break-Harden Loop (CORE EXECUTION MODEL)

The default execution rhythm for every non-trivial feature in this repo.

### The three phases

#### BUILD

Implement the happy path. Get the feature working under expected inputs, expected dependencies up, expected sequencing. Tests for the happy path land here.

#### BREAK

Actively try to break the feature. Run it under conditions where things go wrong:

- External API returns 5xx, returns 429, returns malformed JSON, hangs, returns success with the wrong shape
- Input is missing, malformed, oversized, contains injection payloads
- Concurrency: same operation triggered twice within 1 second
- Idempotency: same operation triggered with the same idempotency key
- Database: connection drops mid-transaction, unique constraint hit on retry
- Time: process clock skewed, daylight savings transition, year boundary

Document each broken behavior. The break list goes into the PR description.

#### HARDEN

For each break observed, add the protection that prevents it: timeout, retry, circuit breaker, idempotency key, validation, transaction, fallback, recovery path. Each fix lands with a test that reproduces the original break.

### The rule

**A feature is not complete until it survives BREAK and HARDEN.** A feature that has been BUILT but not BROKEN is not shipped. A feature that has been BROKEN but not HARDENED is in a known-broken state and is not shipped.

This loop is the operational expression of Failure-First Design.
