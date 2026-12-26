# Name the commands that delete records Delete

## Summary

Xaga's destructive actions convention says that destroying a record is **Delete**, and
that **Remove** only takes something out of a place. Some commands and functions that
delete a record are still named Remove. Rename them.

### Evidence and examples

Read in the code at Xaga `e6073b3d` (2026-12-26).

- `remove_feed`, `remove_annotation`, `remove_bookmark`, and `removeGroup` delete
  records. `delete_topic` and `delete_tag` already match the convention.
- The names appear in `src-tauri/command_registry.json`, `src-tauri/src/commands/`,
  `src/platform/`, the hooks and components that call them, and
  `crates/xaga-core/src/library_writer/` and `persistence/`.

## Requirements

- Commands and actions that delete a record are named Delete, from the interface to
  `xaga-core`.
- Saved libraries and journals still open.
- Names for taking something out of a place keep Remove.

## Sequencing

The active stories
[bookmark-files--imported-collection](../../active/feature/bookmark-files--imported-collection.md)
and [saved--commented-articles](../../active/feature/saved--commented-articles.md) change
the same platform and library files. Start after both have merged.

## References

- [Destructive actions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md)
