# Share repository-managed Git hooks across Reedable projects

## Summary

Maintain shared Git hooks in `git-hooks/` in the `reedable` repository.
Provide a shared setup that Reedable projects can use to install and update
them. Adopt the shared hooks in Xaga and verify commit signatures before
pushing.

## Requirements

- Track the shared hooks in `reedable/git-hooks/`. Configure local Git once
  per account to use the hooks from the shared `reedable` clone. Apply the
  hooks to every repository under that account. Existing and newly cloned
  repositories must pick them up without per-repository setup.
  Re-running setup must keep the hooks active and preserve existing hook
  configuration. Updating the shared clone must update the hooks available to
  projects using it.
- Verify the account setup in a regular Xaga clone, in linked worktrees
  attached to Xaga's bare repository, and in a repository outside Reedable.
  Ship the shared setup and Xaga adoption before adding the signing check.
- Add a shared pre-push hook that verifies the actual signature of each
  commit the push would introduce. Abort before updating any destination ref
  if a commit is unsigned or its signature cannot be verified. For an unsigned
  commit, the error must identify the commit by hash, state that it is unsigned,
  and tell the user to recreate it with a valid signature before retrying the
  push. For an unverifiable signature, identify the commit and report the
  verification failure. Verify the unsigned-commit diagnostic and rejection
  when the commit was created with `--no-gpg-sign` even with
  `commit.gpgsign=true`. Cover both a new branch and an existing branch,
  and verify that a push containing only verified new commits succeeds.
- Add a step to the Reedable onboarding documentation that shows how to
  clone the `reedable` repository and configure Git once for the local
  account to enable the shared hooks for every repository.

## Out of scope

Remote signing rules and rollout to other production repositories.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_push)
- [Reedable onboarding](../../../reedable/docs/onboarding/index.md)
