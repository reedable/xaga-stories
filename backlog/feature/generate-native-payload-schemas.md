# Generate the remaining native payload schemas from Rust

## Summary

Generate the Zod schemas for everything Rust sends to the UI from the Rust types,
in `camelCase`, and remove the handwritten schemas and field renaming in
`src/platform/native/payloads.ts`.

The [type generation spike](../../active/spike/ts-type-codegen.md) built the
generator with `ts-rs` and `ts-to-zod`. It covers event names, error codes, `Feed`,
and the Tag payloads. This story covers the other payloads.

### Evidence and examples

Handwritten copies have differed from Rust without a build failure:

- `annotation:not-found` was missing from the UI's `ERROR_CODE`, so the UI would
  show "Something went wrong." instead of "This annotation no longer exists."
  This was traced in code, not reproduced in the app.
- `FeedSchema` omitted `summary`, which Rust sends, so the UI dropped it.

From the code:

- `payloads.ts` still has handwritten schemas for Entry, Article, Annotation,
  Topic, Site, Shortcuts, Smart Folders, reading history, counts, search results,
  article diagnostics, and the error console.
- `Entry`, `ListEntity`, and `EmbeddedEntry` implement `Serialize` by hand, and
  `Article` serializes its annotations through a custom function. `ts-rs` reads
  field and `serde` attributes, so it cannot derive what these types send.
- Some events have no schema. `loader:closed`, `feeds:imported`, and
  `bookmarks:imported` only declare a TypeScript type.

## Sequencing

Starts after the prototype on Xaga's `spike/ts-type-codegen--ts-rs` branch merges.

## Requirements

- Every structured payload that a Tauri command or event sends to the UI has a
  schema generated from its Rust type, and the UI parses the payload with it.
- Generated payloads use `camelCase` field names, set on the Rust type so that the
  generated schema and the sent JSON agree.
- A payload type that also defines a saved file format keeps that format.
- Rules stricter than the Rust type, such as a version 4 UUID, are stated on the
  Rust field and appear in the generated schema.
- Each generated schema is tested against JSON serialized by Rust, including
  payloads that omit optional fields.
- `payloads.ts` keeps only conversions that add what Rust does not send, such as
  the `__kind` brand.
- The build fails when a generated file does not match Rust.
- `ts-rs` is not compiled into the shipped app.
- The browser tests and the native GUI suite pass.

## Out of scope

- Generating Tauri command names, arguments, or call wrappers.
- Changing what the UI displays.

## Remaining work

Decide:

- Whether the types with handwritten serialization get plain payload structs that
  `ts-rs` can read, or keep their serializers with handwritten type descriptions.
  A handwritten description can drift from its serializer.
- Whether to keep `ts-to-zod`. It adds 93 development packages and needs its own
  TypeScript 5 beside Xaga's TypeScript 7.
- Whether to deliver this in one change or split it by payload group.

## References

- [`payloads.ts`](https://github.com/reedable/xaga/blob/main/src/platform/native/payloads.ts)
- [`TauriPlatform.ts`](https://github.com/reedable/xaga/blob/main/src/platform/TauriPlatform.ts)
- [`domain.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/domain.rs)
- [`types.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/types.rs)
- [Type identity](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/type_identity.md)
- [Layer ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md)
- [Save and show Feed descriptions](https://github.com/reedable/xaga/pull/269)
