# Share repository-managed Git hooks across Reedable projects

## Summary

Maintain shared Git hooks in `git-hooks/` in the `reedable` repository.
Provide a shared setup that Reedable projects can use to install and update
them. Install the shared hooks in Xaga and ship the pre-commit signing
configuration check as the first hook.

## Requirements

- Track the shared hooks in `reedable/git-hooks/`. Configure local Git once
  per account to use the hooks from the shared `reedable` clone. Newly cloned
  Reedable repositories must pick up the hooks without per-repository setup.
  Re-running setup must keep the hooks active and preserve existing hook
  configuration. Updating the shared clone must update the hooks available to
  projects using it.
- Verify the account setup in a regular Xaga clone, in linked worktrees
  attached to Xaga's bare repository, and in a second Reedable project. Ship
  the shared setup and Xaga adoption before adding the signing check.
- Add a pre-commit check for the effective `commit.gpgsign` setting. When
  signing is disabled or unset, abort with instructions for enabling it.
  With signing configured, let Git perform the signing and report its
  failures. Verify a rejected commit with signing disabled and a successful
  commit with a valid signature.
- Add a step to the Reedable onboarding documentation that shows how to
  clone the `reedable` repository and configure Git once for the local
  account to enable the hooks required across Reedable projects.

## Out of scope

Remote signing rules and rollout to other production repositories.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Reedable onboarding](../../../reedable/docs/onboarding/index.md)
