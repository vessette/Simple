# Interview plan: 30 minutes with Roselen, and a proposed weekly check-in

**Story:** `sales.RESEARCH-4-MANAGER-INTERVIEW` · **Release:** Discovery and validation
**Accountable human:** Roselen · **Prepared by:** Victoria Spencer-Auber · **Date:** 2026-11-10
**Status:** agenda only. **No meeting is scheduled, and nothing has been sent.** Arranging a time with Roselen is a person's job, done outside this project.

This plan builds on what Roselen has already said, so it does not ask those questions again:
- her five steps;
- "enrolled means paid";
- an enrollment guide already exists, but many people still need Zoom help.

Those answers are recorded in `docs/discovery/03-role-and-da-transition.md`. Platform citations are to `ColaberryIntern/ColaberryEnterprise_AI_LeadershipAccelerator` at commit `949fe19`; paths starting `services/` or `models/` are under `backend/src/`.

---

## Agenda (30 minutes)

| # | Section | Minutes | Questions |
|---|---|---|---|
| 1 | Purpose, and what's already recorded | 2 | none |
| 2 | Which capabilities first | 6 | Q1, Q2 |
| 3 | What stays human forever | 6 | Q3, Q4 |
| 4 | What "good" looks like, in numbers | 8 | Q5, Q6, Q7 |
| 5 | What gets switched off immediately | 4 | Q8 |
| 6 | Access: fixed 2026-11-10, confirm it works | 2 | none |
| 7 | The proposed weekly check-in | 2 | none |
| | **Total** | **30** | 8 questions |

---

## 1. Purpose (2 minutes)

Say:
- All 32 of Vick's capabilities are drafts, and Roselen has validated none of them (`/agent-domains-mine/sales`: 0 of 32 confirmed).
- This meeting turns some of them into decisions.
- Nothing is switched on as a result. Vick stays disabled with 0 tools granted (`/agent-domains-mine`).

## 2. Which capabilities first (6 minutes)

**Q1.** Of the three tasks that send nothing to leads, which do you want first?
- (a) sorting each new lead as warm, cold or not interested, with a reason;
- (b) a short brief before each warm-lead call;
- (c) flagging anyone who agreed to enroll but hasn't paid.

Source: these are rows 1, 3 and 10 of `03-role-and-da-transition.md`.

**Q2.** Step 1 (sorting new leads) is done by an AI agent today. You called it "Cory". The platform also has a voice agent, Cora, that calls warm and cold leads (`docs/synthflow-warm-lead-prompt.md:3-4`). Which agent should own step 1 from now on: Cory, Cora, Vick, or a split?

Source: Roselen asked for "no redundant tasks among AI agents" and for Cory to be mapped before Vick is built. There is no agent-to-agent handoff in the platform (`services/agentDomain/agentDomainReleaseLadder.ts:128-142`), so only a person's decision prevents overlap.

## 3. What stays human forever (6 minutes)

**Q3.** The research marks 12 of the 32 capabilities as a human decision at every level, 8 of which move money: refunds, cancellations, comped seats, checkout and seat grants. Is that list right? Is anything missing from it? For example: deciding a lead is "not interested", or offering a payment plan.

Source: `capabilities/sales.json`, `human_decision` (12) and `financial_consequence: moves_money` (8), counted in `01-system-classes.md`, query Q1.

**Q4.** You said an AI must not keep chasing a cold lead, and that doing so is illegal. Which rule or law is that? Who decides when a lead is cold enough to stop contacting?

Source: Roselen's call notes. The rule itself is **unknown**; it is not in the repository.

## 4. What "good" looks like, in numbers (8 minutes)

**Q5.** Before you trust Vick's warm/cold sorting, how often should it agree with what you find on the call, and over how many leads? (For example: 9 of 10, over 30 leads.)

Source: readiness test row 1 in `03-role-and-da-transition.md`, where the pass mark is left for Roselen. No evaluation criteria exist in the platform to borrow (`docs/architecture/ai-workforce-management/CURRENT_STATE.md:94`).

**Q6.** When a lead doesn't enroll, which reasons do you want recorded? Name four to six. (For example: timing, price, not a fit, no response, chose another program.)

