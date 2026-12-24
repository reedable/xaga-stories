# Align the remaining destructive actions with the convention

## Summary

Most actions that delete, remove, or move something follow Xaga's destructive
actions convention. Bring the remaining prompts and command names into line, and
decide what the convention says about clearing and replacing content.

### Evidence and examples

Read in the code at Xaga `6cc35d69` (2026-12-24). The native app was not run.

| Action                                     | Today                                                                                                                                       | Difference                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Update a saved article from its page       | “Update article?” says only that the page differs. **Update** is the primary button and saves over the stored article text.                 | The text does not say that the saved version is replaced or whether it can be recovered.     |
| **Clear Website Data…** in the History menu | The alert says what is cleared and what stays.                                                                                              | The text does not say that the action cannot be undone.                                      |
| **Clear History…** in Settings             | The alert says what is deleted and that it cannot be undone.                                                                                | The convention does not define **Clear**.                                                    |
| Merge Tags                                 | The alert explains the result and says it cannot be undone. **Merge** is the primary button.                                                | The convention does not define **Merge** or say whether its button may be the default.       |
| Delete Feed                                | The alert says the articles stay.                                                                                                           | It does not mention the feed's own list of items, which is deleted with its `.atom` file.    |
| Command names                              | `remove_feed`, `remove_annotation`, `remove_bookmark`, and `removeGroup` delete records.                                                    | The convention calls these Delete. `delete_topic` and `delete_tag` already match.            |

- A refresh adds new items to the feed's list and keeps the earlier ones, so adding a
  deleted feed again restores only what the publisher still offers. This follows
  from `merge_entries` and `remove_feed` in `crates/xaga-core/src`; it was not tried.
- Removing a website from the allowed list in Privacy settings acts immediately and
  is called Remove, as the convention asks.

## Requirements

- The convention covers **Clear**, **Merge**, and replacing a saved article, with the
  user's decisions.
- Each prompt in the table says what is lost, what stays, and whether it can be undone.
- Commands and actions that delete a record are named Delete, from the interface to
  `xaga-core`. Saved libraries and journals still open.
- The User Guide and `docs/architecture/security/fetching_remote_content.md` match the
  resulting prompts.

## Out of scope

- Undo for deleting a highlight or bookmark.

## Remaining work

Decisions for the user:

- Whether **Clear** means deleting everything in a set while the place itself stays.
- Whether **Update** and **Merge** may stay the default button, since both replace or
  destroy something that cannot be restored.
- Whether the Delete Feed alert should mention the feed's list of items.

## References

- [Destructive actions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md)
- [#249](https://github.com/reedable/xaga/pull/249)
