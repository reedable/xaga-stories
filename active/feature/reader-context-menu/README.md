# Offer the Toolbar's actions when right-clicking an article

## Summary

Right-clicking blank space in an open article shows a system menu whose only item is **Open Frame in
New Window**. Show a Xaga menu there instead, with the actions that the article toolbar offers.
Selected text, links, images, and other media keep their system menus.

### Evidence and examples

The reader's iframe does not handle `contextmenu`, so WebKit shows its own menu. Measured on macOS
27.2 in a `WKWebView` with a sandboxed Blob iframe like the reader's:

| Right-click on                                          | System menu today                                            | Selection when `contextmenu` fires |
| ------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------- |
| Blank space                                             | Open Frame in New Window                                     | Empty                              |
| The space beside a short line (the target is its block) | Open Frame in New Window                                     | Empty                              |
| Blank space, with text selected elsewhere               | Open Frame in New Window                                     | Empty: WebKit clears it            |
| A word                                                  | Look Up, Translate, Search, Copy, Share, and others          | The word: WebKit selects it        |
| A link                                                  | Open Link, Download Linked File, Copy Link, Share, others    | The link's text                    |
| An image                                                | Open Image in New Window, Download Image, Copy Image, others | Empty                              |

So the event's target alone does not show whether the click was on text.

## Development style

**Agentic** is recommended. The menu's contents and order are set below, and the scripts check its
behavior.

## Requirements

### Where the menu opens

- A secondary click or Control-click in the reader, in Summary or Reader view, opens the Xaga menu
  at the pointer wherever the system would offer **Open Frame in New Window**. That item no longer
  appears in the reader.
- A click on selected text, a link, an image, video, or audio keeps the system menu. This includes a
  word that WebKit selects because of the click.
- Escape or a click outside closes the menu and returns focus to the reader.

### What the menu offers

The items, in this order, with a divider between groups:

1. **Back**, **Forward**, **Reload This Page** (**Stop Loading This Page** during a load)
2. **Show Original Site**, then **Summary** and **Reader** as a choice with the current view checked
3. **Open in Default Browser**, **Show QR Code**
4. **Add to Favorites** or **Remove from Favorites**, **Mark as Read** or **Mark as Unread**,
   **Article Comment and Bookmark…**, **Show Article Details**
5. **Move to Trash**, or **Restore** for an article in Trash
6. **Search Library…**

- Each item has the same effect as its Toolbar control, including the dialog or popover it opens.
- An item is absent when the Toolbar does not offer its control, and disabled when that control is
  disabled. This covers Trash, a read-only library, indexing off, an Inspector already beside the
  article, and Search already open.
- The menu and the Toolbar take their state and actions from the same code. An item that repeats an
  item of the Share menu also takes its label. An item for an icon button uses the words of its
  tooltip, in the capitalization and with the ellipsis that Xaga's writing style sets for menu items.

### Documentation

- `docs/architecture/interface/app_layout.md` describes the menu and where the system menu remains.
- `docs/user_guide.md` describes the menu, and `docs/development/browser_tests.md` the new spec.

## Tests

`reader-context-menu.spec.ts` goes to `e2e/`. It finds each item by the `data-testid` of its Toolbar
control, and the two views by `article-view-summary` and `article-view-reader`.

These fail until the story is implemented:

- Blank space opens the menu at the pointer with the Toolbar's actions, without the system menu.
  Escape returns focus to the reader.
- It opens while text elsewhere is selected.
- Back, the view choice, the read status, and the bookmark popover work from the menu.
- An article in Trash offers **Restore** in place of its other actions, and restores.
- A read-only library disables the items that write.

This passes today and must keep passing:

- Selected text, a link, and an image keep the system menu.

All six passed in a trial with a rough menu, which does not choose the implementation.

The scripts run in Chromium with the capture platform. They do not cover the following. Check them in
the running app:

- Each row of the table above, and that **Open Frame in New Window** is gone.
- **Reload This Page**, **Stop Loading This Page**, **Show Original Site**, **Open in Default
  Browser**, **Show QR Code**, both Favorites items, and **Search Library…** from the menu.
- **Show Article Details** in a narrow window, and the menu while the article is in a drawer.

## Compliance

The reader stays a sandboxed, opaque-origin iframe. The parent accepts the new message only from its
own iframe, and the message carries only the pointer's position. Regenerate the reader script's CSP
hash and verify it with `node scripts/csp-hash.mjs --check`.

## Out of scope

- The PDF viewer, which has its own system menu.
- Adding Toolbar actions to the system menus of text, links, and images.
- Editing the address from the menu.
- The context menu of an article in the ListView.

## References

- `src/text/buildEntryHtml.ts` (the reader's script)
- `src/components/content/HtmlReader.tsx`, `Toolbar.tsx`, and `EntityView.tsx`
- `src/components/sidebar/useRowContextMenu.ts` (the menu behavior of the app's rows)
- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md#rendering-markdown--reading-pane)
