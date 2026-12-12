# Make the Sidebar tag list behave like the other collection lists

## Summary

The Sidebar's Tags list differs from the other expandable lists. Its items are
checkboxes that allow several selections, and a tag cannot be pinned to
Shortcuts. Make tag list items behave like the items of the other collection
lists in two ways: single selection and pinning.

### Evidence and examples

- Each tag row is a `ListItemButton` with `role="checkbox"` and a `Checkbox`
  that adds or removes the tag from the route's selected tag IDs
  (`src/components/sidebar/TagList.tsx:63–74`). Several tags can be selected,
  and multiple selections intersect (`docs/architecture/interface/list_view.md`,
  Tag browsing). The route's selected tag IDs are shared with the Tags options
  in the list pane's selectable header, which the app shows when the Sidebar is
  hidden (same section; a multi-select `Select` at
  `src/components/list/EntityListHeader.tsx:226`). The ListView filter also takes
  several removable tag pills that intersect (`list_view.md`, Filtering within a
  collection).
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
- `Collection` is defined as Feed, Topic, and Site; Tag is not a `Collection`
  (`docs/architecture/library/organization_model.md`, Collections and identity).

## Requirements

- Only one item in the Sidebar tag list can be selected at a time. Selecting a
  tag row replaces the route's selected tags with that tag.
- A tag can be pinned to Shortcuts, as the other collections can. The Shortcut
  destination control (`ShortcutDestination.tsx`) is offered from the tag's
  actions menu (`src/components/TagActions.tsx`), the tag's edit surface.
- A tag pin is stored by type and stable tag ID, like Feed and Topic pins, and
  follows the existing pin-store rules. A tag that no longer resolves, because it
  was deleted or was the losing tag of a merge, stays as a "Shortcut unavailable"
  row with Retry and Remove shortcut. In a read-only library the pin can be
  navigated and not edited (`docs/architecture/library/pins.md`).
- Pinning a tag adds a target type to `pins.yaml`, which changes the library
  storage model. The story requires a minor-version increment while the app
  remains at major version 0. As with Site pins, existing libraries then need
  the explicit CLI upgrade, and older applications open them read-only.

## Out of scope

- The Inspector panel and the EntityList (the list pane), including the Tags
  options in its selectable header, shown when the Sidebar is hidden, and the
  ListView filter's tag pills.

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
