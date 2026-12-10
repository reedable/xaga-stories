# Exclude a semantic class from a Topic

## Summary

Let a user give a Topic an optional **Exclude** description so automatically matched
articles and annotations that fit an unwanted semantic class are omitted.

## Requirements

- Add one optional **Exclude** description and one exclusion similarity
  threshold to a Topic definition.
- Continue using the Topic description and its existing threshold to identify
  candidate semantic matches.
- Apply hard-exclusion semantics: omit a candidate when its similarity to the
  **Exclude** description meets or exceeds the exclusion threshold.
- Apply **Exclude** to automatically matched articles and annotations.
  Preserve manually added articles and annotations even when they match
  **Exclude**.
- Keep existing Topics fully backward compatible: a Topic without a non-empty
  **Exclude** description must return the same results it does today.
- Present the field as **Exclude**, not as a generative-model "negative prompt,"
  and explain that it describes automatic matches the Topic should omit.
- Expose an independently adjustable exclusion threshold alongside the existing
  inclusion threshold. Use the existing Topic threshold default and input
  rules for the exclusion control.
- Persist authored exclusion text and its threshold with the Topic. Keep any
  exclusion embedding derived and recoverable from that durable definition.
- Recompute the derived exclusion embedding when the exclusion text changes,
  remove it when the text is cleared, and rebuild it during embedding recovery.
- If an exclusion has yet to be indexed, apply no exclusion. When existing
  exclusion text changes, keep the last indexed exclusion active until the
  replacement is ready. Clearing the text stops exclusion immediately.
  An obsolete indexing result must not restore a cleared or superseded rule.
- Increment the library storage minor version while the app remains at major
  version 0.
- Apply the same inclusion and exclusion semantics wherever Topic membership
  and counts are derived so the sidebar count and opened Topic list agree.

## Remaining work

- Extend the Topic domain model, Markdown front matter, parser, writer, Tauri
  commands, TypeScript types, and platform methods with the optional exclusion
  definition and threshold.
- Choose and document a derived-vector representation that keeps the Topic's
  inclusion and exclusion embeddings distinct without treating either as an
  additional source of truth.
- Extend Topic embedding jobs, checksum behavior, deletion, and recovery to
  maintain the exclusion vector.
- Update Topic list and count queries to evaluate the inclusion threshold first
  and then remove matches at or above the exclusion threshold, while retaining
  explicit manual members.
- Add **Exclude** and its threshold to the shared Topic form used by the Topic
  dialog and inline **Add to Topic** creation flow.
- Cover absent and cleared exclusions, positive-only matches, excluded matches,
  matches close to both descriptions, automatic and manual annotations that
  match the exclusion, manually added articles that match the exclusion,
  edits while indexing is pending, clearing with work in flight, recovery,
  counts, filters, and persisted-library compatibility.
- Run Rust and frontend formatting, lint, tests, and the production build.
- Document Topic inclusion, exclusion, manual-membership precedence, and derived
  embedding ownership in the durable architecture documentation.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/md.rs`
- `crates/xaga-core/src/persistence/topics.rs`
- `crates/xaga-core/src/embeddings/row.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/query/topics.rs`
- `src-tauri/src/commands/topics.rs`
- `src/components/dialogs/EditTopicDialog.tsx`
- [Shared Topic form](../../../xaga/main/src/components/dialogs/TopicFormFields.tsx)
- [Data ownership and derived indexes](../../../xaga/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
