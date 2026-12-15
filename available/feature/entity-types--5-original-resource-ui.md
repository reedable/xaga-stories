# The UI uses the resource reference

## Summary

The UI requests stored PDF bytes for each URL it opens to find out whether there
is a PDF. Use the reference on the `Entry` instead.

### Evidence and examples

- `useContentLoader` calls `readStoredPdf` before loading a saved article or the
  web page (`src/hooks/useContentLoader.ts:71-97`).
- The command reads and encodes the whole file, also when an external viewer is
  used and the bytes are ignored (`src-tauri/src/commands/articles.rs:45-77`).

## Sequencing

Part 5 of `entity-types`, after part 4.

## Requirements

- The UI domain types carry the resource reference.
- For an `Entry` the UI already has, it requests resource bytes only when the
  `Entry` has a reference.
- An `Entry` from a list is built from an index row, so its reference is
  `Unknown`. The UI then asks by the `Entry`'s ID, and Rust reads the reference
  from the `Entry`'s Markdown file.
- The UI supplies no local path to open a resource.
- Code that tells an annotation from an `Entry` by the presence of `reference`
  uses `__kind` instead (`docs/architecture/interface/type_identity.md`). This
  includes `toListEntity` and `isPartialAnnotation`
  (`src/platform/native/payloads.ts:207-210`, `src/types.ts:60-71`).
- PDF viewing works as before, inline and in an external viewer.

## Out of scope

- A URL from a link or the address bar, for which the UI has no `Entry` yet. It finds a
  stored resource as it does today.

## References

- `src/domain.ts`
- `src/platform/native/payloads.ts`
- `src/hooks/useContentLoader.ts`
- `src/components/content/EntityView.tsx`
- `src-tauri/src/commands/articles.rs`
