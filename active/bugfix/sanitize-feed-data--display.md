# Close the display holes for Feed data

## Summary

Sanitize all data that comes from a Feed wherever Xaga displays it. The display must be
safe on its own, whatever was saved.

### Evidence and examples

These are the holes:

- Titles, descriptions, author names, and addresses are escaped, so markup does not run.
  Nothing removes control characters or characters that hide text or change its direction.
  Some of those characters also belong to ordinary right-to-left text, joined scripts, and
  emoji, where removing them would corrupt the text.
- `markdownToHtml` sanitizes summaries with DOMPurify's default settings, which keep
  inline styles and form controls, and most style sheets. The app's policy allows inline
  styles, and nothing confines a summary's styling to its own area of the reading pane.

Feed data reaches the screen here, at `ec7528a7`:

| Data                   | Displayed by                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Article title          | `EntityListRow.tsx:53`, `RelatedEntityList.tsx:194`, `SearchResultList.tsx:249`                                             |
| Article title, menu    | `ArticleContextMenu.tsx:37` and `:87`                                                                                       |
| Article title, startup | `SavedStartupList.tsx:113`                                                                                                  |
| Article title, reader  | `buildEntryHtml.ts:286`                                                                                                     |
| Feed title             | `HighlightedName.tsx`, `EntityListHeader.tsx`, `FavoritesMenu.tsx`, `EditFeedDialog.tsx`, `FavoriteTree.tsx:342` and `:553` |
| Feed title, failures   | `FeedRefreshFailuresDialog.tsx:39`, `ErrorConsole.tsx:93`                                                                   |
| Feed description       | `EditFeedDialog.tsx:294`                                                                                                    |
| Author names           | `bylineHtml` in `buildEntryHtml.ts`, and `SET_AUTHORS` for names that arrive later                                          |
| Article address        | `AddressBar.tsx`                                                                                                            |
| Article website        | `formatByline.ts`, `SavedStartupList.tsx`                                                                                   |
| Summary                | `markdownToHtml`, called by `ArticleReader.tsx:258` and `:371`, and `articleScopeEntities.ts:14`                            |

Dates are parsed and displayed in Xaga's own format, never as the Feed's text.

`markdownToHtml` also renders article bodies, which come from the website, not the Feed.
Annotations are found by their exact text and occurrence number, in the reader and in
`articleScopeEntities.ts`, so both must render the same text. A highlight on summary text
that contains a removed character would no longer be found. The saved annotation is not
changed.

`AddressBar.tsx` opens the displayed address on Enter, and `EditFeedDialog.tsx:88` puts the
Feed title in a field that is saved when it differs from the saved title.

## Sequencing

This story lands first. [Capture](../../available/bugfix/sanitize-feed-data--capture.md) follows it.

Capture will save titles and descriptions with the publisher's escaping intact, such as
`Drawing with &lt;canvas&gt;`. Files saved before it hold them as the server sent them, and
descriptions with that escaping decoded. Once this story lands, both kinds are safe to
display, and the first is shown as `Drawing with <canvas>`, not as `&lt;canvas&gt;`.

## Requirements

- All data that comes from a Feed must be sanitized when Xaga displays it. Every hole
  listed above is closed for every kind of data in the table, wherever that data is
  displayed. How each hole is closed is left to the implementation.

## Out of scope

- Changes to what is saved, or to how saved files are read.

## References

- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`, `src/utils/formatDate.ts`
- `src/components/list/EntityListRow.tsx`, `src/components/dialogs/EditFeedDialog.tsx`
