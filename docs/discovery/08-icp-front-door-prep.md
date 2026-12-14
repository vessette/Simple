# ICP prospect discovery and program-fit scoring: prep for L0-CHOOSE

**Story:** `sales.CAP.icp_prospect_discovery_and_fit_scoring.L0-CHOOSE` (pick one from the list)
**Written:** 2026-12-01, session CC-20261201-371f
**Status:** prep only. **Nothing has been chosen yet**, and none of the three acceptance criteria is met.

> **Update, 2026-12-04:** settled. Ali's email of 8:22 AM CST chose task one (next best action
> and opening line for one prospect) and closed the change request below. The pick is recorded
> in `artifacts/capability/next-best-action-for-one-prospect/00-chosen.md`. This note stays as
> the record of the ICP capability's front-door check.

## Why this is prep and not the choice

The story says to pick ONE of four candidates on the `sales` candidate list, one from each source:
research, the manager (Roselen), Ali, and suggested. When this was written the list was empty. The
platform's own sync in `.colaberry/agent-domain.json` says:

> No candidates have been put on the list yet for sales. An empty list means nobody has proposed
> anything, not that nothing qualifies. (`candidates.summary.candidates: 0`)

You can't choose one of four from a list of zero. Making up four candidates, and especially
making up what Roselen or Ali would propose, would be the exact failure the story warns about. So
`artifacts/capability/{slug}/00-chosen.md` is **deliberately not created**. The platform ticks that
stage just because the file exists, so creating it now would tick a stage that hasn't been done.

What follows is the groundwork for the third step (the front-door check), so that once the four
candidates are on the list, the choice and the check go quickly.

## What the product already does in this area (evidence, not the front-door answer)

This is a read of the platform source, not the result of running the product front door. The
local clone of `ColaberryEnterprise_AI_LeadershipAccelerator` was last pulled on 2026-11-05, so
anything that has changed on `main` since then won't show up here.

| Step in the capability | What the code does | Where |
|---|---|---|
| Read the ICP profile off the campaign | Runs only for `active` campaigns with `campaign_mode: 'autonomous'` that carry ICP profiles | `backend/src/services/agents/apolloLeadIntelligenceAgent.ts:26-33` |
| Query Apollo within the per-profile cap | `max_leads_per_profile` default 50; Apollo quota is checked first | `apolloLeadIntelligenceAgent.ts:37-41`, `leadIntelligenceService.ts:150-155` |
| Score program fit and estimate ROI | `calculateProgramFitScore` and `estimateROI`; below `min_program_fit_score` (40) is dropped | `leadIntelligenceService.ts:181-186` |
| Write a pending recommendation row | `LeadRecommendation.create({ status: 'pending', ... })` | `leadIntelligenceService.ts:189-208` |
| A human approves or rejects each one | Campaign detail page, **Lead Recommendations** tab (autonomous campaigns only), with approve, reject and bulk approve | `frontend/src/components/campaign/LeadRecommendationsTab.tsx`, `frontend/src/pages/admin/AdminCampaignDetailPage.tsx:393`, routes `campaignRoutes.ts:242-246` |
| Skip duplicates | Skips existing leads (by email) and existing pending/approved recommendations (by Apollo id) | `leadIntelligenceService.ts:167-179` |
| Schedule | Every 6 hours | `aiOpsScheduler.ts:225` |

The screen is real: `/admin/campaigns/:id`, Lead Recommendations tab. On that evidence, the
capability as a whole looks closest to **`in_app`** or **`partly`**. It is **not** `not_built`,
which is the only branch that calls for a scope sheet.

## The front-door answer: `partly`

Victoria ran the capability through **Check the app first** on `/admin/change-requests` on
2026-12-01. Text checked: "Find prospects in Apollo that match a campaign's ICP profile, score
each one's program fit 0-100 with an ROI estimate, and queue them for a human to approve or
reject".

- **Answer:** `partly`: "The app does this, and whether an agent may is a separate decision".
- **Feature it matched:** "Pull a list out of the paid Apollo account and bring it in as leads",
  checked against `backend/src/routes/admin/leadRoutes.ts` (`leads/apollo-lists`,
  `leads/apollo-import`), last verified 2026-11-18.
