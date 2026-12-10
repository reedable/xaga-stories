# Check commit signing with Xaga-managed Git hooks

## Summary

Track Git hooks in the Xaga repository and provide a pre-commit check for
commit signing. Require verified signatures when publishing new commits to
Xaga, and document hook setup and signing failures.

## Requirements

- Track the executable pre-commit hook in Xaga. Provide repository-scoped
  setup that works in a regular clone and Xaga's bare-repository layout with
  linked worktrees. Explain how to handle an existing hook configuration.
- Check the effective `commit.gpgsign` setting before committing. If signing
  is disabled or unset, abort and print instructions for enabling it. With
  signing configured, let Git perform the signing and report signing failures.
  Confirm this behavior in a disposable clone and a linked worktree.
- Update the development documentation with hook setup, how to check that
  the hook is active, signing requirements, and the limits of the local check.
  Verify that a successful test commit has a valid signature.
- Require signed commits on the Xaga remote for new and existing branches,
  including `main`, with no bypass actors. Confirm that a fresh unsigned
  commit is rejected on both branch creation and branch update, and that an
  equivalent signed commit is accepted. Verify that the existing pull-request
  and release automation paths can still publish signed commits. Use a
  disposable repository or branch for rejection tests.
- Document the difference between the local configuration check and remote
  signature enforcement. Pre-commit runs before the commit exists and sees
  the same `commit.gpgsign=true` for both `git commit -S` and
  `git commit --no-gpg-sign`.

## References

- [GitHub signed commit rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#require-signed-commits)
- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Xaga development documentation](../../../xaga/main/docs/development/index.md)
