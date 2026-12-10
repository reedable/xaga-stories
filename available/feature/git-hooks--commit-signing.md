# Share repository-managed Git hooks across Reedable projects

## Summary

Establish a reusable way for Reedable projects to share version-controlled Git
hooks. Adopt it in Xaga and add a pre-commit signing configuration check as
the first shared hook.

## Sequencing

Establish and verify shared hook setup before adding the signing check.

## Requirements

- Establish an authoritative source for shared hooks and a documented way for
  a project to adopt, activate, and update them. A second project must be
  able to consume the same hook without maintaining a separate implementation.
- Apply the setup in Xaga. Verify activation in a regular clone, in Xaga's
  bare-repository layout with linked worktrees, and in a disposable second
  project. Keep activation repository-scoped and preserve any existing hook
  configuration when applying the setup.
- Add a pre-commit check for the effective `commit.gpgsign` setting. When
  signing is disabled or unset, abort with instructions for enabling it.
  With signing configured, let Git perform the signing and report its
  failures. Verify a rejected commit with signing disabled and a successful
  commit with a valid signature.
- Document project adoption, activation, updates, and troubleshooting.
  Explain that the hook checks configuration before the commit exists and
  receives the same signing setting for `git commit -S` and
  `git commit --no-gpg-sign`.

## Out of scope

Remote signing rules and rollout to other production repositories.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Xaga development documentation](../../../xaga/main/docs/development/index.md)
