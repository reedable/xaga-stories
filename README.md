# Xaga stories

Track ideas and remaining work for Xaga here. Use the story folders to see what
is active, available, deferred, or awaiting review.

## Repository workflow

Commit story and idea changes directly to `main` and push them to `origin/main`.
For story implementation in `xaga`, use the latest `origin/main` as the base
ref. Every commit on the story branch must be signed, and implementation pull
requests target `main`.

### Claim a story

Before choosing a story, run `git pull --ff-only origin main` on `main` in
`xaga-stories`. Select a story from `available/`, move it to `active/`, then
commit the move and push it to `origin/main` before beginning implementation.

If the push is rejected because `origin/main` advanced, fetch the latest
changes and confirm the story is still in `available/` on the remote. If it is,
reconcile your move with the remote changes and retry the push. If the story
has already moved, drop your local claim and choose from the latest set of
available stories.

## Organization

[Ideas](ideas/) can be prose, drawings, code snippets, runnable experiments, or
collections of artifacts. Keep only ideas that are not represented by stories.
When an idea becomes one or more stories, delete the idea file in the same
change. When only part of an idea becomes a story, keep only the part that
the stories do not cover. Apply this rule regardless of which story
directory holds the work.

Story files describe remaining work and live in one of four directories.

- **[`backlog/`](backlog/)** — items needing review, grooming, splitting, or prerequisite decisions before they can be selected.
- **[`deferred/`](deferred/)** — reviewed items deliberately deprioritized from upcoming work.
- **[`available/`](available/)** — bounded items ready to be picked up without further grooming or unresolved prerequisite decisions.
- **[`active/`](active/)** — the small set of items currently selected for implementation or investigation.

Task documents live directly in their state directory; do not subdivide lifecycle
directories by architecture, subsystem, or work area.

Review moves a backlog item to `available/` when it is ready for selection or to
`deferred/` when it is deliberately deprioritized. A deferred item moves to
`available/` when reconsidered and made eligible for selection; an available or
active item may return to `deferred/` when explicitly deprioritized. Selection
moves an available item to `active/`. Move tasks rather than copying them between
states. There is no `done` state: delete the task when its remaining work is
resolved rather than retaining a completion report or task history. Code and
durable documentation must not cite transient tasks in any state.

Treat work that must land in sequence as parts of the same story. Use
a shared group slug with a distinct modifier for each part and record the
order in each part. Both can live in `available/` once their scope and prerequisite
decisions are settled. Claim the dependent story only after its prerequisite
work lands.

## Transient task structure

The purpose of a transient task document is to define the limits of work: what must change, what is out of scope where ambiguous, and how to tell when the task is complete. It is a working specification, not a progress report or a pitch.

Include only information needed to implement or verify the task. State each point once; do not repeat requirements as work items or expand references into explanations. Omit motivational prose and commentary about the document itself. Bound investigations by a specific question or coverage and a completion condition; avoid catch-all work such as “audit other error paths.”

Transient task documents use these sections, in order:

- **Summary** — the problem or desired outcome and the scope of the remaining task.
  Use an optional **Evidence and examples** subsection for concrete details
  needed to understand the issue, reproduce it, or verify the fix. Include
  triggering inputs or URLs, fixtures, exact errors or prompts, observed
  behavior, and measurements or estimates with their conditions as applicable.
- **Sequencing** (optional) — the order in which related stories must land.
- **Requirements** — the conditions the remaining work must satisfy.
- **Out of scope** (optional) — nearby changes the story deliberately excludes. Include this section when an implementer could reasonably expect those changes to be part of the story.
- **Remaining work** (optional) — concrete outstanding work that the requirements alone do not make clear. Omit this section when the requirements already describe what remains. Add it when work carries across sessions or needs a handoff, and record only the outstanding steps or blockers.
- **References** — links to relevant durable documentation, code, and related tasks.

Every `test__` story states its **Question**, **Outcome**, and **Implications**.
State what the test should confirm or find out, what evidence the report to the
user must contain, and what the possible results would mean. Keep product
changes in a separate story.

