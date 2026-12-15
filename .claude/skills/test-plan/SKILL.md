---
name: test-plan
description: Which tests a change in this repo needs: unit, integration and end-to-end rules (target vs minimum now), worker and scheduled-job testing with the Mandrill test-mode and briefing no-op flags, directive validation, the test pyramid, risk-based prioritization by blast radius, and the four mandatory test types per feature. Use when writing or planning tests, or deciding whether a change is tested enough to ship.
---

# Plan the tests

Moved from CLAUDE.md on 2026-12-14 (the Testing & Validation Rules and Test Strategy Framework sections, word for word). Start from the risk-based table: blast radius decides the tiers, then cover the four mandatory test types.

## Testing & Validation Rules

Testing is mandatory and gated. Claude designs tests; tools execute them. The current state of this repo does not yet meet the full target standard. The rules below describe both the **target** and the **minimum acceptable now**.

### Unit testing

- **Target:** All non-trivial logic in `backend/src/services/` and `backend/src/intelligence/` has unit tests. Pure logic tested without I/O; external dependencies mocked. Fast, deterministic, runnable locally.
- **Minimum now:** Any new business logic added to those folders ships with at least one unit test covering the happy path. Existing untested code is grandfathered until it is touched.

### Integration testing

- May touch dev sandboxes, test databases, mock APIs.
- Must NEVER touch production.
- Requires explicit opt-in (env flag or CI label).

### End-to-End & UI testing

Validates routing, links, forms, auth flows, permissions, UI state. Browser automation (Playwright) is used in `/tests/systemV2`. Claude may generate crawl tests, define form test matrices, design visual regression rules. Claude must NOT manually simulate UI behavior in prose. For UI changes, type-checking (`tsc --noEmit`) is the minimum gate; Playwright coverage is the target.

### Worker / scheduled-job testing

Workers and scheduled jobs (Cory briefings, content generation, intelligence runs, openclaw outreach) are tested as routing logic: correct script selection, retry behavior, idempotency, error handling. Workers must never send real communications during tests; use the test-mode flag on Mandrill scripts and the no-op flag on briefing services.

### Directive validation

Directives in `/directives` validated for: required sections, referenced files/scripts existence, markdown integrity, clarity for junior developers.

If behavior can be tested via code, do not validate it narratively.

---

## Test Strategy Framework

The Testing & Validation Rules section above defines what gets tested. This section defines the shape of the test suite as a whole.

### Test pyramid (target distribution)

| Tier | Target share | What lives here |
|---|---|---|
| Unit | ~70% | Pure logic, formatters, calculators, prompt builders, query composers |
| Integration | ~20% | Service-level tests touching dev sandbox DB, mock external APIs, queue flows |
| End-to-end | ~10% | Playwright in `/tests/systemV2`, real browser flows against staging |

A suite that inverts this pyramid (more E2E than unit) is a process violation. E2E tests are slow, flaky, and expensive to maintain. Push assertions down the pyramid whenever possible.

### Risk-based prioritization

Test investment scales with blast radius and reversibility:

- **High blast radius + irreversible** (production writes, financial calculations, identity, compliance reporting): unit + integration + E2E + property-based where applicable
- **Medium blast radius** (internal tools, admin workflows, content generation): unit + integration
- **Low blast radius** (display logic, internal dashboards, formatting helpers): unit only

### Mandatory test types per feature

Every shipped feature must include at minimum:

1. **Happy path** - the documented usage works as specified
2. **Failure path** - external dependency unavailable, malformed input, auth missing
3. **Boundary cases** - empty inputs, max-length inputs, off-by-one conditions
4. **Idempotency validation** - running the same operation twice produces the same end state (see `/harden-feature`)

A feature with only happy-path coverage is incomplete and does not satisfy Definition of Done.
