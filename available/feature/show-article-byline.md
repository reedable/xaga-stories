# Show the article byline in the Reader

## Summary

Show the credited author names and publisher's publication date beneath the
article title in the HTML Reader when either field is available. Use the same
byline in Summary and Article views. Feed entries and articles saved directly
from webpages can have either field, both fields, or neither.

### Evidence and examples

Xaga saves parsed item authors and publication timestamps in archived Feed Atom.
The Reader's Article payload carries the publication date through Entry metadata
and currently lacks authors. The existing list byline formats the effective
Entry date and source domain.

Atom provides author names and an optional publication timestamp. RSS 2.0
provides optional item `pubDate` and `author` fields. Its `author` field is an
email address with an optional display name. The RSS parser puts the field in
the person's email slot and uses `author` as a placeholder name. It maps
`dc:creator` to a person name.

## Requirements

- Retrieve available byline metadata for the article being opened. For Feed
  entries, use locally saved item metadata. For articles saved directly from
  webpages, use any byline fields already available on the saved article.
- Use the Article's publisher-stated publication timestamp for the byline.
  Omit the date when it is absent or invalid. Update time and first-seen time
  serve as effective Entry dates only.
- Show usable author names attributed to the article, in source order. Support
  Atom author names, RSS `dc:creator`, and the display name in an RSS
  `author` value such as `jane@example.org (Jane Doe)`. Omit email addresses
  and parser placeholder names.
- Show both fields when available, the single available field when the other
  is missing, and omit the byline when both are missing. Verify these cases
  in both Reader views. Cover a previously saved Feed entry with both fields,
  a Feed entry with either field alone, an Atom entry or RSS item with neither
  usable field, and a standalone saved webpage with no byline metadata.
  Missing metadata leaves the article readable with no placeholder or error.
  Opening saved content must work offline.
- If implementation changes the library storage model, increment the minor
  version while Xaga is at major version zero.

## Compliance

Render author names as text in the Reader. Verify that markup supplied as an
author name displays literally and cannot create elements or execute script.

## Out of scope

List and search-result bylines, effective date selection, and extracting new
metadata from article webpages.

## References

- [Reader rendering](https://github.com/reedable/xaga/blob/main/src/components/content/ArticleReader.tsx)
- [Saved Feed Atom conversion](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/atom.rs)
- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [Atom specification](https://www.rfc-editor.org/rfc/rfc4287.html)
- [RSS 2.0 specification](https://www.rssboard.org/rss-specification)
