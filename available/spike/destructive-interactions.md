# Define interaction patterns for destructive actions

## Summary

Decide when Xaga should ask for confirmation before a destructive action
and when it should act immediately and offer recovery afterward. Use a
consistent model that follows macOS conventions and fits the consequences
of each action in Xaga.

### Evidence and examples

Move to Trash is an example of acting first and offering recovery afterward.
Empty Trash permanently removes data. Repeated confirmations can become
habitual, so assess whether a prompt helps the user make a meaningful choice
in each case. Existing deletion flows were designed case by case without a
shared convention, so some may need to change after the decision.

The `empty_trash` command is at `src-tauri/src/commands/articles.rs:722`. Not yet
checked: the Article Trash pull request linked in References.

Deletions of library organization, read in the code at Xaga `6c9211b3`
(2026-12-22), are inconsistent:

| Action                                                                    | Asks first                              | What is deleted                                    |
| ------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------- |
| Delete in Edit Topic                                                      | Only when a Smart Folder uses the Topic | The Topic's file; its articles remain              |
| Delete in Edit Feed                                                       | Never                                   | The feed's `.atom` file                            |
| Delete in Edit tag                                                        | Always                                  | The Tag and its article and annotation assignments |
| Delete in the Smart Folder dialog, or **Remove Smart Folder** in its menu | Never                                   | The Smart Folder's definition and its shortcut     |

- The Topic and feed files are removed from disk and do not go to Trash
  (`delete_topic` in `crates/xaga-core/src/persistence/topics.rs`, `remove_feed`
  in `crates/xaga-core/src/persistence/feeds.rs`). No Undo was found for any of
  the four in the dialogs and commands read.
- In the edit dialogs, Delete is one click from Save and Cancel, so a slip in
  Edit Topic or Edit Feed can lose the item.
- The menu calls it **Remove Smart Folder**, the same verb as **Remove
  favorite**, which removes only a reference. Removing a Smart Folder also
  deletes its definition.
- Not yet checked: what a deleted feed's `.atom` file holds that adding the feed
  again would not bring back, and what **Remove folder** does with the folder's
  contents.

The macOS styling work on `feature/content-dark-mode` changes how these dialogs
look and leaves this behavior for this spike.

## Requirements

- Compare confirmation before acting, immediate action with Undo, and
  immediate action with Restore from Trash. Explain what each pattern
  protects, how the user recovers, and where it adds friction.
- Use concrete Xaga examples, including Move to Trash, Empty Trash,
  annotation removal, and deleting a Topic, feed, Tag, or Smart Folder. Distinguish permanent deletion from removing a
  reference or membership.
- Check applicable macOS conventions and identify where Xaga’s context
  warrants a different pattern.
- Bring the options and trade-offs to the user for decision. After the
  decision, document the pattern, its rationale, and examples in
  `xaga/docs/conventions`.

## Remaining work

- Complete the inventory of relevant actions and their current recovery behavior.
  The table above covers Topics, feeds, Tags, and Smart Folders.
- Present the comparison and record the user’s decision in the conventions.
- Compare existing Xaga actions with the chosen pattern. Report which flows
  differ, what users experience today, and what should change. Track the
  resulting UI changes in separate stories.

## References

- [Article Trash implementation](https://github.com/reedable/xaga/pull/143)
- [Decision Ownership](https://github.com/reedable/reedable/blob/main/docs/principles/decision_ownership.md)
