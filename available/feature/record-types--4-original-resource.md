# Record a reference to the original resource

## Summary

A record does not name its stored PDF. Only the filename connects them, so Rust
looks on disk to learn whether a record is a PDF. Reference the original binary
resource in frontmatter and in the domain types, without storing its format.

### Evidence and examples

- A new companion record holds `id`, `source`, `title`, `aliases`, `created`
  and `tags` (`crates/xaga-core/src/persistence/pdfs.rs:241-271`).
- The indexer probes the disk for a record with no body and no summary
  (`pdfs.rs:34-53`).
- Images and favicons are named by the record that uses them.

## Sequencing

Part 4 of `record-types`. Independent of parts 1 to 3. Part 5 follows.

## Requirements

- A record with an original binary resource references it in frontmatter, and
  the domain object carries that reference.
- The format is not stored. It is read from the resource's bytes by the code
  that needs it, and an unrecognized format is refused.
- Add no format-specific domain type.
- The indexer does not probe the disk to decide whether to embed. A record with
  a resource, no body and no summary gets no vector.
- Require a minor-version increment and an explicit library upgrade that adds
  the reference for existing PDFs.
- Trash, restore and permanent deletion keep the record and its resource
  together.
- A record whose content is its resource is an `Article`, also when its body
  is empty. Update the `Article` definition to say so.

## Compliance

Secure by Default: a stored reference is untrusted input. Show that a reference
outside the allowed location is refused, and that a resource whose bytes do not
match a recognized format is not opened.

## Out of scope

PDF text extraction.

## Remaining work

- Name the frontmatter field.
- Decide which types carry the reference. List results are built from index
  rows, which do not hold it.
- Decide whether the HTML body of a record that later gained PDF bytes counts as
  the PDF's text.
- Define the upgrade behavior for a stored PDF that has no Markdown record.
- Reconcile with `ideas/pdf-text-extraction-and-indexing.md`, which asks for the
  Entry to be represented as a PDF explicitly.

## References

- `crates/xaga-core/src/library.rs`
- `crates/xaga-core/src/md.rs`
- `crates/xaga-core/src/persistence/pdfs.rs`
- `crates/xaga-core/src/library/upgrade.rs`
- `docs/architecture/library/library_layout.md`
- `docs/architecture/security/handling_persisted_content.md`
