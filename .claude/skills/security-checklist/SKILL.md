---
name: security-checklist
description: This repo's full security checklist: input validation against schemas, never interpolating untrusted input into SQL, shell, regex or HTML, secrets management and redaction, rotating a committed secret, rules for every outbound API call (timeout, capped retries, no leaked responses, no logged tokens), dependency rules, and auth on every protected route with an unauthenticated-case test. Use when adding or reviewing routes, integrations, scripts that read secrets, or dependencies.
---

# Security checklist

Moved from CLAUDE.md on 2026-12-14 (the Security Enforcement Layer section, word for word). CLAUDE.md keeps the four non-negotiables; run this list against a diff before it ships.

## Security Enforcement Layer

Security is not a layer on top of the app, it is woven into every module. The rules below are non-negotiable.

### Input validation

- Every input from outside the trust boundary (HTTP request, webhook payload, file upload, scraped content) is validated against a schema before it is used. See Contract Enforcement Layer.
- Untrusted input is never interpolated into SQL, shell commands, regex patterns, or HTML. Use parameterized queries (Sequelize is fine), spawn-with-args (no shell strings), and a templating engine that auto-escapes (React, no `dangerouslySetInnerHTML` without justification).

### Secrets management

- No secrets in source code. No secrets in commit history. No secrets in logs. No secrets in error messages.
- Secrets live in env vars on the production VPS or in the CCPP `Basecamp_AuthInfo`-style rotation tables. Never in `.env` files committed to git.
- If a secret is accidentally committed, treat it as compromised: rotate immediately, then clean history.
- All scripts that read secrets must redact them in any log output (`process.env.MANDRILL_API_KEY` becomes `<redacted>` in any log line that references it).

### External calls

Every outbound call to an external API MUST include:
- Explicit timeout (5-30s default, never unbounded)
- Retry policy with capped attempts (see `/harden-feature`)
- Error handling that does not leak the API response into user-facing surfaces
- Auth header construction that never logs the token

### Dependencies

- New dependencies require a deliberate add. Drive-by `npm install` is not allowed.
- Dependencies with known CVEs must be updated before any other change ships.
- Transitive dependencies are reviewed when adding direct dependencies.

### Authentication and authorization

- Auth is a contract, not a guideline. Every protected route validates the user's session AND their role/permission AND that the resource belongs to them (or they are an admin).
- Test the auth path on every route. A route that "passes happy path tests" but does not test "what happens when an unauthenticated user calls this" is incomplete.
