# Scroll to a section of the same article

## Summary

Clicking a link to a section that exists in the article being read, such as a
footnote, does not scroll to that section. Xaga navigates to the article
document's temporary `blob:` address instead.

### Evidence and examples

Observed in a development build. Clicking a link in an article navigated to:

```text
blob:http://localhost:1420/a8937fc5-c82f-49aa-8808-ae77ba853947#_the-numbers
```

From the code:

- `HtmlReader` shows the article from a `blob:` URL that Xaga creates.
- The click handler in `buildEntryHtml` cancels every link click and sends the
  resolved `a.href` to the parent. For a `#section` link, that is the `blob:` URL
  plus the fragment. `ArticleReader` passes it to `selectUrl` unchecked.

## Requirements

- Activating a link to a section that exists in the displayed article, by pointer
  or keyboard, scrolls to that section.
- Doing so does not change the selected article or add a history entry.
- A `blob:` address from the article document never reaches the router.
- A full URL is a regular navigation and behaves as it does now, even when it
  points to a section of the same article.
- Browser tests cover a section that exists and a link to another page.

## Out of scope

- Links whose section is not in the article. They
  [render as text](https://github.com/reedable/xaga/pull/267).
- Keeping section `id`s when an article is saved, and restoring them in articles
  that are already saved.

## References

- [`buildEntryHtml.ts`](https://github.com/reedable/xaga/blob/main/src/text/buildEntryHtml.ts)
- [`HtmlReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/HtmlReader.tsx)
- [`ArticleReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/ArticleReader.tsx)
- [`entryWorker.ts`](https://github.com/reedable/xaga/blob/main/src/text/entryWorker.ts)
- [`markdownPipeline.ts`](https://github.com/reedable/xaga/blob/main/src/text/markdownPipeline.ts)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
