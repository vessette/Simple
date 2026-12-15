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

## Ali's questions on request 1, and the answers (2026-12-14)

The request's brief scored 83 of 100 ("Ready to decide"); its one gap was evidence, 0 of 10.
Ali asked three things on Basecamp. Victoria answered there, around 9:45 AM CST:

1. **Which campaign.** Not known from the builder's side. The Red Carpet Pilot campaigns are
   created as drafts with no ICP profile (`upsertCampaignChapters.ts`), so they are unlikely.
   Discovery reads only campaigns that are active, autonomous and carry an ICP profile
   (`apolloLeadIntelligenceAgent.ts:27-33`). Ali was given a read-only query over `campaigns`,
   `icp_profiles` and `lead_recommendations` to find them. If none qualifies, that is the result.
2. **Read-only.** A hard requirement. The Campaigns section has no read-only mode, so the ask is
   an export instead: status, title, company, industry, employee count, fit score, probability,
   expected revenue, reasoning, and whether `reviewed_by` is set; up to 20 pending rows plus some
   approved and rejected; the ICP profile's industries and conversion rate; and the average deal
   value. No names or contact details.
3. **Roselen and Taiwo.** Left out; they can file their own.

Found while answering:

- **The company technology list is not stored** on a recommendation (`lead_data` holds name,
  email, title, company, industry, employee count, LinkedIn, phone and Apollo id only). The 15
  points it is worth can't be checked by anyone after the fact.
- **An agent approval leaves `reviewed_by` empty** (`bulkApproveRecommendations(ids, null)`,
  `apolloLeadIntelligenceAgent.ts:242`), so the export also shows how many approvals no person
  made. That is evidence for request 2.
- **The weekday enrolment agent picks any active `cold_outbound` campaign**, not an autonomous
  one (`apolloLeadIntelligenceAgent.ts:106-109`).
- With Apollo off and that agent taking everything scoring 50 or more, the pending queue may be
  empty or old.

## Ali's decision on request 2 (2026-12-14)

**Declined: this is intended.** Ali's ruling, recorded from the request's card (ball with nobody):
the `ApolloWeeklyEnrollmentAgent` automatic approval is deliberate. The scheduler runs it as daily
cold lead enrolment at 20 a day, and the code marks it as a `system-auto` approval on purpose.
The 20-a-day automatic enrolment is the designed cold-outbound throughput, so nothing needs to
change. He also noted the direct Apollo import path with no recommendation row as a good catch.

What this means for the build:

- **No later step may assume a person approved each recommendation.** Anything that does is the
  thing to flag. This is now on the capability map entry for prospect discovery and fit scoring,
  whose ceiling reasoning used to lean on "the approval step is the control".
- Gap 1 in `08-icp-front-door-prep.md` is answered: the bypass is the design, not a defect.
- Finding F21 on the roadmap is closed with this decision.

## What happens next

- Wait for a decision on request 1. With read access, run the five-prospect comparison and write
  the run log this story asks for.
- If request 1 is declined, that decision and this record are the result: the capability can't
  be done by hand in the app today.

## Update 2026-12-15: request 1 answered with a read-only page

Request 1 (change request 6f942dff) was answered with a new page instead of Campaigns access:
**Lead Queue** at `/admin/lead-queue`, in
[PR #4919](https://github.com/ColaberryIntern/ColaberryEnterprise_AI_LeadershipAccelerator/pull/4919)
on the platform repo. It shows pending prospects, a campaign picker, and the app's score and
reasoning. It has no approve, reject or send, and no email, phone or Apollo ID. The PR says
Campaigns was not granted because it carries live campaign controls, and because the queue's API
is not mapped to any section, so scoped logins would have been refused anyway.

State at 10:28 AM CST on 2026-12-15: open, approved at 8:29 AM CST, not merged. One required check
fails: a frontend test caps `frontend/src/routes/adminRoutes.tsx` at 500 lines and the PR brings
it to 502. All other checks pass.

The page shows no ROI estimate, so only the fit-score half of the outcome can be compared by hand.

The run log is `10-icp-by-hand-run-log.md`. It starts once the PR is deployed and the Lead Queue
section is granted.

Victoria posted a comment on the change request's Tab Board card at about 11:00 AM CST on
2026-12-15. It thanks Ali for the page and names the failing check: Frontend unit tests, 1 of
12,770, because `admissionsOpsRoutes.test.tsx` caps `adminRoutes.tsx` at 500 lines and the PR
brings it to 502. It also asks for the "Lead Queue (read-only, prospect names)" grant once the
page is deployed. It suggests no fix, since the PR is Ali's to change. No reply yet.
