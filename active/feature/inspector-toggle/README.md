# Show and hide the Inspector from the toolbar at any window size

## Summary

Keep the article details button (ⓘ) in the article toolbar at every window size, and let it show and
hide the Inspector. Where there is room, the Inspector stays beside the article. In a narrower reading
pane, it stays a drawer. Showing or hiding it beside the article must not lay out the article again on
every frame of the animation.

### Evidence and examples

Today the toolbar has the button only when the reading pane is narrower than `--inspector-inline-min`,
and never for an article in Trash. In a wider pane, the Inspector cannot be hidden.

These were measured in the browser capture at 1440 × 900 with a rough version of this story:

- With the width of the article's space animated over 300 ms, hiding the Inspector laid out the
  article at 15 widths between the first and the last. With the space changed at once and only the
  panel animated, there were none.
- With the Inspector hidden, inline Search covers the article. The text spans 660–1340 px, and Search
  starts at 1120 px.

For an article in Trash, the drawer shows only “Restore this article to edit its tags.” under Tags, and
nothing under Related and Topics (`Inspector.tsx`). The panel shows all three.

## Development style

**Rapid iteration** is the chosen style. The scripts show that the article is laid out once, but only a
person can judge how that change looks beside the moving panel.

Points to judge:

- **Does the article's change of width look right with the panel's motion?** Its text moves sideways and
  wraps again in one step.
  - Build first: in both directions, the article takes its final width when the motion starts, and the
    panel slides over the space with the timing of `useLayoutMotion`.
  - To see it: run `npm run dev` with Reduce Motion off, open a long article in a window at least
    1440 px wide, and press the button several times. Do the same with Search while the Inspector is
    hidden.

## Sequencing

Claim this story after the [reader context menu story](../../../active/feature/reader-context-menu/README.md)
lands. Its menu takes the state and action of this button from the same code.

## Requirements

### The button

- The toolbar has the button whenever the open article has an Inspector, at every window size and in
  Trash. It stays absent when there is no article, when indexing is off, and when the download can't be
  displayed.
- Its tooltip and accessible name are **Article details** in every state.
- Where the Inspector fits beside the article, the button shows and hides it, and is pressed while it is
  shown, like the **Sidebar** button. Focus stays on the button.
- In a narrower pane, the button opens the drawer as it does today.

### The choice

- Xaga remembers the choice across articles, window sizes, and restarts. It is an app setting in
  `settings.json`, saved as Show Sidebar is, and the Inspector is shown by default.
- An article that opens after a launch with the Inspector hidden does not show it first.
- Only the button beside the article changes the choice. Opening or closing a drawer does not.
- Widening the window with the article's drawer open closes the drawer. Focus moves to the selected tab
  of the panel, as today, or to the button when the Inspector is hidden.
- Annotation details keep opening in the drawer, whether the Inspector is shown or hidden.

### Layout and motion

- Showing or hiding the Inspector lays out the article once, and the Inspector's content keeps its full
  width while the panel moves.
- The panel uses the timing of `useLayoutMotion`. With reduced motion, the change is immediate.
- The article is not reloaded.
- A hidden Inspector takes no focus and is hidden from screen readers.
- When Search opens inline while the Inspector is hidden, the article gives it the same space, laid out
  once, and takes the space back when Search closes. While the Inspector is shown, Search slides over it
  and the article does not move, as today.

### Trash

- For an article in Trash, the drawer shows what the panel shows: Related, Topics, and the assigned tags
  with editing disabled.
- An open drawer still closes when its article moves to Trash.

### The reader's context menu

- The menu's item becomes **Article Details** and does what the button does. It is offered wherever the
  button is, including in Trash, and is checked while the Inspector is beside the article.

### Documentation

- `docs/architecture/interface/article_inspector.md` describes the button, the setting, the motion, and
  Trash. It now says that the button is absent in wide panes and in Trash, and that opening or closing
  the Inspector is not saved.
- `docs/architecture/interface/app_layout.md` describes the space that the article gives Search, and the
  context menu's item.
- `docs/conventions/interface/motion.md` describes the panel's motion and why the article's width is not
  animated.
- `docs/user_guide.md` describes the button. It now says that Trash hides it.
- The Inspector lesson in `docs/training/lessons.js` describes hiding the panel, and
  `docs/development/browser_tests.md` the new spec.

## Tests

`inspector-toggle.spec.ts` goes to `e2e/`. The relaunch test loads the page again, so the capture platform
must keep the setting in `localStorage`, as it does for reading history.

These fail until the story is implemented:

- The button hides and shows the Inspector beside the article and keeps focus.
- The Inspector stays hidden for other articles and window sizes.
- The next launch keeps the choice.
- Annotation details open in the drawer while the Inspector is hidden.
- In a narrow pane, the button opens the drawer without changing the choice.
- The button works for an article in Trash, in a wide pane, a narrow one, and the smallest window.
- The article is laid out once for each change, with and without reduced motion.
- The article makes room once for Search while the Inspector is hidden.

This passes today and must keep passing:

- There is no button without an article.

All ten passed in a trial with a rough version, which does not choose the implementation. The layout test
failed, as it should, when the trial animated the article's width.

These existing tests state the old behavior and must change:

- `e2e/trash.spec.ts`: both tests that expect no button in Trash. The first looks only in the group that
  holds Back, so it passes either way.
- `src/components/content/Toolbar.test.tsx`: the test of the toolbar for an article in Trash.
- `e2e/reader-context-menu.spec.ts`: the check that the menu has no item for the Inspector.

The scripts do not cover the following:

- Saving and loading the setting in Rust. Add a unit test beside the one for `show_sidebar` in
  `src-tauri/src/settings.rs`.
- The context menu's item. Add its checks to `e2e/reader-context-menu.spec.ts`.
- In the running app: a restart with the Inspector hidden, and the motion with a long article in WebKit.

## Out of scope

- A View menu item or keyboard shortcut for the Inspector.
- The Sidebar's motion, which changes the article's width on every frame.
- The width of the Inspector, and the widths at which it and Search become drawers.
- Annotation details for an article in Trash.

## References

- `src/components/content/EntityView.tsx`, `EntityView.module.css`, `Inspector.tsx`, and `Toolbar.tsx`
- `src/AppLayout.tsx` (inline Search)
- `src/components/sidebar/SidebarToggle.tsx` and `src/providers/AppearanceProvider.tsx` (Show Sidebar)
- [Inspector](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/article_inspector.md)
- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Motion](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
