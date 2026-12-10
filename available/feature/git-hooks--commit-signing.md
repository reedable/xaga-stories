# Share repository-managed Git hooks across Reedable projects

## Summary

Maintain shared Git hooks in `git-hooks/` in the `reedable` repository.
Provide a shared setup that Reedable projects can use to install and update them. Install the shared hooks in Xaga and ship the
pre-commit signing configuration check as the first hook.

## Requirements

- Track the shared hooks in `reedable/git-hooks/`. Provide a repository-scoped
  setup command that installs, activates, and updates them for an adopting
  project. Re-running setup must keep the hooks active and
  preserve existing hook configuration. A second project can use the same
  setup command and hook implementation.
- Adopt the shared setup in Xaga. The installed hooks must run in a regular
  clone and in linked worktrees attached to Xaga's bare repository. Ship the
  shared setup and Xaga adoption before adding the signing check.
- Add a pre-commit check for the effective `commit.gpgsign` setting. When
  signing is disabled or unset, abort with instructions for enabling it.
  With signing configured, let Git perform the signing and report its
  failures. Verify a rejected commit with signing disabled and a successful
  commit with a valid signature.
- Keep shared adoption, activation, update, maintenance, and troubleshooting
  instructions in the `reedable` repository. Link to them from Xaga's
  development documentation. Explain that the hook checks configuration before the commit exists and
  receives the same signing setting for `git commit -S` and
  `git commit --no-gpg-sign`.

## Out of scope

Remote signing rules and rollout to other production repositories.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Xaga development documentation](../../../xaga/main/docs/development/index.md)
