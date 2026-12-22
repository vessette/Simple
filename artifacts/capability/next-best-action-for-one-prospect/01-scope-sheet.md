# 01 — Scope sheet: next best action and opening line for one prospect

**Story:** `sales.CAP.icp_prospect_discovery_and_fit_scoring.L0-SCOPE-SHEET` (step 0.2)
**Prepared by:** Victoria Spencer-Auber · **Date:** 2026-12-13
**Status:** confirmed by Roselen on 2026-12-22 in writing: "Yes, that's how we'd use it" and "Yes, 16 of 20."

## What it is

One prospect goes in. Two things come out: the single best next action, and the one-sentence
opening that goes with it.

It does not send anything, contact anyone or change a record. It has no dashboard and no batch
run.

The app cannot do this today. *Check the app first* answered that on 2026-12-13.

## Who acts on the output

**Roselen Flores**, sales manager. She reads the suggestion before contacting the prospect, and
decides whether to use it, change it or ignore it.

## What is checked before the action is suggested

How Roselen prepares for a lead today, as confirmed by her on 2026-12-16. A suggestion has to
take the same things into account.

1. **Has the lead already had a call** with Roselen, Taiwo or Cora (the AI agent)?
2. **If the call was with Cora**, read the summary note Cora wrote on the call record. If the note
   is unclear, listen to the call.
3. **What email or text has already gone to the lead**, so the same thing isn't sent twice.

She then calls the lead, and the response decides the tag. A new lead is unknown until then, and
Roselen or Taiwo add the tag:

| Response | Tag |
|---|---|
| Truly interested | Warm, continues down the pipeline |
| "I'll try", "I'll think about it" or "not interested at the moment" | Cold |
| No response | Cold |
| No response after 5 attempts (each a call, a text and an email, 2 to 3 days apart) | Lost |
| Really not interested, or doesn't have the money for it now | Closed, which counts the same as lost |

## What number decides it worked

**Roselen would use both the action and the opening line as written for at least 16 of 20
prospects.**

- A prospect counts only if both are usable. A good action with a line she would rewrite is a
  miss.
- She marks each one before she sees how the contact turned out.
- The 16 of 20 is the same rate as the 8 out of 10 she set on 2026-12-09 for warm or cold lead
  sorting. She confirmed it for this task on 2026-12-22.

## What records would produce that number

**Nothing does.** The platform keeps no record of a suggested action or opening line, or of
whether a person used one. Recording her yes or no for each prospect is part of the build.

The smallest version is one line per prospect: the prospect, the suggested action, the suggested
line, her yes or no, her reason when it is no, and the date.

What the platform does record, and why none of it is the measure:

| Record | What it holds | Why it can't decide this |
|---|---|---|
| `Activity` | Notes, calls, emails, texts and meetings per lead | Shows that someone was contacted, not whether a suggestion was right |
| `InteractionOutcome` | What happened after an outreach touch | A reply depends on more than the suggestion. `converted` has no writer, so enrolment can't be read from it |
| `CommunicationLog` | Messages in and out, per channel | The same: traffic, not judgement |

Not checked: how many of Roselen's own calls, texts and emails reach these records. Her lead tags
and smart list are in the CRM. This matters for the input as much as the measure, because a
suggestion made without the last contact will be wrong.

## What already exists and falls short

| What exists | Why it isn't this |
|---|---|
| Strategy Call Prep panel on the person profile | Only for prospects who booked a call and filled in the form. It gives several topics and an approach, not one action and one line |
| `AdmissionsMemory.recommended_next_action` | One of four fixed actions for an anonymous website visitor. No opening line, and no admin screen shows it |
| Campaign "next action" | The time of the next automated send, not advice for a person |

## Before anything is built

1. Ali asked Roselen on 2026-12-04 to reply if this isn't how her team would use it. She answered
   on 2026-12-22 that it is.
2. Roselen confirmed the pass mark of 16 of 20 on 2026-12-22.
3. The step after this one is doing it by hand once.
