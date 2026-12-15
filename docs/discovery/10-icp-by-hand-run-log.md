# ICP prospect discovery and program-fit scoring: by-hand run log

**Story:** `sales.CAP.icp_prospect_discovery_and_fit_scoring.L1-BY-HAND` (step 1, do it by hand)
**Done by:** Victoria Spencer-Auber
**Status:** not run yet. Waiting on the Lead Queue page (below). Every section after "Before the
run" is empty until the real run happens.

This repository is public. Record each prospect by its queue row ID only: no name, company,
LinkedIn link or anything else that identifies a person.

## Before the run

The first attempt (2026-12-14, `09-icp-by-hand-attempt.md`) was blocked: nobody who would do
this by hand can reach the Lead Intelligence queue. Change request 6f942dff asked for read
access. The answer is a new read-only page, **Lead Queue** at `/admin/lead-queue`, in
[PR #4919](https://github.com/ColaberryIntern/ColaberryEnterprise_AI_LeadershipAccelerator/pull/4919)
on the platform repo.

The run can start when all of these are true:

- [ ] PR #4919 is merged and deployed.
- [ ] "Lead Queue (read-only, prospect names)" is granted to Victoria in Community Roles.
- [ ] Victoria has signed out and in again, and `/admin/lead-queue` opens.
- [ ] At least one campaign has pending rows. If none has, that is the result: record it and stop.

## The plan

Pick five pending prospects from one campaign. For each, work out the program-fit score (0-100)
by hand using the app's own rules (`calculateProgramFitScore` in `leadIntelligenceService.ts`),
then compare with the app's score and reasoning on the page. Approve, reject and send are not on
the page, and none is done.

Known before starting, from the 14 Dec record and the PR:

- The company technology list (worth 15 points) is not stored on a recommendation, so that part
  of the score cannot be checked by hand.
- The page shows no ROI estimate, probability or expected revenue, so the ROI half of the
  outcome cannot be compared.
- Some recommendations may have been approved by the weekday enrolment agent with no person
  involved (Ali's ruling, 2026-12-14). The page shows pending rows only.

## The run

| Field | Value |
|---|---|
| Date (CST) | |
| Start and end time (CST) | |
| Time it actually took | |
| Campaign (ID) | |
| How the five were picked | |

## Scores

| Queue row ID | Industry match | Title / seniority | Company size | Other parts | My score | App score | Difference and why |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |

## Steps really performed, in order

1.

## Judgment calls

| Call made | What it was based on |
|---|---|
| | |

## Where the recorded workflow differed from the real work

The story's workflow: read the ICP profile off the campaign, query Apollo within the per-profile
cap, score fit 0-100 and estimate ROI, write a pending recommendation row, stop for a human.
At least one way it was harder, slower or more ambiguous than that:

-

## Mechanical or judgment

Which parts a tool could do without a person, and which need a person. Step 3's tool request is
argued from this split.

| Part | Mechanical or judgment | Why |
|---|---|---|
| | | |

## Exceptions hit

| Expected by the story | What happened |
|---|---|
| Apollo returns 429 or 5xx: no recommendations for that profile that run | |
| Score can't be computed: recorded as unknown, never a default number | |
| Prospect already recommended or already a lead: skipped, no second row | |
