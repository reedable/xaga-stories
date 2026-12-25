# Fix links to a section of the same article

## Summary

Clicking a link to a section of the article being read, such as a table of
contents entry or a footnote, does not scroll to that section. Xaga navigates to
the article document's temporary `blob:` address instead.

### Evidence and examples

Observed in a development build. Clicking a link in an article navigated to:

```text
blob:http://localhost:1420/a8937fc5-c82f-49aa-8808-ae77ba853947#_the-numbers
```

`localhost:1420` is the development server. The article was not recorded.

From the code:

- `HtmlReader` shows the article from a `blob:` URL that Xaga creates.
- The click handler in `buildEntryHtml` cancels every link click and sends the
  resolved `a.href` to the parent. For `href="#_the-numbers"`, that is the `blob:`
  URL plus the fragment. `ArticleReader` passes it to `selectUrl` unchecked.

From running sample HTML through the same libraries, not the app:

- Converting a page to Markdown drops the `id` of a heading, and rendering the
  Markdown does not recreate it. The link remains but has no target.
- An `id` in raw HTML inside the Markdown survives conversion back to HTML.
  Sanitization was not part of this check.
- Readability rewrites `#_the-numbers` to a full URL, such as
  `https://example.org/post#_the-numbers`, when the page has a base URL, as
  `processEntry` sets. Such a link does not produce a `blob:` address.

## Requirements

- Activating a link to a section that exists in the displayed article, by pointer
  or keyboard, scrolls to that section.
- Doing so does not change the selected article or add a history entry.
- This applies to a bare fragment and to a full URL that differs from the
  article's own URL only by its fragment.
- When the section is not in the displayed article, Xaga follows the behavior
  chosen under **Remaining work**.
- A `blob:` address from the article document never reaches the router.
- Links to other pages behave as they do now.
- Browser tests cover a section that exists, a missing section, and a link to
  another page.

## Out of scope

Keeping section `id`s when an article is saved, and restoring them in articles
that are already saved.

## Remaining work

Decide what happens when the section is not in the displayed article: do nothing,
show a short message, or open the original page at that section.

## References

- [`buildEntryHtml.ts`](https://github.com/reedable/xaga/blob/main/src/text/buildEntryHtml.ts)
- [`HtmlReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/HtmlReader.tsx)
- [`ArticleReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/ArticleReader.tsx)
- [`entryWorker.ts`](https://github.com/reedable/xaga/blob/main/src/text/entryWorker.ts)
- [`markdownPipeline.ts`](https://github.com/reedable/xaga/blob/main/src/text/markdownPipeline.ts)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
