# Verify bookmark imports

## Summary

Verify bookmark import through the macOS File menu in a disposable library.
The native File menu currently blocks access to the bookmark import chooser.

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

- Run the three native scenarios below after
  [the File menu import defect](../available/defect__file-menu--imports-disabled.md)
  is resolved. At the verified commit, the import control is disabled in a
  writable library, so the chooser, Saved, and refusal results remain pending.

### Verification handoff

The File menu defect was reproduced at Xaga commit
`a7c65c0883c8975c624a5968abaccbbbeb99b921` on
[`test__bookmark-imports`](https://github.com/reedable/xaga/tree/test__bookmark-imports).
Run the remaining workflow on the branch or commit containing the File menu
fix. Use isolated account settings, an active macOS desktop, and a fresh
writable library. Install the checkout's dependencies with `npm ci` and start
Xaga with `npm run dev`. In **File → Open Library**, select a newly created
empty folder. Install the search model in the test account so Saved has an
index. After the new library opens, quit Xaga before seeding the saved article.

In Terminal, assign `library` to that folder and run the following from the
test account:

```sh
fixtures=$(mktemp -d)
id=$(printf '%s' 'https://example.org/existing' | shasum -a 256 | cut -c1-12)
mkdir -p "$library/entries"
cat > "$library/entries/$id.md" <<EOF
---
id: "$id"
source: https://example.org/existing
title: Original title
annotations:
  - id: note
    text: [An annotated passage.]
    occurrence: [0]
    color: blue
    reference: "$id"
    created_at: '2026-01-01'
    note: Preserve this comment.
---

An annotated passage.
EOF
cat > "$fixtures/bookmarks.html" <<'EOF'
<!DOCTYPE NETSCAPE-Bookmark-file-1>
<DL>
<DT><A HREF="https://example.org/new#first">First title</A>
<DT><A HREF="https://example.org/new" COLOR="orange">Duplicate title</A>
<DT><A HREF="https://example.org/existing" COLOR="green">Replacement title</A>
</DL>
EOF
cat > "$fixtures/oversized.html" <<'EOF'
<!DOCTYPE NETSCAPE-Bookmark-file-1>
<DL><DT><A HREF="https://example.org/refused">Refused fixture</A></DL>
EOF
dd if=/dev/zero bs=1048576 count=2 2>/dev/null | tr '\000' ' ' >> "$fixtures/oversized.html"
printf '%s\n' "$fixtures"
```

1. Relaunch Xaga. Choose **File → Import Bookmarks…** and select
   `bookmarks.html`. In **All items → Saved**, look for **First title** and
   **Original title**. In `entries/`, verify one saved article exists for
   `https://example.org/new`, with the first title and Blue. Verify the original
   article has Green and retains its title, body, highlight, and comment. Record
   the Saved list and the relevant saved Markdown.
2. Copy the library's `entries` directory to `"$fixtures/entries-before"`.
   Open **File → Import Bookmarks…** and click **Cancel**. Expect no import
   message, no change in Saved, and no differences from
   `diff -r "$fixtures/entries-before" "$library/entries"`.
3. In **Settings → General → Maximum import file size**, save **1** MiB.
   Open **File → Import Bookmarks…** and select `oversized.html`. Expect a
   visible size-limit error, no **Refused fixture** in Saved, and an empty diff
   from the same baseline. Record the error and diff result.

Record the observed result for each check. File confirmed failures separately
with their fixtures and reproduction steps.

## References

- [Bookmark parser and core test](../../xaga/crates/xaga-core/src/persistence/bookmarks.rs)
- [Native import and index updates](../../xaga/src-tauri/src/native/bookmarks.rs)
- [Bookmark colors](../../xaga/docs/architecture/organization_model.md#reading-state-bookmarks-and-color)
