# Edit article comments and colors from the bookmark pop-up

## Summary

Expand the article toolbar’s bookmark pop-up to include the whole-article
comment above the existing color controls, using the passage annotation
pop-up as the layout reference. Remove the Color and Comment tabs from the
Inspector.

### Evidence and examples

In Reader, opening the highlight on “April” in the DrawSolve article shows a
Comment field above a compact row with the remove action and six color
swatches. Opening the orange bookmark in the same article’s toolbar shows
the remove action and swatches without a comment field. Both screenshots
show the Inspector’s current Color and Comment tabs.

## Requirements

- Anchor the combined pop-up to the reading pane’s bookmark button. Show the
  saved whole-article comment above the shared color controls, with the saved
  color indicated. Make the comment available for an article without a
  bookmark. Apply the same workflow to a stored PDF with a resolved Entry.
- Save comment edits through the existing whole-article comment operation.
  Follow the existing editor’s commit and Escape behavior. Dismissing the
  pop-up or navigating during editing must keep a committed draft associated
  with the article where it was entered. Reopening shows the saved comment.
- Preserve bookmark creation, recoloring, removal, and save feedback. Comment
  edits preserve the existing bookmark state, and bookmark changes preserve
  the whole-article comment. On a failed write, report the error and keep the
  saved state accurate.
- Keep saved comments and colors readable in a read-only library with writes
  disabled. Support keyboard access to the pop-up, comment, and palette.
  Provide accessible names, visible focus, and a selected-color indication
  independent of hue. Return focus to the bookmark button when it is still
  available after dismissal.
- Remove Color and Comment tabs and their editor panels from the shared
  Inspector, including its inline and drawer presentations. Keep Related,
  Topics, and Tags available. Passage comment and color editing remain
  available from the passage annotation pop-up and apply to the passage.
- Update browser workflow coverage for comment persistence, bookmark changes,
  article and passage targeting, read-only access, keyboard dismissal, and the
  remaining Inspector views. Verify stored PDF behavior through the applicable
  native path. Update the Inspector architecture and affected user-facing
  documentation.

## References

- [Article toolbar](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [Passage annotation pop-up](https://github.com/reedable/xaga/blob/main/src/components/content/AnnotationTooltip.tsx)
- [Inspector architecture](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/article_inspector.md)
