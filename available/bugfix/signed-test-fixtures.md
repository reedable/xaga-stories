# Sign the commits and tags that script tests create

## Summary

Xaga's release and version-bump script tests turn signing off, then create
commits in temporary repositories and push them. Every commit must be signed.

### Evidence and examples

- `release-workflow.test.mjs` sets `commit.gpgsign` and `tag.gpgsign` to
  `false`. `prepare-version-bump.test.mjs` sets `commit.gpgsign` to `false`.
- Both files also create commits with `git commit-tree`, which ignores
  `commit.gpgsign`.
- On a machine whose global `core.hooksPath` provides Reedable's `pre-push`
  hook, `npm run test:scripts` reported 57 failures out of 151 tests:
  `pre-push: Commit <id> is unsigned.`

## Requirements

- Every commit and annotated tag created during the script tests, including
  those made by the simulated `gh` and by the scripts under test, has a
  signature that passes `git verify-commit` or `git verify-tag`.
- The tests sign with a key generated for the test run. They need no personal
  key, passphrase, or agent, and run unattended locally and in CI.
- `npm run test:scripts` passes with Reedable's `pre-push` hook installed
  globally and without it.

## Out of scope

- The reuse of an existing unsigned bump commit in
  `prepare-version-bump.mjs`.
- Changes to the `pre-push` hook.

## References

- [Release workflow tests](../../../../xaga/main/scripts/release-workflow.test.mjs)
- [Version bump tests](../../../../xaga/main/scripts/prepare-version-bump.test.mjs)
- [Git commit signing rule](https://github.com/reedable/reedable/blob/main/docs/git/git-signing.md)
