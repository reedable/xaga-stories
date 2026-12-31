# Keep the system's Back and Reload menu out of the Inspector

## Summary

Right-clicking blank space in the Inspector shows a system menu with **Back** and **Reload**. These
act on the web view that holds the app, not on the article. Show no menu there instead. The tag
field, selected text, and tags keep the menus they have.

### Evidence and examples

The user saw the menu in the Tags view of **Article details**, in the blank space to the right of the
tags.

Nothing in the Inspector handles `contextmenu` except a tag that can be edited
(`tagMenu.bind` in `EntityTags.tsx`), so the web view shows its own menu everywhere else. The Sidebar's
section headers and the ListView's rows already prevent this where Xaga offers no menu
(`ExpandableList.tsx`, and `noContextMenu` in `EntityList.tsx`).

## Development style

**Agentic** is recommended. The outcome is that a menu does not open, which the scripts check.

## Requirements

- A secondary click or Control-click in the Inspector opens no menu wherever the system would offer
  **Back** and **Reload**. This covers blank space, and also controls without a menu of their own,
  such as the tabs and the rows of Related and Topics.
- This applies to the Related, Topics, and Tags views and to the heading above them, in the panel
  beside the article and in the drawer for an article or an annotation. In the drawer it includes the
  row with the heading and the Close button.
- The tag field keeps the system menu, which offers Paste. Selected text keeps it too, including a
  word that WebKit selects because of the click.
- A tab's label cannot be selected, so a right-click on it does not open the system's text menu.
- A tag keeps Xaga's menu, and the text fields of the dialogs that this menu opens keep the system
  menu. React passes events from those dialogs to the Inspector, although they are elsewhere in the
  page.
- `docs/architecture/interface/article_inspector.md` states where the Inspector shows no menu and
  where the system menu remains. `docs/development/browser_tests.md` describes the new spec.

## Tests

`inspector-system-menu.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- Blank space in the panel opens no menu, in the heading and in each view.
- It opens none while text elsewhere is selected.
- Blank space in the annotation drawer opens no menu, including beside its heading.
- A tab and a row of Topics open no menu.

These pass today and must keep passing:

- The tag field and selected text keep the system menu.
- A tag opens Xaga's menu, and the text field of its dialog keeps the system menu.

All six passed in a trial with a rough handler on the panel and the drawer, which does not choose the
implementation.

The scripts run in Chromium, and check whether the app prevents the system menu. They do not cover the
following. Check them in the running app:

- Blank space, a tab, and a row of Related no longer show **Back** and **Reload**.
- A right-click on a word in the heading or the help text below the tags selects the word and shows
  the system's text menu.
- A right-click in the tag field offers Paste.

## Out of scope

- A Xaga menu for the Inspector.
- **Back** and **Reload** in other parts of the window.
- The reader's own menu, which the reader context menu story covers.

## References

- `src/components/content/EntityView.tsx` (the panel and the drawer), `Inspector.tsx`, and
  `EntityTags.tsx`
- `src/components/sidebar/useRowContextMenu.ts`
- [Inspector](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/article_inspector.md)
- [Reader context menu story](../../../active/feature/reader-context-menu/README.md)
