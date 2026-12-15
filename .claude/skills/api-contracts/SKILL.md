---
name: api-contracts
description: How modules, routes and jobs in this repo declare and enforce contracts: TypeScript types, Zod validation of inbound HTTP input, response-shape validation, typed job inputs and outputs, Sequelize models as the database contract, breaking-change rules, plus the 12-Factor production readiness table (config in env, stateless, idempotent, JSON logs, dev/prod parity, disposability). Use when building or changing a route, background job, script or service.
---

# Contracts and production readiness

Moved from CLAUDE.md on 2026-12-14 (the Contract Enforcement Layer and Production Readiness Principles sections, word for word).

## Contract Enforcement Layer

Every module exposes explicit input and output contracts. Untyped inputs and ambiguous outputs are not allowed in shipped code.

### Required mechanisms

| Surface | Contract mechanism |
|---|---|
| TypeScript modules (backend, frontend) | TypeScript types are mandatory. `tsc --noEmit` must pass before merge. No `any` without a written justification comment. |
| Inbound HTTP routes | Request body, query params, and route params validated with Zod (or equivalent runtime schema). Reject malformed input with 400; never let malformed input reach business logic. |
| Outbound API responses | Response shape declared as a TypeScript type AND validated at the route boundary against the declared shape (in development, fail loud; in production, log and continue). |
| Background jobs and scripts | Job inputs typed; outputs typed and persisted. Untyped JSON blobs forbidden as inter-module currency. |
| Database access | Sequelize models are the contract. Raw SQL through `sql.query` only when no model exists; the result must be typed at the call site. |

### Rules

- Contracts must be testable. If a contract change can be made silently without a test failing, the contract is too weak.
- **Breaking contract change = failing build.** CI must reject any PR that changes a public contract without updating its consumers in the same diff.
- Public types exported from a module are part of the contract; renaming or restructuring them is a breaking change and requires a deprecation path or a single coordinated PR.

## Production Readiness Principles (12-Factor Adapted)

Adapted from the 12-Factor App methodology to this stack. Every shipped module should comply unless an explicit deviation is documented.

| Principle | Application here |
|---|---|
| Config separated from code | All config in env vars or `/config`. No hostnames, credentials, feature flags, or environment-specific values hardcoded in source. |
| Stateless execution where possible | Services should hold no in-memory state across requests. State lives in Postgres, CCPP, or explicit caches. Worker scripts are designed to restart cleanly. |
| Idempotent processes | See `/harden-feature`. Every job, script, and webhook handler must be safe to run twice. |
| Logs as structured event streams | See Observability Framework section. JSON-structured logs to stdout, never to ad-hoc files. |
| Dev/prod parity | Local Docker, dev VPS, and prod VPS run the same compose definitions. Schema drift between environments is a defect. |
| Explicit dependencies | All runtime deps in `package.json`. No globally-installed CLI tools assumed. Container builds are reproducible. |
| Single-responsibility scripts | Each script in `backend/src/scripts/` and `/scripts` does one thing. A script that "also does X" should be split. |
| Disposability | Workers must shut down cleanly on SIGTERM and start fast. No long boot rituals. |
| Build / release / run separation | `git push` triggers build, `docker compose up --build` is the release, the running container is the run stage. Code changes do not patch a running container. |

Deviations from these principles must be logged in the relevant directive or in the file's header comment, with reasoning.
