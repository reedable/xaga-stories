# Close the display holes for Feed data

## Summary

Make titles, dates, summaries, descriptions, and author names from a Feed safe
wherever Xaga displays them. The display must be safe on its own, whatever was saved.

### Evidence and examples

- Titles, descriptions, and author names are escaped, so markup does not run. Nothing
  removes control characters or characters that hide text or change its direction.
- `markdownToHtml` sanitizes summaries with DOMPurify's default settings, which keep
  inline styles, style sheets, and form controls. The app's policy allows inline styles,
  and nothing confines a summary's styling to its own area of the reading pane.
- The Feed description in Edit Feed has no limit on how much it shows.
- Any past date is displayed as stated, however extreme.

## Requirements

- Titles, descriptions, and author names display without control characters or
  characters that hide text or override its direction. Right-to-left text, joined
  scripts, and emoji still display correctly.
- A long title, description, or author name cannot push other content out of view.
- A summary cannot carry its own styling, cover or imitate anything outside its area,
  or show a form control. Links, emphasis, lists, and images still display.
- A date that cannot be a real publication date is treated as not stated.
- This holds everywhere these values appear: the lists, sidebar, Favorites, search
  results, Related, menus, dialogs, tooltips, window titles, and the reading pane.
- The reading pane keeps its sandbox, its script policy, and the final DOMPurify pass.
- Displaying a value does not change the saved file.
- Tests give each display a hostile value directly and check the result. Tests also
  cover ordinary Feeds, including non-Latin titles.

## Out of scope

- Changes to what is saved, or to how saved files are read.

## References

- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`, `src/utils/formatDate.ts`
- `src/components/list/EntityListRow.tsx`, `src/components/dialogs/EditFeedDialog.tsx`