When reformatting a story, preserve the evidence and examples that still matter
to implementation or verification. Keep the details in the story even when a
reference also points to their source. Distinguish observed results from
estimates and behavior that still needs verification.

Keep transient tasks focused on remaining work. Do not include completed-work summaries, implementation history, or lists of resolved items. Remove work as it is completed. Lasting decisions and descriptions of implemented behavior belong in durable documentation.

Every task that changes the library storage model must explicitly require a
minor-version increment while the app remains at major version 0.

## Transient task filenames

Transient task files use a BEM-like name. The category is the block and
the story slug is the element:

`<category>__<story-slug>.md`

Use kebab case within the slug. For a small set of closely related stories, use a
shared group slug and distinguish each story with a modifier:

`<category>__<group-slug>--<story-slug>.md`

Use modifiers only when the relationship is close enough that the files benefit
from sorting together; standalone stories do not need one. A category names why
the item was raised, rather than the kind of implementation needed to finish it. Two tasks requiring
the same kind of code change can therefore carry different categories.

The label is one of six words:

- **`compliance`** — raised by a security, accessibility, policy, or legal concern. This category takes precedence over the other categories. Reedable’s [Accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md) makes accessibility a requirement.
- **`defect`** — raised because current behavior is defective relative to its documented or intended behavior.
- **`enhancement`** — raised because new or better product capability is wanted, whether the capability is entirely new or changes existing behavior.
- **`refactor`** — raised because of an internal structure or quality concern with a known target and no intended behavior change.
- **`spike`** — raised because an open design decision, unverified assumption, or unmeasured behavior must be resolved before the work can be scoped.
- **`test`** — test-only work to verify current behavior and report the results to the user.

`compliance` wins when more than one category applies. Among the remaining categories,
classify by why the item was raised rather than guessing how it will eventually be
resolved. A spike remains a spike when investigation reveals a small fix; re-file
it under the category matching the now-known work. Use one category per file and split an
item that has two independent origins.

`defect` and `enhancement` avoid `bugfix` and `feature`, which double as
git-flow branch prefixes and Conventional Commits types. `enhancement` uses the
familiar issue-taxonomy term and is narrower than the generic `improvement`, which
can also describe refactoring or other internal quality work.

## Story readiness

**Run an independent review only when the user explicitly asks for one.**
This applies to initial reviews and follow-up reviews after edits. Assess
ordinary story readiness yourself without delegating.

Check for unresolved decisions, contradictions, missing acceptance criteria,
unsupported scope, and conflicts with applicable principles, architecture, and
conventions. Verify relevant claims against code. Resolve concrete blockers
before declaring the story ready. When a decision belongs to the user, explain
the evidence and options.

When the user requests an independent review, give a fresh reviewer the story
path, repository access, and a neutral request to assess readiness under
`AGENTS.md`. The reviewer should receive no inherited conversation history or
author conclusions. Report the verdict and concrete blockers separately from
optional improvements. Keep review results in the work report.

## Story completion

Before reporting completion or deleting a resolved story, follow the
[Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate) and run the
[formatting checks](https://github.com/reedable/xaga/blob/main/docs/conventions/formatting.md) after the final edits. Use the
[verification handoff](#verification-handoff) for required checks that need an
unavailable environment.

Keep the story active until all implementation pull requests have merged and
the required verification has passed. When the story is complete, delete its
file and publish the deletion to `origin/main`.

## Verification handoff

Verification accompanies implementation. Run every applicable check that can
run in the available environment. When a required check depends on unavailable
access, hardware, or a desktop session, record the outstanding verification in a
**Verification handoff** subsection under **Remaining work** in the original story.
Add **Remaining work** if the story does not already have that section.

- Identify the exact commit to verify and the branch or other published location
  where the tester can obtain it. State the required environment, setup, and
  fixtures. Give the human tester exact steps or a runnable script, expected
  results, and the evidence to record for each outstanding check.
- Push the implementation and the updated story so the tester can access both.
  In the work report, state what passed, what prevented the remaining checks,
  and where to find the handoff subsection.
- Report the observed results in the work report. If a check fails, report the
  evidence and track the remaining work in the story. Apply the
  [story completion rules](#story-completion) once verification is complete.
