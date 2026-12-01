# Show estimated reading time in the reading pane

## Summary

Show an approximate reading time based on the article body Xaga displays.

## Requirements

- Calculate the estimate from the readable text of the rendered article
  body. Exclude markup, annotations, and reader controls.
- Display the estimate in the reading pane. Hide it for Feed summaries and
  views without readable article body text.
- Use a documented reading rate and rounding rule. Account for text where
  spaces do not reliably separate words.
- Use the reading pane’s existing body selection. An article title or Feed
  summary used as a fallback does not count as article body text.
- Recalculate when the rendered body changes. Keep the estimate in the
  presentation layer and leave saved article records and the index untouched.

## Remaining work

- Implement the estimate alongside article rendering.
- Verify the estimate for short and long bodies, markup, text without
  space-delimited words, summary-only content, and switching or refreshing
  articles.

## References

- [Reading pane](../../xaga/src/components/content/ArticleReader.tsx)
- [Article Markdown rendering](../../xaga/src/text/markdownPipeline.ts)
