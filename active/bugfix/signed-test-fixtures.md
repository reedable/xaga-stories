# Sign the commits that script tests create

## Summary

Xaga's release and version-bump script tests turn signing off, then create
commits in temporary repositories and push them. Every commit must be signed.

### Evidence and examples

- `release-workflow.test.mjs` and `prepare-version-bump.test.mjs` set
  `commit.gpgsign` to `false`.
- Both files also create commits with `git commit-tree`, which ignores
  `commit.gpgsign`.
- On a machine whose global `core.hooksPath` provides Reedable's `pre-push`
  hook, `npm run test:scripts` reported 57 failures out of 151 tests:
  `pre-push: Commit <id> is unsigned.`

## Requirements

- Every commit the script tests create has a valid signature.

## Remaining work

- Two tests in `release-workflow.test.mjs` fail where a global
  `core.hooksPath` is set: `Release tag rejected cannot partially update branch
  and tag` and `a concurrent branch push during final publication rejects the
  atomic update`.

## References

- [Release workflow tests](../../../../xaga/main/scripts/release-workflow.test.mjs)
- [Version bump tests](../../../../xaga/main/scripts/prepare-version-bump.test.mjs)
- [Git commit signing rule](https://github.com/reedable/reedable/blob/main/docs/git/git-signing.md)