Source: "old leads are being lost" (call notes). Row 8 of `03-role-and-da-transition.md` can't be tested without this list.

**Q7.** The platform holds four copies of the price, and some still show the Data Analytics program. Which price and which dates are correct for the AI systems program today, and who keeps them current?

Source: `/coverage`, blocker on `sales.prospect_question_answering_from_approved_kb`: "Four separate copies of the price exist".

## 5. What gets switched off immediately (4 minutes)

**Q8.** What would make you want Vick stopped at once? For each one, how would you tell someone?

Examples to prompt with:
- quoting the old Data Analytics price;
- any message reaching a lead without a person approving it;
- contacting a lead marked not interested.

Source: an agent is stopped by setting it to not enabled (`models/AiAgent.ts:331`). Roselen can't do that herself today (section 6).

## 6. Blocker to raise: Roselen can't reach the agent (2 minutes)

**Update, 2026-11-10:** fixed. Ali gave her the `agents` section grant. In the meeting, ask her to sign out and back in once, then check she can open Vick's page. The text below is the original blocker, kept for the record.

**Raise this; don't try to fix it in the meeting.**

The platform records:

> manager_has_no_admin_login: Roselyn has an org_members row but no admin_users row, so they cannot open their employee's Agent Detail or Talk surface. Her team is Customer Support, which the ownership map left blank.

Source: `services/agentDomain/agentDomainRegistry.ts:82-84`, `:188-189`.

What it means for her:
- Until this changes, none of her answers can be recorded as approvals in the platform.
- She can't see Vick's work.
- She can't switch Vick off.

Ask only whether she wants the login. Granting it is Ali's decision.

## 7. Proposed weekly check-in (2 minutes)

**This is a proposal. It is not booked.**

| | Proposal |
|---|---|
| **Day** | Tuesday |
| **Duration** | 20 minutes |
| **Time** | Roselen chooses, within her hours of 9 AM to 5 PM CST, Monday to Friday (`backend/src/seeds/seedKbData.ts:67-68`) |
| **Who arranges it** | A person, outside this project |

**The three things it reviews:**
1. **Decisions waiting on her.** The draft capabilities she has been asked about that week (32 drafts today), each needing a yes, a no or a change.
2. **Vick's work against hers.** Once a shadow test is running, how Vick's proposals compared with her outcomes, measured against the pass marks from Q5. Until then, how far the blockers in section 6 and the tool grants have moved.
3. **Anything that misbehaved.** Any trigger from Q8, what happened, and whether a ceiling or a rule needs to change.

---

## What each answer changes

| Q | If she answers… | The build changes like this | Where it's recorded |
|---|---|---|---|
| Q1 | names a task | That capability's R0 story is written first, and the others wait | `03-role-and-da-transition.md`; the capability's `validation_state` once she can approve it |
| Q2 | names an owner for step 1 | Whichever agent doesn't own it drops that work. Vick keeps sorting only if she says so. | The ownership table in `02-agent-anatomy.md`, element 7 |
| Q3 | confirms, adds or removes items | Each human-only item goes into Vick's role charter `authority_forbidden` list (`models/AgentRoleCharter.ts:88`) | `03-role-and-da-transition.md`, "What stays human" |
| Q4 | names the rule and who decides | That rule becomes a forbidden action in the charter. A lead marked "stop" is never drafted for again. | `02-agent-anatomy.md`, element 8 |
| Q5 | gives a pass mark | The R5 shadow test for lead sorting uses that number, and Vick can't move past R5 on it until the mark is met | `03-role-and-da-transition.md`, readiness row 1 |
| Q6 | lists reasons | Those reasons become the fixed list Vick proposes from. Old leads become searchable by reason. | `03-role-and-da-transition.md`, row 8 |
| Q7 | names the correct price, dates and keeper | One approved program and price sheet replaces the four copies. Nothing that quotes a price leaves draft until it exists. | `02-agent-anatomy.md`, element 3 |
| Q8 | lists triggers | Each trigger becomes a charter boundary, and also the third item of the weekly check-in | `02-agent-anatomy.md`, element 8 |
| Blocker | wants the login | A person asks Ali. Until it's granted, every answer above stays draft in the platform. | Section 6 |
| Check-in | agrees, or changes the day | A person arranges it outside this project | Section 7 |