- **The front door's warning:** every call spends paid Apollo quota and brings other people's
  contact details onto the platform. Whether an agent may draw on it, and how much, is a ruling
  for Ali. `APOLLO_ENABLED` is unset in the prod container, so a search **returns empty instead
  of failing**, and an agent would read that as "no such person".
- **What it says to do next:** go and use the feature, then ask Ali for a ruling on whether the
  agent may do it unsupervised. It says this isn't a build, so no scope sheet is needed.

Two things to note about the answer:

1. It matched the **sourcing** half (Apollo import), not the scoring-and-approval queue (the Lead
   Recommendations tab above). So `partly` is fair from either side: the app pulls prospects in,
   and the catalog didn't credit the fit-score queue.
2. If `APOLLO_ENABLED` really is unset in prod, the every-6-hours discovery agent is probably
   writing zero recommendations and still reporting success. That's gap 3 below, with a concrete
   cause.

**This doesn't satisfy the third criterion yet.** That criterion is about the *chosen candidate*,
and nothing has been chosen. If the decision on the change request makes this capability the
pick, the answer above can be cited as is. Following the front door's "go and use it" belongs to a
later step, so per the ladder it waits until this step is finished.

## Gaps against the capability's own spec

These matter for whichever candidate gets picked, because they decide between `in_app` and `partly`:

1. **The "human approves each one" step is bypassed on Mondays.** `ApolloWeeklyEnrollmentAgent`
   approves every pending recommendation with fit >= 50 on its own and enrolls up to 300 into
   Cold Outbound Phase 1 (`apolloLeadIntelligenceAgent.ts:86-180`, `agentRegistrySeed.ts:531-544`).
   When nothing is pending it goes further: it searches Apollo, imports and enrolls directly
   without writing a recommendation row at all (`apolloLeadIntelligenceAgent.ts:186-228`).
2. **A score that can't be computed is never recorded as unknown.** `calculateProgramFitScore`
   always returns a number, and anything under the minimum is silently dropped. The spec says
   "record the prospect with score unknown, never a default number".
3. **Apollo errors are logged, not recorded.** A failure for one profile is caught and written to
   `console.error`, so the run still reports success (`leadIntelligenceService.ts:210-212`). The
   spec's "no recommendations written for that profile that run" holds, but nobody would know it
   happened.
4. **Roselen can't reach the screen.** The routes sit behind `requireAdmin`, and the capability
   record says she has no `admin_users` row. The person who's meant to review the queue can't
   open it.

**Gap 1 answered 2026-12-14:** Ali ruled the automatic approval intended (20 a day, marked
`system-auto` on purpose). See `09-icp-by-hand-attempt.md`.

Gap 1 deserves Ali's attention whatever gets chosen, because it's an approval control that the
capability's own ceiling reasoning relies on ("the approval step is the control that kept the
legacy agent safe").

## What's needed to finish L0-CHOOSE

1. Four candidates on the `sales` list, each labelled with its source. Ask for them with a
   change request against the `sales` domain from the **Change Requests** page in the admin,
   not by email. That's the route "How to work your agent domain board" (23 November 2026,
   section 5) gives. A builder can't decide their own request. The accountable manager or an
   admin decides it, and since Roselen has no admin login, in practice that's an admin.
   **Filed** on 2026-12-01 at 12:10 PM CST, domain `sales`, titled "Sales candidate list is
   empty, so L0-CHOOSE can't be finished". Status: `submitted`, waiting on a decision. The
   Change Requests page shows no request id, so the title and filing time are how to find it.
   The request also flags the `ApolloWeeklyEnrollmentAgent` auto-approval (gap 1 above).
2. Pick one, and write one paragraph on why this one before the other three, in
   `artifacts/capability/{slug}/00-chosen.md`.
3. Run that candidate past the actual product front door and record `in_app`, `partly`,
   `api_only` or `not_built`, plus the feature it matched. The table above is the starting
   point for that, not a replacement for it.
