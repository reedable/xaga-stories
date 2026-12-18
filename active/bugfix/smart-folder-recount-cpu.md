# Smart Folder recounts keep the CPU busy

## Summary

After startup, 0.28.1-rc.1 keeps CPU usage high. Each Smart Folder count reads
and parses every saved Entry file, and `SmartFoldersProvider` repeats the count
for every folder after the notifications that background indexing emits
continuously. Remove the Date range and Document type criteria from Smart
Folders. The fix lands on `release/0.28.1`.

### Evidence and examples

- A 0.28.1-rc.1 log from 2026-12-18 shows `evaluate_smart_folder` followed by
  `set_shortcuts_menu` every 13–15 seconds from 13:31:45 to 13:32:27, with no
  other IPC between them. Earlier, `set_shortcuts_menu` follows every burst of
  `list_pinned_entries`, count and `evaluate_smart_folder` calls after a refresh
  and recovery that reported 93 feeds to repair.
- `smart_folders::evaluate` resolves Topic and Tag criteria, then calls
  `walk::for_each_entry`, which reads and parses every Entry file and applies
  every criterion in Rust (`crates/xaga-core/src/smart_folders.rs:433-588`).
  Tag criteria do not query LanceDB.
- `SmartFoldersProvider` counts every folder, one at a time, after
  `unread:changed`, `embedding:changed`, and bookmark, Annotation, tag and Trash
  changes, debounced by 400 ms (`src/providers/SmartFoldersProvider.tsx:43-101`).
  Aborting a count does not stop the backend evaluation
  (`src/platform/TauriPlatform.ts:1710-1720`).
- Embedding a new Entry emits `unread:changed`, because the Entry has no
  previous row (`crates/xaga-core/src/embeddings/pipeline.rs:14-31`).
  `embedding:changed` is emitted whenever the Maintenance queue is empty after a
  job (`crates/xaga-core/src/embeddings/service.rs:633-635`).
- `set_shortcuts_menu` rebuilds the native Shortcuts menu. `ShortcutsMenu` sends
  it whenever `useShortcutTargets` returns new targets, including after count
  changes that do not change the menu items
  (`src/components/ShortcutsMenu.tsx:66-98`,
  `src/hooks/useShortcutTargets.ts:37-136`).
- The `saved_count_at_design_scale` debug run on two million Entry files took
  496.0 seconds for a folder with no criteria and 866.2 seconds for a folder
  with a Read status criterion (design scale, "Smart Folder shortcut counts").
- Date range uses `effective_at`, the first of `updated_at`, `published_at` and
  `created_at` that parses as RFC 3339, RFC 2822 or a local timestamp
  (`crates/xaga-core/src/domain.rs:41`). LanceDB stores those columns as text in
  more than one format, so a LanceDB predicate cannot express it. Document type
  comes from the PDF files (`list_pdf_stems`), which LanceDB does not record.
- Smart Folders have been released since 0.23.0. `Criteria` and `DateRange`
  use `deny_unknown_fields` (`crates/xaga-core/src/smart_folders.rs:35-66`), so
  a store saved with `dateRange` or `documentType` fails to read if the fields
  are only removed.

## Requirements

- Smart Folder criteria no longer include Date range or Document type. The
  Smart Folder dialog does not offer them, and evaluation does not apply them.
- A saved Smart Folder that has a Date range or Document type still reads, and
  evaluation ignores those criteria. The next write of
  `metadata/smart-folders.json` omits them from every folder. The library
  storage model does not change, and the library version does not increase.
- Smart Folder evaluation, for both counts and members, uses LanceDB queries
  instead of `walk::for_each_entry`. Tags, Read status, Colors, kind and Trash
  are LanceDB predicates. Unread and Saved counts without Topic criteria come
  from `count_rows`. Each Topic uses its LanceDB vector query with the other
  criteria as its predicate, and the results of several Topics are intersected.
- For Topics, Tags, Read status and Colors, evaluation returns the same members
  and counts as before. An Annotation is treated as read and matches by its own
  color and tags. Tests compare both evaluations on a fixture where LanceDB
  matches the saved files.
- Update the Smart Folder documentation, including the User Guide and
  `organization_model.md` ("Smart Folder criteria"), to remove both criteria.
  Update "Smart Folder shortcut counts" in `design_scale.md` to describe
  evaluation with LanceDB.

## References

- [Smart Folder store and evaluation](../../../../xaga/main/crates/xaga-core/src/smart_folders.rs)
- [Smart Folders provider](../../../../xaga/main/src/providers/SmartFoldersProvider.tsx)
- [Shortcuts menu](../../../../xaga/main/src/components/ShortcutsMenu.tsx)
- [LanceDB predicates](../../../../xaga/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [Smart Folder criteria](../../../../xaga/main/docs/architecture/library/organization_model.md)
- [Design scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
- [Library version metadata](../../../../xaga/main/docs/architecture/library/library_version.md)