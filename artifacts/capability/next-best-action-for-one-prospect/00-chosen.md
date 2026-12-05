# 00 — Chosen: next best action and opening line for one prospect

**Story:** `sales.CAP.icp_prospect_discovery_and_fit_scoring.L0-CHOOSE` (step 0.1, pick one from the list)
**Recorded:** 2026-12-04, session CC-20261201-371f

## The pick

**Task one:** given one prospect, return the single best next action and the one-sentence
opening that goes with it.

The scope is exactly that: one prospect in, one action and one opening line out. No dashboards,
no batch runs and no new channels yet.

## Where it came from

- **Source: `manager`.** The need came from the people who hold the job. Roselen (Rose), the
  accountable sales manager, and Taiwo (admissions ops) confirmed that preparing reps before
  each prospect conversation is what Sales actually needs. Rose described the full version as a
  *Prospect Intelligence and Next-Best-Action Assistant*: one consolidated view of each prospect
  across calls, email and SMS.
- **Ruled and scoped by the `owner`.** Ali cut task one out of that as the first slice and told
  Victoria to record it as the L0-CHOOSE pick. He did this in an email to Victoria, Roselen and
  Taiwo on 2026-12-04 at 8:22 AM CST.

**How this departs from the written step:** the step expects a list of four candidates, one per
source. That list was never filled (the sales candidate list showed 0 candidates). Victoria filed
a change request about it on 2026-12-01 at 12:10 PM CST. Ali closed that request, saying his email
replaces it. So the choice was made by the owner on the manager's word, not picked by the builder
from four. That's recorded here rather than smoothed over.

## Why this one before the other three

Three other things were on the table: the capability this story is filed under (**ICP prospect
discovery and program-fit scoring**, which sources and scores new names), and the two tasks Ali
lined up behind task one (**why has this prospect not enrolled**, and **is this prospect worth a
person's time right now**). Task one goes first for four reasons:

1. It's the only one the people who do the job asked for. Rose and Taiwo confirmed it.
2. Its output is used straight away, by a named team, in a conversation that's already
   happening. Fit scoring and "worth a person's time" decide *which* prospects to talk to, which
   matters less while reps go into the conversations they already have unprepared.
3. It's the smallest piece that can be checked: one prospect in, one action and one sentence out.
   Rose's team can say on the spot whether the action was right and whether they'd use the line.
   That gives the later by-hand run (step 1) and the comparison of agent runs against it (step 4)
   something concrete to measure.
4. Tasks two and three build on it. "Why hasn't this prospect enrolled" and "are they worth
   someone's time" both need the same per-prospect picture that task one has to assemble first.
   ICP discovery also carries live risks that task one doesn't: paid Apollo quota, other people's
   contact details, and an Apollo switch the front door reports as off in production. See
   `docs/discovery/08-icp-front-door-prep.md`.

**Not settled here:** the story is filed under the ICP discovery capability, but task one is a
different capability. Whether the board should move it under a new capability (say, prospect
intelligence and next best action) is the platform's call, not this record's.

## Front door

**Answer: not run yet.** This is waiting on Victoria running *Check the app first* on
`/admin/change-requests` with the task one text. The answer goes here, as one of `in_app`,
`partly`, `api_only` or `not_built`, with the feature it matched.

What the code shows the app already does (platform `main` at `75936b6a0`, 2026-12-04). This is a
reading of the code, not the front-door answer:

| What exists | What it does for one prospect | Why it isn't task one |
|---|---|---|
| **Strategy Call Prep** panel on the person profile (`/admin/people/:ref`; `/admin/leads/:id` redirects there), `frontend/src/components/admin/lead/LeadStrategyPrep.tsx` | Shows the prospect's own prep-form answers and an AI synthesis: executive summary, pain points, recommended topics, **suggested approach**, red flags, and questions for the call | It only exists for prospects who booked a strategy call **and** filled in the prep form. It gives several topics and an approach, not one action and one opening sentence. |
| `AdmissionsMemory.recommended_next_action`, written by `admissionsIntentDetectionAgent.ts:46-60` | Picks one of four fixed actions from a website visitor's intent score (for example "Suggest booking a strategy call") | It's keyed to anonymous website **visitors**, not leads, and no admin screen shows it. It's fed into the website chat assistant's prompt. There's no opening line. |
| Campaign enrollment "next action" (`LeadDetailModal.tsx:400-417`) | Shows when the next automated sequence step fires, its channel and its subject | It's a schedule for automated sends, not advice for a rep. |
| `intelligence/nextBestActionEngine.ts` | Plans the next step in a project's execution | Unrelated to prospects, despite the name. |

On that reading, `partly` looks most likely. The pieces exist for some prospects, but nothing
returns one action and one opening line for any prospect. The real answer is whatever the front
door says.

## What happens next

- Before anything is built, Ali asked Rose to reply if task one isn't how her team would use it.
  The scope sheet (step 0.2) waits for that window.
- Following the ladder, nothing past this step starts until the front-door answer is recorded.
