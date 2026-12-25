# Remove the CLI's image cleanup command

## Summary

`xaga-cli images gc` deletes images that saved articles still need. Remove the
command. The CLI is being phased out, and the app already cleans up images when it
saves an article and when it empties Trash.

### Evidence and examples

The command treats any failure to read an article as proof that the article is gone
(`crates/xaga-cli/src/cmd/images.rs:109`). Lookup does not search Trash, and
malformed frontmatter is also a read failure.

In a disposable library with one live article, one article in Trash, one with
malformed frontmatter, and one image directory with no article, the command deleted
the image directories of the last three. The Markdown files of the trashed and
malformed articles remained.

## Requirements

- `xaga-cli images` is no longer a command.
- `--dry-run` still works for `articles repair-summaries`, is still refused for other
  commands, and its error no longer mentions `images gc`.
- Image cleanup on save and when emptying Trash is unchanged.
- Core items that were public only for this command are no longer public.
- Comments and documentation do not refer to the removed command.

## Out of scope

- Replacing the command in the app. Images left by an article file deleted outside
  Xaga stay on disk.
- Removing other CLI commands.

## References

- [CLI entry point](https://github.com/reedable/xaga/blob/main/crates/xaga-cli/src/main.rs)
- [Image storage](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/images.rs)
- [Layer ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md)