---

## Roselen's answers

*Left empty on purpose. Fill in after the interview, with the date it took place.*

**Interview date:**

**Q1 (which first):** Prospect discovery first, as the program lead set on 13 November. For second, Roselen chose **lead temperature and pipeline stage** (18 Nov).

**Q2 (who owns step 1):**

**Q3 (human forever):** "Enrollment walkthrough, any support issues, anything payment related." (18 Nov.) Clarified 9 Dec: it means payment **actions** only (no charges, refunds, cancellations or free seats). "He can answer payment related questions", so Vick may answer from payment records and these capabilities are not capped at a person looking things up.

**Q4 (cold-lead rule):** "When it does not respond to emails, text, or calls. It's considered lost if they haven't responded within 5 attempts." (9 Dec.) Clarified by Victoria, 13 Dec: cold is not the same as lost; a lead is only lost after 5 attempts. **Confirmed by Roselen, 16 Dec** (relayed by Victoria): one attempt is a call, a text and an email, with 2 to 3 days between attempts, so a lead is lost after 5 such attempts with no response. A lead who answers that they will try, will think about it, or aren't interested at the moment is **cold**. A lead who says they really aren't interested, or don't have the money for it now, is **closed**, which counts the same as lost (and the same as said no). A new lead's temperature is unknown until Roselen or Taiwo contacts them and adds the tag. Her steps before the call are in `artifacts/capability/next-best-action-for-one-prospect/01-scope-sheet.md`. **22 Dec (written):** warm leads have expressed interest but are still weighing finances, availability, family input or other commitments; hot leads are highly interested, ready to enroll, and schedule appointments themselves to get help enrolling. In her lead sorting, "considering joining" was warm. *Still open, asked in the follow-up document of 22 Dec: on 9 Dec booking an appointment made a lead warm, but her 22 Dec hot definition includes booking; and she marked "Not for us right now" as Lost in the sorting, though on 16 Dec "not interested at the moment" was cold.*

**Q5 (pass mark for lead sorting):** **8 out of 10** (9 Dec): Vick's warm/cold call must match hers 8 times in 10 before it moves up a step. Her 18 Nov answer, "A maximum of two call attempts in day per lead.", stays recorded as a contact limit, separate from the pass mark.

**Q6 (reasons for not enrolling):** The existing lead tags: Schedule Conflict (timing), Affordability (price), Lack of Response (unresponsive) and Joined another school; add **Not a Fit**. (22 Dec, written.)

**Q7 (correct price and dates, and keeper):** Dates: "Ali sets the dates." Team prices: "Not sure. Ali should know." (18 Nov.) Both passed to Ali.

**Q8 (switch-off triggers):** "Quoting outdated prices, contacting leads marked as 'Not Interested,' and providing incorrect dates (e.g., program start dates or Open House session dates)." (22 Dec, written.) *Still open: how she would tell someone, and whom.*

