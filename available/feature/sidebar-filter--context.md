# Context filter in the Sidebar

## Summary

Let the user set a context, a tag or some words, in the Sidebar filter panel.
The Sidebar then shows the Collections that hold matching items, and the list
the user opens shows only those items. The context works as the Unread choice
does: the user sets it first and then chooses what to browse.

This story also corrects the name of the summary, which code and some technical
documents call `description`.

### Evidence and examples

As the library grows, clicking through Collections to find an article is no
longer viable. Each wrong guess means working out again which Collection could
hold it, while remembering what has already been checked.

- **Known tag, unknown Collection.** The user wants to read something `#funny`
  that they saved earlier, but not every `#funny` article. They set `#funny`,
  recognize a Collection such as the Film and Entertainment Topic, and read the
  `#funny` articles there. The Tags list mixes all subjects together, and
  choosing a Topic before filtering its list is the wrong way round.
- **Known article, unknown Collection.** The user wants the Citicorp Center
  article. They type `Citicorp` and see which Collections hold a match.

Today **Filter collections** matches Collection names only
(`src/components/sidebar/Sidebar.tsx`). The ListView's text filter matches an
article's title, URL, and summary, not its body
(`src/utils/mergeAllEntitiesAnnotationChange.ts`). The summary is `description`
in code and `summary` in saved files. Paths are in Xaga `main` at `765fb68d`.

Layout, with `#funny` set. Names and counts are made up:

```text
[   All    |   Saved   |   Unread   ]
Filter library: (#funny x)
(search) Filter collections
-------------------------------------
All items
Trash
> SHORTCUTS (2 of 81)
v TOPICS (3 of 40)
    Film and Entertainment       12
    Engineering                   5
    Travel                        2
```

## Sequencing

This story builds on the inline Sidebar filter panel, which is on Xaga `main`.
Its story is
[sidebar-filter--inline-panel](../../active/feature/sidebar-filter--inline-panel.md).

## Requirements

- The filter panel has a separate context input between the All, Saved, and
  Unread control and **Filter collections**. Its placeholder and accessible
  name are **Filter library**.
- The input takes a tag or words. A chosen tag is shown in it and can be
  removed. Words match what the ListView's text filter matches.
- The context combines with All, Saved, or Unread, and with several tags and
  words together. An item must match all of them.
- Each Collection's number equals the number of items its list shows, including
  annotations where the list shows them.
- The context covers Smart Folders and shortcuts, as Unread does.
- The context is restored with the last view, as the Unread choice is, and the
  filter button's dot and accessible name indicate that it is set.
- The ListView's own filter does not show the context. It narrows the list
  further.
- While **Index documents** is off or the index is initializing, the Sidebar
  shows no numbers and hides no Collection. Words still filter the list, and tags
  are unavailable.
- With a context set, Shortcuts, Topics, Feeds, Sites, Tags, and History show
  the Collections that hold matching items, as they do under Unread: each with
  its number of matches, most first, then by name.
- The list opened from a Collection shows only matching items. All items shows
  every match.
- The context stays set while the user moves between Collections and items.
- As under Unread, section headers read `matched of total`, All items, Trash,
  and article shortcuts stay available, and an open list stays open if its
  Collection stops matching.
- **Filter collections** continues to match Collection names only.
- Update `docs/user_guide.md`, `docs/architecture/library/pins.md`,
  `docs/architecture/interface/list_view.md`, and affected training lessons.

### Summary naming

- Code names a field for what it is. UI copy uses the word that matches the
  user's mental model. The two can differ.
- The field is `summary` in code identifiers, data passed between components,
  and comments, and "summary" in technical documents, for articles, Topics, and
  Feeds. Record any specific reason to use another name where it is used.
  Names defined by outside formats, such as the RSS `description` element and
  imported bookmark descriptions, are such a reason.
- UI copy for a Topic's or Feed's summary is "Description". The existing
  **Description** label stays.
- Record the term, and this difference from UI copy, in the terminology table in
  `docs/conventions/writing/writing_style.md`.
- Saved summaries are still read correctly after the rename, including from
  cached views.

### Performance check

- Toward the end of implementation, measure the per-Collection numbers for a tag
  and for words at 20k, 40k, 80k, and 160k items, and extrapolate to the design
  target. Do not run the full two million.
- If there is more than one implementation strategy, compare them with the same
  sizes.
- If a result is alarming, create a dedicated spike.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

- The context input and the control that removes a tag are operable by keyboard
  and have accessible names.
- Cover both examples with component or end-to-end tests.

## Out of scope

- Changing what **Filter collections**, Unread, or Saved match.

## References

- [Collection filter](../../../../xaga/main/docs/architecture/library/pins.md#collection-filter)
- [Filtering within a collection](../../../../xaga/main/docs/architecture/interface/list_view.md#filtering-within-a-collection)
- [Sidebar filter counts](../../../../xaga/main/docs/architecture/runtime/design_scale.md#sidebar-filter-counts)
- [Filter panel](../../../../xaga/main/src/components/sidebar/SidebarFilterPanel.tsx)
