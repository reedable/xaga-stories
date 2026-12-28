# Xaga stories

Browse [ideas](ideas/), [backlog](backlog/), [deferred](deferred/),
[available](available/), and [active](active/).

## Repository workflow

Follow the [contributing guide](CONTRIBUTING.md) for how changes reach this
repository.

## Story categories

Xaga stories use the categories in the shared
[story workflow](https://github.com/reedable/reedable/blob/main/docs/development/story-workflow.md#story-branch-and-worktree-names).
This repository uses `bugfix/`, `feature/`, `spike/`, and `test/`.

### Test stories

A `test/` story verifies current Xaga behavior and reports what was observed. It
changes no product behavior; a problem the test finds becomes a separate
`bugfix/` or `feature/` story. Each test story states its **Question**,
**Outcome**, and **Implications**, and names the ref of the repository it runs
against.

Test stories live one category level below their lifecycle directory, like other
stories: `backlog/test/`, `available/test/`, `deferred/test/`, and
`active/test/`. They move between those directories by the same rules and follow
the same branch and worktree policy: the story `active/test/<slug>/` has the
branch `test/<slug>`, checked out under the repository's worktree base at
`test/<slug>/`.

## Story completion

Every task that changes the library storage model must explicitly require a
minor-version increment while the app remains at major version 0.

Follow the [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate),
including its formatting requirements, after the final edits. Keep the story
active until all implementation pull requests have merged and required
verification has passed. Delete the completed story directory and push the deletion
to `origin/main`.