**Access (can she open Vick's page after signing out and in?):**

**Weekly check-in (day and time agreed?):** Wednesday mornings. Arranged with Roselen outside this project, as reported by Victoria on 2026-11-10. This differs from the Tuesday proposed in section 7.

### Answers in the Word document, 22 December 2026

Roselen isn't on Claude yet, so the open questions were sent to her as a Word document on 16 Dec. She returned it on 22 Dec; her words are quoted. Two questions (who does the first sorting, and the 5 attempts) were left blank because she had answered them on 16 Dec.

| Question | Her answer | What happens |
|---|---|---|
| Is the first task how her team would use it? | "Yes, that's how we'd use it." | The first task's fit is confirmed (scope sheet) |
| Pass mark for the first task | "Yes, 16 of 20." | The pass mark is confirmed; next is doing it by hand once |
| Where hot ends and warm begins | "Warm Leads: These are leads who have expressed interest in the program but are still considering factors such as their financial situation, availability, family input, or other personal commitments before making an enrollment decision. Hot Leads: These are leads who are highly interested and ready to enroll. They proactively schedule appointments to seek enrollment assistance and are prepared to start the program as soon as possible." | Recorded (Q4). Booking is warm on 9 Dec and hot here: asked again in the follow-up document. Vick's rules wait for that |
| Writing temperature back to Go High Level | "Write it back later, with my approval." | Nothing is written now; proposed only after sorting passes, with her approval |
| Pass mark for the old-price check | "Yes" | Confirmed (capability card text) |
| Pass mark for the abandoned-checkout list | "Yes" | Confirmed (capability card text) |
| A cancellation that stops no payment: who is told | "Admissions supervisor and program lead, as I don't have access to payment details." | Recorded in the cancellation brief |
| Cancelling while past due | "When a payment becomes overdue, the membership is automatically canceled. However, if there are any remaining scheduled payments that need to be stopped, the member must contact the Support Team or Taiwo for assistance." | Recorded in the cancellation brief. **Not checked:** the 12 Nov reading found that a past-due member can't cancel; whether the platform cancels overdue memberships automatically is not confirmed |
| A free seat for someone already paying | "Ali should provide clarification on this question." | Passed to Ali |
| A reason for every free seat | "Yes, it requires a reason and who approved it." | Recorded in the free-seat brief |
| Revenue figures by month or quarter | "Neither" | No period figures are built for now |
| Reasons a lead doesn't enroll | "We already have existing lead tags for the following reasons: Schedule Conflict for timing issues, Affordability for pricing concerns, Lack of Response for unresponsive leads, and Joined another school for those who are enrolled in another program. However, we can add another category, Not a Fit, to cover leads who are not a good match for our program." | Q6. Vick proposes from these five; it uses her tag names |
| What would make her stop Vick | "Quoting outdated prices, contacting leads marked as 'Not Interested,' and providing incorrect dates (e.g., program start dates or Open House session dates)." | Q8. How she'd tell someone is asked in the follow-up document |
| Owner of the two older marketing agents | "The Admissions & Marketing team should own both agents." | Recorded in the legacy migration plan |

### Lead sorting, 22 December 2026

She tagged all 20 made-up leads on the sorting sheet. Against Vick's calls (Demo Vick 0.58), **7 of 20 match**; the pass mark is 16. If her "No answer" counts as cold, 11 match. Where they differ, she:

- tags a lead only after speaking to them: a booked call not yet held, a text with no reply and an uncontacted form are "Not sure";
- uses her own tags "No answer" (four leads who never picked up) and "No Show" (a missed booked call);
- called a positive email reply she hadn't reached yet ("can we talk this week?") cold, and a lead who went silent after the call cold;
- called a started checkout warm and a webinar alone cold ("may simply be shopping around");
- marked "Not for us right now" as Lost, asking for a reason.

Vick's lead rules are **not changed** until she answers the follow-up document sent in place of the 23 Dec meeting (Victoria, 22 Dec).

### Answers from the question page, 18 November 2026

Saved on the shared question page between 9:07 and 9:30 AM CST, in her words. Her answers are quoted exactly; "choice" is the option she picked.

| Question | Her answer | What happened |
|---|---|---|
| Second capability to build | Choice: lead temperature and pipeline stage | Build order: prospect discovery, then lead temperature |
| Session to watch her find prospects | Choice: next week | Victoria books it |
| Pause automatic offer re-scoring | Choice: keep it running | Decision settled; re-scoring stays on |
| Pass marks | "A maximum of two call attempts in day per lead." | Recorded as a contact limit; pass mark asked again |
| What makes a lead warm | "Those who booked an appointment by Call with Cora, text or email. Also those who answered and have considered joining the program. Also Those who reply to the email positively." | Warm definition for the lead temperature capability. Cora is the platform's AI assistant that books calls (confirmed by Victoria, 18 Nov). To confirm: what makes a lead cold |
| What always stays with a person | "Enrollment walkthrough, any support issues, anything payment related." | See Q3 above |
| When a call counts as missed | Choice: 15 minutes | Vick's missed-call explainer now uses 15 minutes by default |
| Review before access is removed after a reversal | "Taiwo is the one working on this" | Passed to Taiwo |
| Next cohort dates | "Ali sets the dates." | Passed to Ali |
| Team prices | "Not sure. Ali should know." | Passed to Ali |
| Lead moved back by hand | Choice: no, automation can move it | No platform change needed |
| How sponsors add people | "No protocol yet. Ask either Taiwo or Ali" | Passed to Taiwo and Ali |
| Findings that repeat every day | Choice: hold it back after the first time | Billing watch now holds unchanged repeats back |
| Payment linked to the wrong person | Choice: to admissions operations; "Admissions support." | Payment handoff findings name admissions operations |
| Old price mentions in archived files | "No it shouldn't be counted as live." | Read as: archived copies are not live. Confirmed 9 Dec, see below |
| Stuck renewal reminders | Choice: yes, report them | Vick now lists claimed reminders more than a day past their date |
| 20 minutes with Taiwo on reporting duties | Choice: yes, a separate time | Victoria books it |

### Answers from the question page, 9 December 2026

Saved between 9:05 and 10:13 AM CST. Quoted exactly; "choice" is the option she picked.

| Question | Her answer | What happened |
|---|---|---|
| Pass mark for trusting Vick | Choice: 8 out of 10 | Used as the lead-sorting pass mark (Q5) |
| What makes a lead cold | "When it does not respond to emails, text, or calls. It's considered lost if they haven't responded within 5 attempts." | Cold rule recorded (Q4). Attempts and closed leads confirmed 16 Dec |
| How far "payment related" reaches | Choice: only payment actions; "He can answer payment related questions" | Q3 clarified: answering questions from records is allowed |
| Old $4,500 price: which copies first | Choice: yes, fix what people see first, list archived copies separately | Confirms the 18 Nov reading. Live copies first; archived listed separately, not counted as live |
| What makes a lead hot | "Considered a thot [hot] lead if they respond or consider to set up an appointment with an advisor (Roselen). They are contacted within 2-3 days." | Hot rule recorded. Overlaps her warm rule (booking an appointment); to confirm the line between them |
| Where the time per lead goes | "Investigating leads takes at least 5-10 minutes, this include reading the summery of their inquiry with Cora. Then the rest is spent contacting them." | Sorting is about 5 to 10 minutes of each lead; the rest is outreach |
| What she has when a lead arrives | "There is smart list. I only know that's its a new lead if there's no tagging yet. A tag is added after the first contact." | A new lead is one with no tag yet; first contact adds a tag |
| When a lead comes to her first | Choice: yes, those five; "Yes it goes through Roselen then she tags it to the proper channel" | Five review situations confirmed; Roselen tags reviewed leads to the proper channel |
| A one-page list each working day | Choice: yes, a daily page | Daily list stays as the deliverable |
| Sorting about 20 made-up leads herself | Choice: next week | Victoria books it |

---

## Sources

| Reference | What it shows |
|---|---|
| `docs/discovery/03-role-and-da-transition.md` | Roselen's five steps, earlier answers, readiness tests with pass marks left open |
| `docs/discovery/02-agent-anatomy.md` | Coordination absent; where safeguards and inputs live |
| `docs/discovery/01-system-classes.md`, query Q1 | 32 capabilities, 12 human-decision, 8 move money |
| `services/agentDomain/agentDomainRegistry.ts:82-84`, `:188-189` | The access blocker |
| `services/agentDomain/agentDomainReleaseLadder.ts:128-142` | No agent-to-agent handoff |
| `models/AiAgent.ts:331` | `enabled`, how an agent is switched off |
| `models/AgentRoleCharter.ts:88` | `authority_forbidden` |
| `backend/src/seeds/seedKbData.ts:67-68` | Roselen's working hours and timezone |
| `docs/synthflow-warm-lead-prompt.md:3-4` | The Cora voice agent handles warm leads |
| `docs/architecture/ai-workforce-management/CURRENT_STATE.md:94` | No evaluation criteria exist to borrow |
| `/agent-domains-mine`, `/agent-domains-mine/sales`, `/coverage` (live, November 2026) | Vick disabled, 0 tools; 0 of 32 confirmed; the four-price blocker |
