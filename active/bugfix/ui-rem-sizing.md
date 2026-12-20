# Size the interface in rem

## Summary

Parts of the interface are sized in px, so they would not scale with the root
font size when zoom is added. Size the interface in rem, including the spacing
that MUI supplies, without changing how it looks at the default 16px root size.

### Evidence and examples

Paths are in the `main` branch at `765fb68d`.

- `docs/architecture/interface/app_layout.md` and `src/layout.css` already keep
  window widths, bounds, and responsive thresholds in rem.
- px sizes for text, icons, controls, or spacing are in the CSS modules for:
  - the Sidebar: `CollectionCount`, `SidebarEntity`, `Sidebar`, `ShortcutTree`,
    `ShortcutList`
  - content: `AnnotationTooltip`, `Inspector`, `FindBar`, `EntityTags`
  - settings: `AppearanceSettings`, `PrivacySettings`
  - elsewhere: `EntityList`, `SearchResultList`, `SearchInput`, `EntityStatus`,
    `TitleBar`, and `src/index.css`
- px sizes set in code include `ShortcutTree.tsx` and `EntityListHeader.tsx`
  (`fontSize: 16`), `Toolbar.tsx` (16 by 16 icon), `TopicFormFields.tsx`
  (`width: 80`), and `EditSiteDialog.tsx` (`pt: "16px !important"`).
- `src/providers/AppearanceProvider.tsx` creates the MUI theme with only a
  palette, so MUI's spacing unit and many component paddings and sizes are px.
  MUI typography and icon sizes are already rem.

## Requirements

- Text, icon, control, and spacing sizes in the interface are in rem, in CSS
  modules, global styles, and styles set in code.
- MUI spacing, and the paddings and sizes of the MUI components the app uses,
  scale with the root font size.
- At the default 16px root size the interface looks as it does before the change.
- At a 24px root size, text, icons, controls, and their spacing grow together.
  Nothing is clipped or overlapping, and every control stays reachable in the
  Sidebar, ListView, reading pane controls, Inspector, dialogs, and settings,
  in a window large enough for that size. The highest supported magnification is
  a 320 by 256 window at a 16px root size.
- These stay in px: borders, focus outlines and their offsets, corner radii, and
  the title bar space reserved for the macOS window controls, which do not scale.
- Sizes measured or positioned in JavaScript remain correct at a 24px root size,
  including column resizing, sticky Shortcut folders, and tooltip placement.
- State the rule, with its px exceptions, in
  `docs/architecture/interface/app_layout.md` or a document it links.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
text stays legible and meaning is preserved when users change text size.

- Cover scaling with browser tests that set a 24px root font size and check the
  surfaces listed above.
- Compare the interface at 16px before and after.
- Check the title bar natively at 24px.

## Out of scope

- A zoom or interface text size control.
- Article content in the reading pane (`src/text/buildEntryHtml.ts`) and its
  appearance settings, which the user already controls in px.

## Remaining work

- Check the title bar natively at 24px.

## Out of scope

- A zoom or interface text size control.
- Article content in the reading pane (`src/text/buildEntryHtml.ts`) and its
  appearance settings, which the user already controls in px.

## Remaining work

- Narrowest window: at a 24px root size in a 320px window, the 15rem Sidebar is
  wider than the window, so Refresh and the add buttons are cut off and the
  other columns are off-screen. The columns have rem widths and do not collapse
  with window width. Needs a decision on the layout behavior.
- Check the title bar natively at 24px.

## References

- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [Layout sizes](../../../../xaga/main/src/layout.css)
- [MUI theme](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
