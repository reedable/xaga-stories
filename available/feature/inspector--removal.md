# Remove articles and annotations from the Inspector

## Summary

Provide the removal action for the Inspector’s explicit article or annotation
target.

## Sequencing

Start after [Article deletion](article-lifecycle--deletion.md)
lands.

## Requirements

- Expose the existing Move to Trash action for an article and the existing
  remove action for a passage annotation. Use the corresponding operations
  and preserve their confirmation, selection, and list behavior.
- Apply the existing write-access restrictions. Keep the action associated
  with the inspected target when reader and Inspector selections differ.

## Remaining work

- Add both actions to the shared Inspector.
- Verify article Trash behavior, annotation removal, failed writes, target
  selection, and read-only behavior.

## References

- [Inspector design](../../../xaga/main/docs/architecture/interface/article_inspector.md)
- [ListView annotation selection](../../../xaga/main/docs/architecture/interface/list_view.md#annotation-selection-after-edits)
