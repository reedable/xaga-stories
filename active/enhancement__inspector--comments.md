# Show and edit comments in the Inspector

## Summary

Expose the selected article’s whole-article comment or the selected
annotation’s passage comment in the shared Inspector. Use the same comment handling in the reader and
Inspector.

### Evidence and examples

Typing updates the tooltip’s local note. Closing the tooltip or opening
Inspect saves the note through the annotation writer. Creating or recoloring
an annotation also carries its note.

## Sequencing

Start after [Article comment storage](enhancement__inspector--article-comment-storage.md)
lands.

## Requirements

- Show and edit the comment for the Inspector’s explicit target. Keep
  whole-article and passage comments distinct.
- Preserve the existing comment editing pattern. Typing edits local text.
  Leaving the editor or switching targets saves the edit against the original
  target. Opening Inspect saves before opening the new surface. Escape restores
  the editor’s opening value, following the tooltip behavior.
- Share comment handling between the tooltip and Inspector. Serialize comment
  writes with annotation replacement and removal. Recoloring carries the latest
  note into the replacement. A comment update requires a live target and cannot
  recreate a removed or replaced annotation. Comment-only edits preserve
  annotation identity and color.
- Show the saved value after success. Report save failures through the shared
  error path and keep the last committed value authoritative. Apply the
  Inspector’s existing target isolation so a previous target’s save outcome
  cannot change the current target’s display. Keep comments visible in
  read-only mode.
- Preserve reader and selection context when editing a comment.

## Remaining work

- Implement shared comment handling and wire both the reader tooltip and
  Inspector to it. Keep durable writes in the library writer.
- Verify article and annotation edits in the Inspector and annotation edits
  in the reader tooltip. Edit and clear an annotation comment from each
  surface and confirm the other shows the committed value. Verify matching
  behavior on failed saves, read-only access, switching targets during a
  write, and rapid edits.

## References

- [Inspector design](../../xaga/docs/architecture/article_inspector.md)
- [Existing annotation controls](../../xaga/src/components/content/AnnotationTooltip.tsx)
