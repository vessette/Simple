# When a Skill Is the Best Choice

A guide for readers with no technical background

## What is a Skill?

A **Skill** is a set of written instructions that teaches Claude, an AI assistant, how to do one kind of task. Think of a recipe card: it stays in the box until you want that dish, and then it gets you a consistent result.

Claude can open a Skill when your request matches its short description. In Claude Code, you can also call one by typing a slash and its name, such as `/weekly-report`.

## The other features

| Feature | What it is | Everyday comparison |
|---|---|---|
| **A typed request (prompt)** | Instructions you give in the conversation | Telling a helper what you want, out loud |
| **CLAUDE.md** | A file of project rules that Claude Code reads at the start of a session | House rules on the fridge |
| **Subagent** | A separate Claude helper that does a job and reports back | Sending an assistant to another room |
| **MCP connection** | A link to an outside service, such as a calendar or document system | A key to another building |
| **Skill** | Instructions loaded when a task calls for them | A recipe card |

These features work together. Choosing a Skill does not rule out the others.

## Case studies

The following examples are **illustrative**. The people and organizations are invented, and the benefits described are what a Skill is designed to provide, not measured results.

### 1. The weekly report

**Situation:** Priya coordinates volunteers. Every Friday she asks for a report and retypes the same instructions: the section order, the tone and the length.

**Why a Skill fits:** The task repeats and has a preferred shape. A typed request depends on Priya remembering every detail.

**With a Skill:** She saves the instructions once in a `weekly-report` Skill, then types `/weekly-report` and adds this week's notes.

**Advantage:** Less retyping and more consistent reports.

### 2. The reply to an unhappy customer

**Situation:** A small shop wants every complaint reply to apologize clearly, explain the next step and avoid promising refunds that have not been approved.

**Why a Skill fits:** These rules matter only when answering complaints. Placing all of them in CLAUDE.md would load them even during unrelated work.

**With a Skill:** A `complaint-reply` Skill holds the guidance and a sample reply.

**Advantage:** Detailed help appears when it is relevant. A person should still read each reply before sending it.

### 3. Onboarding a new team member

**Situation:** At a community center, only Marcus knows how to prepare the monthly newsletter.

**Why a Skill fits:** The know-how can be written down and shared.

**With a Skill:** Marcus records the steps, a template and a checklist. A new colleague uses the same Skill.

**Advantage:** The method no longer depends on one person's memory. The written Skill also serves as a guide people can read.

### 4. Checking a document the same way every time

**Situation:** Lena reviews grant applications for missing sections.

**Why a Skill fits:** A checklist should be applied in the same order each time. A Skill can also include a small program for exact checks, such as confirming that required headings exist.

**With a Skill:** A `grant-check` Skill runs the check and then reviews the writing.

**Advantage:** Exact items are handled by the program, while judgment calls are explained for Lena to decide.

### 5. Skills working with other features

**Situation:** A team wants a meeting summary from notes kept in an online document system.

| Part of the job | Feature |
|---|---|
| Reach the notes | MCP connection |
| Sort through a large pile of them | Subagent |
| Write the summary in the team's format | **Skill** |
| Follow rules that always apply | CLAUDE.md |

**Lesson:** A Skill supplies the method. It does not by itself connect Claude to the document system.

## The main advantages

- **Reusable:** write the method once and use it again.
- **Consistent:** the same guidance is available each time, though wording can still vary.
- **Loaded when needed:** the full instructions are opened for matching tasks.
- **Shareable:** colleagues can use and improve the same version.
- **Readable:** the instructions are ordinary text that people can review.
- **Expandable:** templates, examples and small programs can be added.

## When something else is better

| Your need | Better choice | Example |
|---|---|---|
| A one-time question | A typed request | "Suggest a title for this flyer." |
| A rule that applies to all project work | CLAUDE.md | "Use British spelling." |
| A large search that would clutter the conversation | Subagent | "Find every file that mentions the old address." |
| Access to an outside service | MCP connection | "Show tomorrow's calendar." |
| An action that must be blocked reliably | Permission settings | "Never open the payroll folder." |

## A quick test

Ask these questions:

1. Do I do this task repeatedly?
2. Is there a particular way it should be done?
3. Is the guidance needed only for this kind of task?
4. Would others benefit from using the same method?

If you answer **yes** to two or more, a Skill is worth trying. This is a rule of thumb, not a strict rule.

## Cautions

- Claude may not open a Skill automatically every time. Calling it by name is more direct.
- Review results, especially when they affect people or money.
- Read any Skill you receive from someone else, because it can contain instructions and programs.
- Keep private information and passwords out of Skills.
- Update a Skill when the process changes.

## Getting started

Choose one small task you repeat often. Write down the steps you follow and what a good result looks like. Turn that into a Skill, try it on a few examples and improve whatever causes confusion.
