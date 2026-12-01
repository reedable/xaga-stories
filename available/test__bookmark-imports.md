# Verify bookmark imports

## Summary

Verify bookmark import through the macOS File menu in a disposable library.
Import may be broken. No failure has been confirmed.

### Question

Does native bookmark import preserve the expected saved state on success,
cancellation, and file-size refusal?

### Outcome

Report which scenarios pass and give reproducible evidence for any failure.

### Implications

File confirmed defects separately. Passing checks close the verification task.

## Requirements

- Limit work to verification, test coverage, and reporting. Record any
  confirmed defect separately with its fixture, reproduction steps, expected
  behavior, and observed result.
- Use synthetic bookmark HTML and isolated library and account data.
- Verify a new URL creates a bookmarked entry, an existing URL updates its
  bookmark color while preserving article content and annotations, and
  duplicate normalized URLs use the first occurrence in the file.
- Verify the documented Blue fallback and an explicitly supplied palette
  color. Check saved files and confirm the affected entries appear in Saved.
- Verify cancelling the chooser leaves the library unchanged. Set the test
  account’s import limit to 1 MiB and choose a fixture larger than that limit.
  Verify the size error is visible and the library remains unchanged. Use the
  existing frontend coverage for partial import failures.

## Remaining work

- Run the existing core bookmark import test and exercise the native File
  menu, file chooser, import, and Saved workflow in a macOS desktop session.
  Add regression coverage where existing tests miss verified behavior.
- Report which scenarios passed, any failures found, and any checks that
  require a verification handoff.

## References

- [Bookmark parser and core test](../../xaga/crates/xaga-core/src/persistence/bookmarks.rs)
- [Native import and index updates](../../xaga/src-tauri/src/native/bookmarks.rs)
- [Bookmark colors](../../xaga/docs/architecture/organization_model.md#reading-state-bookmarks-and-color)
