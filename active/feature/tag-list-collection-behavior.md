# Make the Sidebar tag list behave like the other collection lists

## Summary

The Sidebar's Tags list differs from the other expandable lists. Its items are
checkboxes that allow several selections, and a tag cannot be pinned to
Shortcuts. Make tag list items behave like the items of the other collection
lists in two ways: single selection and pinning. Both changes are delivered
together in this one story.

### Evidence and examples

- Each tag row is a `ListItemButton` with `role="checkbox"` and a `Checkbox`
  that adds or removes the tag from the route's selected tag IDs
  (`src/components/sidebar/TagList.tsx:63–74`). Several tags can be selected,
  and multiple selections intersect (`docs/architecture/interface/list_view.md`,
  Tag browsing).
- `PinTarget` has the target types Entry, Feed, Topic, Site, SmartFolder, and
  History, and no Tag (`crates/xaga-core/src/pins.rs:11–30`). `pins.yaml` stores
  each pin by target type (`docs/architecture/library/pins.md`). Adding Site
  targets raised the library format to 0.12. Existing libraries required the
  explicit CLI upgrade, and older applications selected read-only mode (same
  document).
- A pin that no longer resolves shows a "Shortcut unavailable" row with Retry and
  Remove shortcut actions. Removal is disabled in a read-only library
  (`pins.md`). A Smart Folder whose Tag is unavailable shows an Error state
  (`list_view.md`, Filtering within a collection).
- Feeds, Topics, and Sites choose their Shortcut destination in their add or edit
  forms (`docs/user_guide.md`, Keep a shortcut;
  `src/components/dialogs/ShortcutDestination.tsx`).
- Other collection rows render a `ListItemButton` with `selected` and
  `aria-current`, an icon and no checkbox, and every click calls
  `onSelectCollection`, so clicking the selected row keeps it selected
  (`src/components/sidebar/SidebarEntity.tsx:67–69`). An empty tag selection
  lists the same items as All items under the current filters
  (`docs/architecture/interface/list_view.md`, Tag browsing).
- Every surface that shows shortcuts projects the same targets
  (`docs/architecture/interface/list_view.md`, Nested Shortcuts navigation;
  `src/components/ShortcutsMenu.tsx`). Selecting a shortcut uses its typed
  target identity and existing navigation behavior. The unavailable-shortcut
  dialog builds its text from the target type
  (`src/components/sidebar/MissingShortcutDialog.tsx:37–43`).
- The delete commands for Topics and Feeds do not touch their pins
  (`src-tauri/src/commands/topics.rs`, `feeds.rs`). `organization_model.md`
  (Pins and Shortcuts) says unresolved references are retained with a manual
  removal action and become usable again when the target is restored. A Smart
  Folder whose Tag was retired shows an Error state until its criteria are edited
  (`docs/user_guide.md`, Smart Folders).
- The delete confirmation lists the Smart Folders that reference the tag
  (impact lookup at `src/components/TagActions.tsx:62–68`; confirmation dialog
  at `:249`). A merge picks its surviving tag ID
  from the larger assignment population, with ties keeping the destination ID,
  and the survivor takes the destination's name
  (`docs/architecture/library/tags.md`, Merge and deletion records).
- `Collection` is defined as Feed, Topic, and Site; Tag is not a `Collection`
  (`docs/architecture/library/organization_model.md`, Collections and identity).

## Requirements

- Only one item in the Sidebar tag list can be selected at a time. Selecting a
  tag row replaces the route's selected tags with that tag.
- Tag rows use the presentation and click behavior of the other collection rows
  (`SidebarEntity.tsx`): no checkbox, a selected state with `aria-current`, and
  clicking the selected row keeps it selected.
- A tag can be pinned to Shortcuts, as the other collections can. The Shortcut
  destination dropdown (`ShortcutDestination.tsx`) is offered from the tag's
  actions menu (`src/components/TagActions.tsx`, the single component behind
  every tag actions menu), the tag's edit surface, as it is for the other
  targets (`docs/user_guide.md`, Keep a shortcut). Choosing
  **No shortcut** removes the pin.
- A tag pin is stored by type and stable tag ID, like Feed and Topic pins.
  Clicking a tag shortcut opens Tags browsing with that tag selected. Tag
  shortcuts appear wherever the other shortcuts do. A tag shortcut shows no
  unread count. Tag shortcuts take part in sorting, filtering, and folder totals
  the same way as every other shortcut, with no special treatment.
- Deleting a tag that is pinned warns the user, in the delete confirmation, that
  the tag is pinned to Shortcuts. The shortcut then stays as a "Shortcut
  unavailable" row with Retry and Remove shortcut until the user removes it, and
  the dialog names the target "tag".
- Merging tag A into a target tag B (`destinationId`) replaces a pin on either
  tag with a pin on the tag that survives, which carries B's name
  (`survivor_id`, `docs/architecture/library/tags.md`, Merge and deletion
  records). If both tags were pinned, the target tag's pin is kept in its place
  and the other pin is deleted.
- The pin update is the final step of every tag delete or merge, including one
  that recovery resumes and completes. At that step the pin is checked and
  updated if an update is needed.
- In a read-only library a tag pin can be navigated and not edited
  (`docs/architecture/library/pins.md`).
- Pinning a tag adds a target type to `pins.yaml`, which changes the library
  storage model, so the minor version increases. As with Site pins, existing
  libraries then need the explicit CLI upgrade, and older applications open them
  read-only.
- Update the documents that describe the changed behavior:
  `docs/architecture/interface/list_view.md` (Tag browsing),
  `docs/user_guide.md` (Tags), `docs/architecture/library/pins.md`,
  `docs/architecture/library/organization_model.md` (Pins and Shortcuts),
  `docs/architecture/library/library_version.md`, and `docs/library_upgrade.md`.
  Review the training in `docs/training/lessons.js` for shortcut lessons that
  list the target types.
- Extend the capture platform (`src/platform/capture/MockPlatform.ts`) so browser
  tests can pin tags.
- Verify the story as the
  [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  requires, using the `verify-implementation` skill.
- Update the browser tests for the affected workflows, and run them, as
  `docs/conventions/testing/ui_testing.md` and the shared
  [automated testing](https://github.com/reedable/reedable/blob/main/docs/development/automated-testing.md)
  guidance require.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
this story follows the principle. Verify the affected behavior as it and the
project's UI testing convention require.

## Out of scope

- The Inspector panel and the EntityList (the list pane).
- A route that already holds several selected tags.

## References

- `src/components/sidebar/TagList.tsx`
- `src/components/sidebar/FeedList.tsx`
- `src/components/sidebar/TopicList.tsx`
- `src/components/sidebar/SiteList.tsx`
- `src/components/dialogs/ShortcutDestination.tsx`
- `crates/xaga-core/src/pins.rs`
- `docs/architecture/interface/list_view.md`
- `docs/architecture/library/pins.md`
- `docs/architecture/library/organization_model.md`
