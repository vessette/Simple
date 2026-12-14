# ICP prospect discovery and program-fit scoring: first attempt to do it by hand

**Story:** `sales.CAP.icp_prospect_discovery_and_fit_scoring.L1-BY-HAND` (step 1, do it by hand)
**Date:** 2026-12-14, session CC-20261214-h3x9
**Status:** blocked. The run was not performed. Neither acceptance criterion is met.

> **Ladder note.** The board has steps before this one (0.1 choose, 0.2 or 0.3) that are not
> finished for this capability, and the owner's pick for task one is a different capability
> (`artifacts/capability/next-best-action-for-one-prospect/00-chosen.md`). This attempt was made
> at Victoria's request. The board may not count it until the earlier steps are settled.

## What was planned

Use prospects already in an autonomous campaign's **Lead Intelligence** tab
(`/admin/campaigns/:id`), score five by hand with the app's own rules
(`leadIntelligenceService.ts`, `calculateProgramFitScore` and `estimateROI`), and compare with
the app's scores. No new Apollo search, and no approve or reject clicks, since those change real
records with no confirmation step.

## What happened

1. `/admin/leads` (Lead Management) was the first page reached. It lists existing leads and
   their lead score, not the program-fit queue.
2. `/admin/campaigns` redirected to `/admin/dashboard`. Victoria's sidebar has no Campaigns or
   Marketing group. Both are gated by the `campaigns` section
   (`frontend/src/components/Layout/adminNav.ts:100-138`), which her login does not hold.
3. Clicking a campaign name on the Dashboard's Campaign Performance list went nowhere, for the
   same reason.

## Finding

**The by-hand run cannot be done in the app from the logins of the people who would do it.**

- Victoria (builder): no `campaigns` section.
- Roselen (accountable manager): holds the management role `revenue`, whose sections are
  `dashboard`, `revenue` and `leads` (`mgmtRoles.ts:166`), with no `campaigns`. The capability
  record's blocker `manager_has_no_admin_login` is wrong: Ali said on 2026-11-10 that she has an
  admin login and now the `agents` grant too (`05-three-proposed-tasks.md`). Corrected
  2026-12-14; the first version of this note repeated the blocker.
- Taiwo (admissions ops): no `campaigns` section
  (`frontend/src/pages/admin/admissionsOps/AdmissionsOpsLayout.tsx:15`).

The scoring rules can be applied by hand, but the screen does not show every input the score
uses: company size appears only in the Reasoning hover text, and the company's technology list
(worth 15 points) is not shown at all.

## Change requests filed (2026-12-14, around 2 AM CST, domain `sales`)

Both were filed by Victoria from `/admin/change-requests`. The page shows no request id, so the
titles are how to find them.

1. **"Builder needs read access to Campaigns to do ICP prospect scoring by hand"**: asks for
   read access to Campaigns, with no approve or reject, and records that Roselen and Taiwo can't
   reach the queue either.
2. **"ApolloWeeklyEnrollmentAgent approves and enrolls prospects without a human"**: asks Ali
   to rule on whether this is intended. In the code the agent is scheduled `0 14 * * 1-5`
   (`aiOpsScheduler.ts`, labelled 20 a day), approves pending recommendations scoring 50 or
   more, and enrolls them into cold outbound. When none are pending, it searches Apollo and
   enrolls people directly with no recommendation row. Not checked: whether it is enabled in
   production, or whether Apollo being off means it currently does nothing. This was first raised
   in the 1 December change request, which was closed without addressing it.

Before filing, the form's **Check the app first** matched request 2 to the Apollo list import
(`partly`), the same match as on 1 December. That answer does not apply: request 2 is a report
about existing behaviour, not something the agent should be able to do.

## What happens next

- Wait for a decision on request 1. With read access, run the five-prospect comparison and write
  the run log this story asks for.
- If request 1 is declined, that decision and this record are the result: the capability can't
  be done by hand in the app today.
