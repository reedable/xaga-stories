# Share repository-managed Git hooks across Reedable projects

## Summary

Ship version-controlled Git hooks that Reedable projects can install and
update through a shared setup. Install the shared hooks in Xaga and ship the
pre-commit signing configuration check as the first hook.

## Requirements

- Ship a maintained, version-controlled source for shared hooks and a
  repository-scoped setup command that installs, activates, and updates them
  for an adopting project. Re-running setup must keep the hooks active and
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
- Document project adoption, activation, updates, and troubleshooting.
  Explain that the hook checks configuration before the commit exists and
  receives the same signing setting for `git commit -S` and
  `git commit --no-gpg-sign`.

## Out of scope

Remote signing rules and rollout to other production repositories.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Xaga development documentation](../../../xaga/main/docs/development/index.md)
