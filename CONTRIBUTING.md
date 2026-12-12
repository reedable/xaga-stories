# Contributing

## Branching

This repository has two kinds of change, and they reach it differently.

### Story updates

A story update adds, edits, moves, or deletes a story or idea file: claiming a
story, returning it to `available/`, closing it, or revising its text. Commit it
directly to `main` and push it to `origin/main`. Run story commands from the
`main` checkout.

### Story management policy

The story management policy is how stories are categorized and worked:
the `bugfix/`, `feature/`, `spike/`, and `test/` categories, the lifecycle
directories, and the branch and worktree rules for each. These rules are written
in this repository's documentation. A change to them changes the process, not a
story. Make it on a branch named for its category, such as
`feature/test-story-classification`, checked out as a linked worktree under this
repository's worktree base, and deliver it through a pull request.
