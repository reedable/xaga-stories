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
  `Unknown`. The UI adapter marks it `Unknown`; an `Entry` read by ID has its
  reference or none. For an `Unknown` reference the UI asks by the `Entry`'s ID,
  which every route carries, and Rust reads the reference from the `Entry`'s
  Markdown file. If that file cannot be read or its reference is refused, the
  UI continues as it does today when no PDF is stored.
- The UI supplies no local path to open a resource.
- Code that tells an annotation from an `Entry` by the presence of `reference`
  uses `__kind` instead (`docs/architecture/interface/type_identity.md`). The
  list payload never carries an `Entry`'s resource reference, so `toListEntity`
  still tells rows apart by `reference` and sets `__kind: "annotation"` on the
  `PartialAnnotation` it builds (`src/platform/native/payloads.ts:207-210`).
  `isPartialAnnotation` (`src/types.ts:60-71`) and the `"reference" in entity`
  checks in `src/components/list/useEntityListData.ts:795`, `:820` and
  `src/hooks/useAnnotations.tsx:61`, `:67` check `__kind`.
- A new by-ID command is added to `src-tauri/command_registry.json` with its
  classification, and `src-tauri/tests/loader_acl.rs` covers it
  (`docs/architecture/security/command_surface.md`).
- Update `docs/architecture/security/command_surface.md`,
  `docs/architecture/security/handling_persisted_content.md` and
  `docs/architecture/security/wry_pdf_routing.md`, which describe opening a
  stored PDF by URL.
- PDF viewing works as before, inline and in an external viewer.
- Xaga checks a resource's bytes before sending them to the UI or opening them.

## Out of scope

- Skipping the byte read when the external viewer is used. The same read serves
  the inline viewer, which needs the bytes, so today's behavior is correct.
- A URL from a link or the address bar, for which the UI has no `Entry` yet. It finds a
  stored resource as it does today.

## References

- `src/domain.ts`
- `src/platform/native/payloads.ts`
- `src/hooks/useContentLoader.ts`
- `src/components/content/EntityView.tsx`
- `src-tauri/src/commands/articles.rs`
- `src/hooks/useRouter.tsx`
- `src/platform/Platform.ts`
- `src/platform/TauriPlatform.ts`
- `src/platform/capture/MockPlatform.ts`
- `crates/xaga-core/src/types.rs`
