# Export every tagged article when a Tag rename ends during the export

## Summary

Exporting the articles with a Tag may leave one out, without a warning, if a rename of
that Tag ends between reading the article's file and looking up its tags. Prove whether
this can happen. If it can, export the article.

### Evidence and examples

This comes from reading the code at Xaga `6ebbcae1` (2026-12-26). It has not been
reproduced, and nobody has reported it. The time in which it can happen is short.

1. `for_each_entry` in `persistence/walk.rs` reads an Entry file that still has the old
   name.
2. The rename changes that file, finishes, and retires the old name.
3. `project_entity_tags` looks up the old name. `CachedResolver` reads `tags.yaml` again
   because it changed, and the old name no longer belongs to a Tag.
4. `registered_ids` drops a name that it does not know. `export_tagged_articles` then
   skips the article as one without the Tag, and the read still counts as complete.

- With other tagged articles, the export succeeds without this one. If it was the only
  one, the export says that no article has the Tag.
- A merge also retires a name when it ends, so exporting the surviving Tag may have the
  same problem.
- The failures of `an_export_uses_current_tag_names_and_leaves_out_deleted_tags` had
  another cause. The test had no index, so the rename did not change the file.
  [#301](https://github.com/reedable/xaga/pull/301) corrects the test.

### Result

Tests confirmed the problem at `e4b14184` (2026-12-26), for a rename and for a merge.
[#307](https://github.com/reedable/xaga/pull/307) corrects the export.

- One case remains. If the Tag is renamed twice during one export, and the second rename
  ends between reading a file and looking up its tags, the article can still be left out.
- Opening an article, listing the articles of a Feed, and listing Trash also look up tags
  after reading the file. A tag could be missing there until the next read. This comes
  from reading the code and has not been reproduced. It needs a separate decision.

## Sequencing

Start after [#301](https://github.com/reedable/xaga/pull/301) merges. It changes the
export and its tests.

## Requirements

- A test makes a rename end between reading a file and looking up its tags. It controls
  the order and does not depend on timing or repeated runs.
- If the test shows that the article cannot be left out, keep the test if it is useful,
  record the reason in this story, and make no other change.
- Otherwise, an export includes every article that had the Tag when the export started
  and still has it when the export ends, under its old or new name. The exported name is
  a current name of the Tag.
- The same holds when a merge into the exported Tag ends during the export.
- An export does not wait for a rename or merge to finish, and does not stop one.
- An article whose Tag is removed during the export may be included or left out.
- An export still works without the index and in a read-only library.
- `tags.md` describes the behavior if it changes.

## Out of scope

- Articles that a rename misses because the index does not list them under the Tag.
  [Runtime rename](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md#runtime-rename)
  accepts this.
- Other reads that look up tags after reading a file, such as opening an article. If the
  test shows the problem, list the ones it affects for a separate decision.

## References

- [`persistence/bookmarks.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [`persistence/walk.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/walk.rs)
- [`tags.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/tags.rs)
- [`tags/rename.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/tags/rename.rs)
