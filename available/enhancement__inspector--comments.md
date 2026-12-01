# Show and edit comments in the Inspector

## Summary

Expose the selected article’s whole-article comment or the selected
annotation’s passage comment in the shared Inspector.

## Sequencing

Start after [Article comment storage](enhancement__inspector--article-comment-storage.md)
lands.

## Requirements

- Show and edit the comment for the Inspector’s explicit target. Keep
  whole-article and passage comments distinct.
- Use the established comment write operations and show the saved value
  after a successful edit. Keep comments visible in read-only mode.
- Preserve reader and selection context when editing a comment.

## Remaining work

- Add comment controls to the shared Inspector and wire them to the
  corresponding article and annotation operations.
- Verify both targets, failed saves, read-only behavior, and switching
  targets with an edit in progress.

## References

- [Inspector design](../../xaga/docs/architecture/article_inspector.md)
- [Existing annotation controls](../../xaga/src/components/content/AnnotationTooltip.tsx)
