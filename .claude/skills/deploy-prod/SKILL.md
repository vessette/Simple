---
name: deploy-prod
description: How to deploy this platform to the production host safely: run scripts/deploy-prod.sh from the stack directory (exclusive lock, clean-tree and origin/main checks, container verification), its options EXPECT_MARKER, EXPECT_IN, DEPLOY_MODE=registry and DRY_RUN=1, why raw docker compose up --build is forbidden, and verifying through the real hostname instead of localhost. Use before and during any production deploy.
---

# Deploy to production

Moved from CLAUDE.md on 2026-12-14 (the deploy procedure from Tooling Assumptions, word for word). `scripts/deploy-prod.sh` is in the Enterprise repo's stack, not in this repo. The `guard-bash.js` hook refuses a raw `docker compose ... up --build`.

In order: rehearse with `DRY_RUN=1`, deploy with the script (adding `EXPECT_MARKER`/`EXPECT_IN` when you know a string the new build must contain), then check the result through the real hostname.

- **Deploy procedure: use `scripts/deploy-prod.sh` from the stack directory on the production host.** It takes an exclusive lock, refuses a dirty tree, confirms `HEAD` matches `origin/main`, runs the build unpiped so the real exit code survives, and then **verifies the containers are actually running**. Since 2026-09-16 it also waits for any raw `compose up` started outside it, waits for the backend to answer on 3001, and, given `EXPECT_MARKER=<string> EXPECT_IN=<svc:path>`, fails unless that marker is in the running container; `DEPLOY_MODE=registry` pulls the CI-built image once it exists, and `DRY_RUN=1` rehearses every guard without touching Docker.

  Do not run `docker compose ... up -d --build` directly. Multiple Claude sessions deploy to this box concurrently: on 2026-08-28 two deploys raced, one exited 1 on a container-naming collision, and `accelerator-backend` sat in `created` state for about four minutes while the site kept returning 200 - nginx serves the static frontend without the backend, so the outage was invisible from outside. Checking for a running deploy first does not help; a check is a snapshot and the other deploy can start immediately after it. That was the sixth collision in a single session.

  After any deploy, verify through the **real hostname**. `localhost` does not match `server_name` and falls through to a default block that 404s `/api`, which reads as a broken proxy when nothing is wrong.
