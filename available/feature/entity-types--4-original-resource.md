# Store a reference to the original resource

## Summary

An `Entry` does not name its stored PDF. Only the filename connects them, so Rust
looks on disk to learn whether an `Entry` has a stored PDF. Reference the original binary
resource in frontmatter and in the domain types, without storing its format.

### Evidence and examples

- A new PDF companion holds `id`, `source`, `title`, `aliases`, `created`
  and `tags` (`crates/xaga-core/src/persistence/pdfs.rs:241-271`).
- The indexer probes the disk for an `Entry` with no body and no summary
  (`pdfs.rs:34-53`).
- Images and favicons are named by the `Entry` that uses them.

## Sequencing

Part 4 of `entity-types`. Independent of parts 1 to 3. Part 5 follows.

## Requirements

- An `Entry` with an original binary resource references it in the frontmatter
  field `reference`. `Entry` carries the reference.
- Every resource is identified by its `Entry`'s ID, the normalized URL hash.
  The value follows the article image convention
  (`crates/xaga-core/src/library.rs:413-421`): `../pdfs/<id>`, with no
  extension. The `library` API builds and resolves it, in the library or in
  Trash, and refuses any other value.
- An `Entry` built without reading its Markdown file, such as from an index row,
  has an `Unknown` reference, not `None`
  (`docs/conventions/vocabulary/semantic_vocabulary.md`).
- `EmbeddedEntry` already has a `reference` field holding an annotation's parent
  article ID, and it flattens `Entry` (`crates/xaga-core/src/types.rs:187-197`).
  Its serialized output must not carry two `reference` keys.
- The format is not stored. It is read from the resource's bytes by the code
  that needs it, and an unrecognized format is refused.
- Add no format-specific domain type.
- Indexing, including recovery, handles an `Entry` with a reference like any
  other `Entry` and does not probe the disk. An `Entry` with no body and no
  summary is embedded from its title, as other Entries are. This is intentional:
  a PDF companion, whose title is its URL, gets a vector from that URL.
  Update `docs/architecture/security/wry_pdf_routing.md`, which says recovery
  computes no such vector.
- Require a minor-version increment and an explicit library upgrade that adds
  the reference for existing PDFs. The upgrade leaves a stored PDF that has no
  `Entry` unchanged.
- Trash, restore and permanent deletion keep the `Entry` and its resource
  together.

## Compliance

Secure by Default: a stored reference is untrusted input. Show that a reference
outside the allowed location is refused, and that a resource whose bytes do not
match a recognized format is not opened.

## Out of scope

- PDF text extraction.
- An index column for the reference. A resource is identified by its `Entry`'s
  ID, so code holding an `Entry` built from an index row finds the resource
  through that ID.

## References

- `crates/xaga-core/src/library.rs`
- `crates/xaga-core/src/md.rs`
- `crates/xaga-core/src/persistence/pdfs.rs`
- `crates/xaga-core/src/library/upgrade.rs`
- `docs/architecture/library/library_layout.md`
- `docs/architecture/security/handling_persisted_content.md`
