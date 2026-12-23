# Save and show Feed descriptions

## Summary

Save the description that a publisher supplies for a feed, use it to match the
Feed in semantic search, and show it as read-only text in **Edit Feed**.

### Evidence and examples

From the code, not from running the app:

- `apply_incoming_xml` saves a fetched feed's ID, title, dates, and entries. It
  does not save the description, and no other code sets the Atom `subtitle`.
- `atom_to_feed` reads `subtitle` into `Feed.summary`, and `feed_embed_text` uses
  that summary with the title for the Feed's embedding. A Feed file without a
  `subtitle` is therefore embedded by title alone.
- `FeedSchema` in the frontend omits `summary`, so the value would not reach the
  interface even if it were saved.
- A successful refresh writes the Feed's `.atom` file even when it finds no new
  articles.

## Requirements

- Adding or refreshing a Feed saves the publisher's description from RSS, Atom,
  and JSON feeds as the `subtitle` in the Feed's `.atom` file.
- An existing Feed gets its description at its next successful refresh, without
  being added again.
- A changed description updates the Feed's embedding. An unchanged description
  does not cause the Feed to be embedded again.
- **Edit Feed** shows the description under the label "Description" as plain,
  selectable text that cannot be edited. HTML tags and character references do
  not appear in it.
- A long description does not push the dialog's buttons out of view.
- **Edit Feed** omits the row when the Feed has no description. **Add Feed** does
  not show it.
- Refreshing keeps the Feed's name, default article view, and creation time.
- Tests cover each feed format, a missing description, a description containing
  HTML, and an existing Feed that gains a description.
- The User Guide describes the row in **Edit Feed**.

## Out of scope

- Editing a Feed's description or adding keywords to a Feed.
- Showing the description outside **Edit Feed**.

## Remaining work

Decide:

- Whether a refresh clears a saved description when the publisher no longer
  supplies one, or keeps the last one.
- Whether HTML is removed before the description is saved, which also keeps it
  out of the embedding, or only when it is shown.
- Whether saving `subtitle` changes the library storage model. If it does, the
  story must require a minor-version increment. The format already allows the
  field, and Xaga already reads it.

## References

- [`atom.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/atom.rs)
- [`feeds.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [`row.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/row.rs)
- [`payloads.ts`](https://github.com/reedable/xaga/blob/main/src/platform/native/payloads.ts)
- [`EditFeedDialog.tsx`](https://github.com/reedable/xaga/blob/main/src/components/dialogs/EditFeedDialog.tsx)
- [Library layout](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
