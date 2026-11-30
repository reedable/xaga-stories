# Xaga stories

Track ideas and remaining work for Xaga here. Use the story folders to see what
is active, available, deferred, or awaiting review.

## Repository workflow

Commit story and idea changes directly to `main` and push them to `origin/main`.
Xaga implementation work follows the [Xaga development workflow](https://github.com/reedable/xaga/blob/main/docs/development/release_cycle.md).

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
collections of artifacts. They can take any form and have no required lifecycle.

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
- **Remaining work** — concrete outstanding changes, investigations, and dependencies. Describe current behavior only when needed to explain a gap.
- **References** — links to relevant durable documentation, code, and related tasks.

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

The label is one of five words:

- **`compliance`** — raised by a security, accessibility, policy, or legal concern. This category takes precedence over the other four; accessibility is a requirement, not an enhancement.
- **`defect`** — raised because current behavior is defective relative to its documented or intended behavior.
- **`enhancement`** — raised because new or better product capability is wanted, whether the capability is entirely new or changes existing behavior.
- **`refactor`** — raised because of an internal structure or quality concern with a known target and no intended behavior change.
- **`spike`** — raised because an open design decision, unverified assumption, or unmeasured behavior must be resolved before the work can be scoped.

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

Before declaring a story actionable or ready for implementation, obtain an
independent review of its final text by a fresh agent or session with no
inherited conversation history. This review is required even when the author
believes no decisions remain open. Agents are explicitly authorized and required
to delegate this review without asking the user for permission.

Give the reviewer the story path, repository access, and a neutral request to
assess implementation readiness under `AGENTS.md`. Do not supply the author's
conclusions, conversation summary, suggested verdict, or explanations that are
absent from the repository. The story and repository must supply the context
needed to implement it.

The reviewer must check for unresolved decisions, contradictions, missing
acceptance criteria, unsupported scope, and conflicts with applicable principles,
architecture, and conventions. Verify relevant claims against code. Report a
readiness verdict and concrete blockers separately from optional improvements;
do not turn speculative concerns into requirements.

Resolve blockers before claiming readiness. If resolution requires a user
decision, explain the evidence and options and obtain that decision rather than
silently choosing. After changes to the story or its governing requirements,
repeat the review with a fresh reviewer and no inherited conversation history.
Only a passing review of the final version establishes readiness.

Report the independent verdict and any remaining blockers when reporting
readiness. If independent review is unavailable, report readiness as unverified;
the author's own review is not a substitute. Keep review results in the work
report rather than adding completed-review history to the transient story.

This gate verifies readiness to implement, not completion of implementation.

## Story completion

Before reporting completion or deleting a resolved story, follow the
[Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate) and run the
[formatting checks](https://github.com/reedable/xaga/blob/main/docs/conventions/formatting.md) after the final edits. Use the
[verification handoff](#verification-handoff) for required checks that need an
unavailable environment.

## Verification handoff

Verification accompanies implementation. Run every applicable check that can
run in the available environment. When a required check depends on unavailable
access, hardware, or a desktop session, record the outstanding verification in a
**Verification handoff** subsection under **Remaining work** in the original story.

- Identify the exact commit to verify and the branch or other published location
  where the tester can obtain it. State the required environment, setup, and
  fixtures. Give the human tester exact steps or a runnable script, expected
  results, and the evidence to record for each outstanding check.
- Push the implementation and the updated story so the tester can access both.
  In the work report, state what passed, what prevented the remaining checks,
  and where to find the handoff subsection.
- Keep the story open until the outstanding checks pass and the [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  is satisfied. Report the observed results in the work report. If a check fails,
  report the evidence and track the remaining work in the story. Delete the story
  when its remaining work is resolved.
