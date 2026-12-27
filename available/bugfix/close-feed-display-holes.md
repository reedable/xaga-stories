# Close the display holes for Feed data

## Summary

Sanitize all data that comes from a Feed wherever Xaga displays it. The display must be
safe on its own, whatever was saved.

### Evidence and examples

- Titles, descriptions, and author names are escaped, so markup does not run. Nothing
  removes control characters or characters that hide text or change its direction.
- `markdownToHtml` sanitizes summaries with DOMPurify's default settings, which keep
  inline styles, style sheets, and form controls. The app's policy allows inline styles,
  and nothing confines a summary's styling to its own area of the reading pane.
- The Feed description in Edit Feed has no limit on how much it shows.

## Requirements

- Every value that comes from a Feed is sanitized before it is displayed, with no
  exceptions: titles, descriptions, summaries, author names, dates, links and
  addresses, image text, and any value added later.
- Text values display without control characters or characters that hide text or
  override its direction. Right-to-left text, joined scripts, and emoji still display
  correctly.
- A long value cannot push other content out of view.
- A summary cannot carry its own styling, cover or imitate anything outside its area,
  or show a form control. Links, emphasis, lists, and images still display.
- A link or address cannot run code. Articles that earlier versions saved with a scheme
  other than HTTP or HTTPS can still be opened.
- A value that is not a valid date is not displayed. The
  [Entry timestamp rule](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
  still decides which date an article shows.
- This holds everywhere Feed data appears: the lists, sidebar, Favorites, search
  results, Related, menus, dialogs, tooltips, window titles, and the reading pane.
- The reading pane keeps its sandbox, its script policy, and the final DOMPurify pass.
- Displaying a value does not change the saved file.
- Tests give each display a hostile value of every kind directly and check the result.
  Tests also cover ordinary Feeds, including non-Latin titles.

## Out of scope

- Changes to what is saved, or to how saved files are read.

## References

- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`, `src/utils/formatDate.ts`
- `src/components/list/EntityListRow.tsx`, `src/components/dialogs/EditFeedDialog.tsx`
