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

**How this departs from the written step (corrected 2026-12-07):** the step expects a pick from
the board's list of four candidates. When Victoria filed her change request (2026-12-01, 12:10 PM
CST), that list was empty. The platform filled it at 6:41 PM CST the same day with four candidates,
**all from `research`**:

- Offer pipeline classification for unrouted leads
- Outbound enrolment batch prepared for human approval
- Outbound sequence health watch: detect and propose
- Strategy-call no-show detection and recovery queue

Ali's email came three days later. It closed the request and chose task one, which is **not on
that list**. So the choice was made by the owner on the manager's word, not picked by the builder
from the four. Until task one is added to the board's candidate list, the board can't track it,
and the first criterion ("chosen from a list of four") is left unticked. The first version of this
record (2026-12-04) said the list was never filled. That was wrong: the list wasn't re-checked
before writing.

## Why this one before the four on the list

The four listed candidates, plus the capability this story is filed under (**ICP prospect
discovery and program-fit scoring**) and the two tasks Ali lined up behind task one (**why has
this prospect not enrolled**, and **is this prospect worth a person's time right now**), all come
after task one, for four reasons:

1. It's the only one the people who do the job asked for. Rose and Taiwo confirmed it. All four
   listed candidates come from `research`, which the board guide calls "strongest on what the
   product can do, weakest on what the work actually feels like week to week". It treats the
   manager's word as "the most reliable signal on the list", and the owner has ruled on it too.
2. Its output is used straight away, by a named team, in a conversation that's already
   happening. The four listed candidates are back-office checks: where a lead is routed, what
   goes into an outbound batch, whether a sequence is healthy, and which calls were missed. None
   of them helps a rep in the conversation. Fit scoring and "worth a person's time" decide *which*
   prospects to talk to, which matters less while reps go into the conversations they already
   have unprepared.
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

### The exact text to put in the box

The field is labelled *"What do you want your agent to be able to do?"*. Paste this and nothing
else:

> given one prospect, return the single best next action and the one-sentence opening that goes
> with it

### What that text will answer, worked out from the catalog (2026-12-07)

`not_built`, routing to `write_a_scope_sheet`. This is not a guess about the product. The front
door consults a **hand-written catalog**, not the codebase, and the matcher is a pure function
with no I/O, so its answer for a given string is deterministic and can be worked out in advance.

- Matcher: `answerFrontDoor()` in `backend/src/services/agentDomain/productFeatureCatalog.ts`,
  platform `main` at `9c34be6ab` (2026-12-07). It is literal on purpose: every word of a
  feature's match phrase must appear as a substring of the candidate, longest phrase wins, and
  when nothing matches it answers `not_built` rather than guessing.
- The whole `sales` catalog is four features: `sales.lead.manage` (`in_app`),
  `sales.lead.temperature` (`in_app`), `sales.lead.import` (`partly`) and `sales.refund.issue`
  (`partly`). Their match phrases are `lead`, `leads`, `update a lead`, `lead status`,
  `pipeline stage`, `move a lead`, `log a call`, `lead notes`, `lead activity`,
  `lead temperature`, `score a lead`, `lead scoring`, `temperature history`, `apollo`,
  `import leads`, `buy leads`, `lead list`, `prospect list`, `refund`, `issue a refund`,
  `refund a payment` and `give money back`.
- None of those appears in the task one text, so nothing matches. `sales` **is** a curated
  domain, so `domain_is_mapped` is true: this is "nothing in the catalog matches", not "nobody
  has mapped your domain".

The same matcher, run on the ICP text used on 2026-12-01, returns `partly` matched via `apollo`
to `sales.lead.import`, which is exactly what the screen showed that day. That agreement is the
reason to trust the prediction for task one.

**Word the candidate carefully.** The matcher is substring matching, so writing *lead* where Ali
wrote *prospect* flips the answer to `in_app` on `sales.lead.manage` via the single word `lead`,
and sends the path down the wrong fork. Use Ali's wording.

### Why `not_built` is the good answer here

`not_built` and `in_app` are the two branches that stay with the builder. `not_built` routes to
the scope sheet, which is step 0.2 and Victoria's to write, so the path does not park on anyone
else's desk the way the ICP capability did at `partly`.

**One caveat the scope sheet has to carry.** `not_built` means the catalog has no entry, which is
not the same as the product having nothing. The table below lists four things that already exist
in this area. The catalog is deliberately incomplete and its own header says it answers
`not_built` when unsure, with Ali reading the scope sheet as the backstop. So the scope sheet
must cite the Strategy Call Prep panel and `AdmissionsMemory.recommended_next_action` explicitly,
or it risks arguing for a build of something partly owned already.

What the code shows the app already does (platform `main` at `75936b6a0`, 2026-12-04). This is a
reading of the code, not the front-door answer:

| What exists | What it does for one prospect | Why it isn't task one |
|---|---|---|
| **Strategy Call Prep** panel on the person profile (`/admin/people/:ref`; `/admin/leads/:id` redirects there), `frontend/src/components/admin/lead/LeadStrategyPrep.tsx` | Shows the prospect's own prep-form answers and an AI synthesis: executive summary, pain points, recommended topics, **suggested approach**, red flags, and questions for the call | It only exists for prospects who booked a strategy call **and** filled in the prep form. It gives several topics and an approach, not one action and one opening sentence. |
| `AdmissionsMemory.recommended_next_action`, written by `admissionsIntentDetectionAgent.ts:46-60` | Picks one of four fixed actions from a website visitor's intent score (for example "Suggest booking a strategy call") | It's keyed to anonymous website **visitors**, not leads, and no admin screen shows it. It's fed into the website chat assistant's prompt. There's no opening line. |
| Campaign enrollment "next action" (`LeadDetailModal.tsx:400-417`) | Shows when the next automated sequence step fires, its channel and its subject | It's a schedule for automated sends, not advice for a rep. |
| `intelligence/nextBestActionEngine.ts` | Plans the next step in a project's execution | Unrelated to prospects, despite the name. |

The pieces exist for some prospects, but nothing returns one action and one opening line for any
prospect. An earlier version of this record guessed `partly` from this table. That reasoning was
wrong in method rather than in detail: the front door does not read the codebase, it reads the
curated catalog named above, and that catalog has no entry for any of these four. The real
answer is still whatever the screen says, and the prediction stands until Victoria runs it.

## What happens next

- Before anything is built, Ali asked Rose to reply if task one isn't how her team would use it.
  The scope sheet (step 0.2) waits for that window.
- Following the ladder, nothing past this step starts until the front-door answer is recorded.
