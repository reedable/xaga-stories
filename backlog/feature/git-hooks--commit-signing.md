# Check commit signing with Xaga-managed Git hooks

## Summary

Track Git hooks in the Xaga repository and provide a pre-commit check for
commit signing. Document how to enable the hooks and resolve signing failures.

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

## Remaining work

- Decide whether a signing-configuration check meets the requested scope or
  whether the story must also reject unsigned commits at publication.
  Pre-commit runs before the commit exists. In a disposable repository,
  the hook received no arguments and read the same `commit.gpgsign=true`
  for both `git commit -S` and `git commit --no-gpg-sign`. A configuration
  check catches disabled or missing settings early. A remote signing rule
  can reject unsigned commits when pushed to the refs it protects, including
  commits created outside the hook, and requires separate repository settings.

## References

- [Git hooks](https://git-scm.com/docs/githooks#_pre_commit)
- [Xaga development documentation](../../../xaga/main/docs/development/index.md)
