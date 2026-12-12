# Verify the batching and new feed list work on Xaga main

## Summary

Run the checks that the merged interactive batching and new feed list work still
lacks, on Xaga's `main`, and report what was observed. The test changes no
product behavior.

### Evidence and examples

- `npm run test:gui` has not completed in one pass on the merged code. Separate
  runs stopped at `loader_lifecycle_webview.rs:928` (favicon fallback assertion),
  at `article_processor_webview.rs:264` (expected last step `readability`, got
  `extract`), and, with other builds running, at `loader_loopback_webview`
  (`fixture_complete=false`). Each of those tests passed when run alone. GitHub's
  workflows do not run `test:gui`.
- The before-and-after measurement for Add Feed, feed refresh, feed import, and
  bookmark import has not been taken. `add_feed_at_design_scale` in
  `crates/xaga-core/src/embeddings/service/add_feed_scaling.rs` compares one
  `UpsertEntry` job per article with `UpsertEntryBatch` jobs at the design target
  of 2,000,000 rows. It needs an installed embedding model.
- The new `add_feed` return, `mark_entries_read`, and the new feed list have not
  been exercised in the running app over native IPC.

## Question

Does Xaga's `main` pass the native GUI tests in a complete run, what do the
batched index updates measure at the design target, and do the merged Mark all
read and new feed list behaviors work in the running app?

## Outcome

A report to the user containing:

- the `main` commit tested and the machine, with `core.hooksPath` unchanged and
  no other builds running;
- the outcome of each `npm run test:gui` run, naming any failing test and whether
  it passed when run alone;
- the output of `add_feed_at_design_scale`, with the single-change delay
  measured during the operation;
- for each step below, what the app showed.

## Implications

- Complete passing `test:gui` runs support closing Mark all read and the two new
  feed list stories. A test that fails repeatedly on an idle machine is a
  separate `bugfix/` story.
- The measurement completes the remaining work of Add Feed, feed refresh, feed
  import, and bookmark import. Recording it in the design-scale documentation
  belongs to those stories.
- A step that behaves differently in the app than in the browser tests is a
  separate `bugfix/` story.

## Requirements

- Test a clean checkout of Xaga `main` and record its commit.
- Run `npm run test:gui` to completion at least three times, one after another,
  and record each outcome.
- Run `cargo test --release -p xaga-core --lib --locked add_feed_at_design_scale -- --ignored --nocapture`
  and report its output.
- In the running app, with indexing on:
  - Mark all read on a list of more than 64 Entries marks them read, keeps them in
    the list, and updates the counts.
  - Adding a new feed shows its articles at once, and they remain when the user
    leaves the feed and returns before the index has them.
  - Importing an OPML file and a bookmarks file adds their feeds and Entries.

## References

- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
- [Xaga verification workflow](https://github.com/reedable/xaga/blob/main/docs/development/verification.md)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Xaga commands and queued jobs](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/carry_intent_end_to_end.md)
