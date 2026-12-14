# The UI uses the resource reference

## Summary

The UI requests stored PDF bytes for each URL it opens to find out whether there
is a PDF. Use the reference on the object instead.

### Evidence and examples

- `useContentLoader` calls `readStoredPdf` before loading a saved article or the
  web page (`src/hooks/useContentLoader.ts:71-97`).
- The command reads and encodes the whole file, also when an external viewer is
  used and the bytes are ignored (`src-tauri/src/commands/articles.rs:45-77`).

## Sequencing

Part 5 of `record-types`, after part 4.

## Requirements

- The UI domain types carry the resource reference.
- For an object the UI already has, it requests resource bytes only when the
  object has a reference.
- The UI supplies no local path to open a resource.
- PDF viewing works as before, inline and in an external viewer.

## Remaining work

- Decide how a bare URL from a link or the address bar, which has no object yet,
  finds a stored resource.

## References

- `src/domain.ts`
- `src/platform/native/payloads.ts`
- `src/hooks/useContentLoader.ts`
- `src/components/content/EntityView.tsx`
- `src-tauri/src/commands/articles.rs`
