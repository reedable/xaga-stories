# Render broken article links as text

## Summary

Many sites publish links that are broken to begin with, and Readability and
sanitization do not clean them up. Render those links as plain text in the
reading pane.

### Evidence and examples

- `href=""`, `href="#"`, and an `<a>` without an `href` look like links but lead
  nowhere.
- Converting a page to Markdown drops the `id` of a heading, and rendering the
  Markdown does not recreate it. A table of contents link such as
  `#_the-numbers` remains but has no target.
- DOMPurify removes an unsafe address, such as `javascript:`, but keeps the `<a>`.
- The reader styles every `<a>` as a link, with or without an address.

## Requirements

- A link with a missing or empty address, a bare `#`, a `#section` that the article
  does not contain, or an address that the sanitizer removes renders as plain text.
- A `#section` link whose section exists, and a link to another page, stay links.
- The step runs in `markdownToHtml` when an article is displayed. Saved files do
  not change.
- The final step of `markdownToHtml` is still sanitization. The architecture
  documentation explains why the sanitizer runs twice.
- Tests cover each kind of broken link and each kind that stays a link.

## Out of scope

- Scrolling to a section that exists. See
  [Scroll to a section of the same article](../../backlog/bugfix/article-section-scrolling.md).
- Relative links, `mailto:` links, and web pages that no longer exist.

## References

- [`markdownPipeline.ts`](https://github.com/reedable/xaga/blob/main/src/text/markdownPipeline.ts)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
