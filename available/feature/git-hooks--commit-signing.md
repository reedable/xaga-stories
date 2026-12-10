# Share repository-managed Git hooks across Reedable projects

## Summary

Maintain shared Git hooks in `git-hooks/` in the `reedable` repository.
Provide a shared setup that Reedable projects can use to install and update
them. Adopt the shared hooks in Xaga and verify commit signatures before
pushing.

## Requirements

- Track the shared hooks in `reedable/git-hooks/`. Configure local Git once
  per account to use the hooks from the shared `reedable` clone. This is the
  default for every repository used by that account, including repositories
  outside Reedable. Existing and newly cloned repositories use the default
  without per-repository setup. A repository can override it through its own
  Git configuration.
  Re-running setup must keep the hooks active. Updating the shared clone must
  update the hooks available to projects using it.
- Verify the account setup in a regular Xaga clone, in linked worktrees
  attached to Xaga's bare repository, and in a repository outside Reedable.
  Complete and verify the shared setup and Xaga adoption before implementing
  the signing check within this story.
- Add a shared pre-push hook that uses the account's Git signature verification
  to check every commit the push introduces relative to destination refs
  visible to the account. Abort before updating any destination ref if an introduced
  commit is unsigned or its signature cannot be verified. For an unsigned
  commit, the error must identify the commit by hash, state that it is unsigned,
  and tell the user to recreate it with a valid signature before retrying the
  push. For an unverifiable signature, identify the commit and report the
  verification failure. Verify the unsigned-commit diagnostic and rejection
  when the commit was created with `--no-gpg-sign` even with
  `commit.gpgsign=true`. Cover both a new branch and an existing branch,
  and verify that a push containing only verified new commits succeeds.
  Cover a new Xaga feature branch based on the destination's visible `main`,
  which contains older unsigned commits. Verify that the hook checks only
  the newly introduced commits. Xaga work is pushed on feature branches.
  In repositories where we push directly to `main`, its existing history
  contains signed commits.
- Add a step to the Reedable onboarding documentation that shows how to
  clone the `reedable` repository and configure Git once for the local
  account to enable the shared hooks for every repository.

## Out of scope

Remote signing rules and separate rollout work in other production repositories.
History reachable only through hidden destination refs is out of scope. The
workflows in this story use visible destination history.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_push)
- [Reedable onboarding](../../../reedable/docs/onboarding/index.md)
