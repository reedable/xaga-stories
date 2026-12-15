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
- An index column for the reference. Opening a saved article reads the full
  `Article` by ID before it checks for a stored PDF
  (`src/hooks/useContentLoader.ts:66-68`), so the reference does not need to be
  on an `Entry` built from an index row.

## References

- `crates/xaga-core/src/library.rs`
- `crates/xaga-core/src/md.rs`
- `crates/xaga-core/src/persistence/pdfs.rs`
- `crates/xaga-core/src/library/upgrade.rs`
- `docs/architecture/library/library_layout.md`
- `docs/architecture/security/handling_persisted_content.md`
