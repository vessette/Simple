# Fuller text for the three SYNAPSE capability cards

**Written:** 2026-12-14, session CC-20261214-h3x9
**For:** the three cards sent to Roselen on 2026-12-13 (status "With manager"). They were filled
from the one-line `why` in `05-three-proposed-tasks.md`, so the first scored 3 of 14.

**How to use:** a card can't be edited while it is with Roselen or Ali ("it can be edited once it
comes back", `boardRoleRoutes.ts:139-148`). If a card is sent back, paste its text below into the
summary (40 to 4,000 characters), then send it again. The score is worked out from the title and
summary only, against seven items (`capabilityScore.ts`), so each text names all seven.

**Not confirmed:** the pass marks for cards 2 and 3 are proposals. Roselen set only the lead
sorting one (8 out of 10, 9 December). Facts come from the capability records in the platform's
`agentDomain/capabilities/sales.json` and from `05-three-proposed-tasks.md`.

---

## Card 1: Pipeline stage and lead temperature

```
Roselen's first step is sorting leads warm or cold, and old leads are being lost. Vick only proposes; a person sets every stage and temperature.

Outcome: every lead sits at the stage it is really at, with a temperature and its history, so the pipeline and forecast reflect the business, not stale rows.

Tools and data: reads lead rows (stage, temperature, activity history) and opportunity scores, using query_lead_conversion_metrics, query_enrollment_funnel_state and escalate_to_human. Pages: /admin/leads, /admin/pipeline, /admin/opportunities.

What it must NOT do: never change a stage or temperature itself, never mark a lead lost, never contact a lead, never undo a stage a person set. A lead with no activity is reported as "No warm signal yet", never as cold. The forecast is reported as a count of enrolments, never as revenue.

Proof it worked: Roselen accepts Vick's proposed temperature for at least 8 of 10 leads, marked before she sees Vick's reasons. She set 8 of 10 on 9 December.

Rungs: starts at R0 (suggestions shown to Roselen, nothing written). Ceiling R6: changes are reversible and move no money, but writing a stage without review could overwrite a person's judgement on a live deal.

Approver: Roselen Flores approves each proposed change; Ali gives final approval of the capability.

Switch it off if: fewer than 8 of 10 are accepted in two weekly checks in a row, it ever writes a stage or temperature itself, or a lead is marked cold with no activity behind it.
```

## Card 2: Price-statement consistency audit

```
Roselen reports agents quoting an old Data Analytics price, and the copies of the price disagree. Vick only reports mismatches; a person fixes them.

Outcome: every page, template and script that states a price states the same price, so no prospect is quoted a number the business does not charge.

Tools and data: reads every place a price is stated (the pricing page, the sales hub and knowledge pages, KB templates, agent prompts and pinned facts) and compares each with the plan catalog, using detect_price_statement_drift, read_plan_catalog and escalate_to_human. Read-only.

What it must NOT do: never edit a price anywhere, never decide which price is right, never message a prospect. A merge tag is checked after it resolves. Live pages come first; an archived page is listed separately, not as drift.

Proof it worked (confirmed by Roselen, 22 Dec 2026): the first run finds every live place the old Data Analytics price still appears, and Roselen agrees with at least 9 of 10 findings it reports.

Rungs: starts at R0 (a report to Roselen, nothing changed). Ceiling R6: it only reads and reports. Changing a price is forbidden to it at any rung.

Approver: Roselen Flores accepts or rejects each finding and authorises each fix; Ali gives final approval of the capability.

Switch it off if: it misses a live copy of a price that a person finds, more than 1 in 10 findings is wrong, or it ever tries to write to a price.
```

## Card 3: Abandoned-checkout identification

```
Enrolled means paid, so people who started a checkout and did not pay are the leads closest to enrolling. Vick only lists them; Roselen approves each contact and a person makes it.

Outcome: the people who started paying and stopped can be found and called, without mistaking a free Explorer signup or a former member for a live prospect.

Tools and data: reads enrolment payment status and the latest subscription per enrolment, using detect_abandoned_checkout, query_enrollment_funnel_state and escalate_to_human. Pages: /admin/accelerator/enrollments, /admin/leads.

What it must NOT do: never contact anyone on the list, never change an enrolment or payment, never list a former member with a pending renewal or a free Explorer signup. Someone who later pays leaves the list.

Proof it worked (confirmed by Roselen, 22 Dec 2026): on a list Roselen checks by hand, it includes every real abandoned checkout and no former members or free signups. Two of seven on an earlier hand-pulled list were former members, so this case matters.

Rungs: starts at R0 (a list for Roselen, nothing sent). Ceiling R6 for making the list only. Contacting people needs live email, which is denied by default, so it never works the list.

Approver: Roselen Flores approves each contact before a person makes it; Ali gives final approval of the capability.

Switch it off if: a former member or free signup appears on the list, someone who has paid stays on it, or it ever tries to send a message.
```
