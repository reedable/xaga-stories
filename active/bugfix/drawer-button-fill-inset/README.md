# Set the fills of the article drawer's buttons in from their edges

## Summary

When the article is a drawer, its actions are beside the window buttons, outside any
toolbar capsule. The fills of those buttons still cover the whole button: the gray under
the pointer and the bookmark color. Set them in, as in a toolbar capsule.

### Evidence and examples

- Open an article in a narrow window, bookmark it, and put the pointer over **Article
  details**. Both fills are 2.25rem circles, and they touch. In a capsule the fill is
  1.75rem.
- `.Capsule [data-variant="plain"]` in `src/components/ToolbarControls.module.css` sets
  the inset, so it does not reach `.DrawerTitlebar` in `src/AppLayout.tsx`.
- Every `plain` icon button of size `large` is in a toolbar capsule or in the drawer's
  title bar. In a temporary copy, moving the inset to that size in
  `src/theme/appTheme.ts` made all the tests below pass.

## Development style

**Agentic.** The inset matches the one in toolbar capsules, and the tests measure the
painted result.

## Requirements

- In the drawer's title bar, the fill of Share, Article Comment and Bookmark, Article
  Details, and Close is set in 0.25rem from every edge of the button, under the pointer
  and with a bookmark color, in light and dark appearance.
- One rule sets the inset for these buttons and for those in toolbar capsules, whose
  fills do not change.
- The buttons keep their 2.25rem boxes.
- `docs/conventions/interface/ui_styling.md` describes where the inset applies.

## Tests

`tests/toolbar-fill-inset.spec.ts` replaces the file of the same name in `e2e/`. It adds
one test to the existing ones.

New behavior, which fails until the story is implemented:

- `fills in the drawer's title bar stay clear of the buttons' edges`, in light and dark:
  a red bookmark's fill, and the fill under the pointer of Share, Article Details, and
  Close, start 4px from each edge. The buttons are 36px square.

Protection, which passes today: the other tests in the file, and
`e2e/button-size.spec.ts`.

Not covered by the scripts: rendering in the app's WebKit view.

## Out of scope

- Icon buttons of other sizes, such as those inside fields and rows.
- The space between the buttons.

## References

- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- `src/theme/appTheme.ts`
- `src/components/ToolbarControls.module.css`
