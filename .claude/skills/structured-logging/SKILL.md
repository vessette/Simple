---
name: structured-logging
description: This repo's production observability rules: the JSON log-line schema (timestamp, level, service, event, correlation_id, duration_ms, outcome, error_class, context), required metrics per long-running operation, correlation-ID propagation, what to log at every external boundary (Mandrill, Basecamp, OpenAI, Apollo, Skool), and the error_class names. Use when writing or reviewing service, worker or integration code that logs, or when tracing a production failure.
---

# Structured logging and observability

Moved from CLAUDE.md on 2026-12-14 (the Observability Framework section, word for word). Copy the JSON schema below rather than inventing fields.

## Observability Framework

The session log (`/session-log`) tracks WHAT changed in the codebase. This section tracks WHAT IS HAPPENING in production at runtime.

### Structured logging

All logs are JSON, written to stdout, captured by the container runtime. No `console.log` of unstructured strings in production code paths. Each log line must include:

```json
{
  "timestamp": "ISO-8601",
  "level": "info | warn | error",
  "service": "backend | briefing | openclaw-content | ...",
  "event": "short_event_name",
  "correlation_id": "uuid",
  "duration_ms": 123,
  "outcome": "success | failure | partial",
  "error_class": "<if outcome=failure>",
  "context": { "...": "domain-specific" }
}
```

### Required metrics per long-running operation

Every job, agent, scheduled task, and external API integration must emit:

| Metric | Why |
|---|---|
| `success_rate` (rolling) | Detect silent regressions |
| `failure_rate` (rolling) | Triage classes of failure |
| `retry_count` | Detect upstream brittleness |
| `latency_ms` (p50, p95, p99) | Detect performance regressions |
| `volume` (count over window) | Detect upstream traffic shifts |

### Correlation IDs for tracing

A correlation ID (UUID v4) is generated at the entry point of any user-initiated request or scheduled job and propagated through every log line, downstream service call, and database write. The ID flows through HTTP headers (`X-Correlation-ID`), job payloads, and email tracking metadata.

If a failure cannot be traced from symptom back to root cause using a single correlation ID, the observability is incomplete.

### Required at every external boundary

Calls to Mandrill, Basecamp, OpenAI, Apollo, Skool, OIED, and any other external system must log: request start, request end, duration, status code, and any error body. Failures log the full error body (with secrets redacted). No external call is allowed to fail silently.

### Error classification

Every caught exception is tagged with a stable `error_class` string before being logged or surfaced. Examples: `TimeoutError`, `RateLimitError`, `AuthError`, `ValidationError`, `UpstreamUnavailable`, `ContractViolation`. Generic `Error` is not an acceptable classification in production code paths; if it appears in logs, the surrounding code needs a more specific catch.
