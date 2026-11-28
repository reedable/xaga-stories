# Share Article construction from Markdown

## Summary

`md_to_article` and `article_from_fm` both construct an `Article` from
frontmatter and set each annotation's reference to the resolved article ID.
Share that construction logic. The persistence caller supplies annotations
and favicon separately from frontmatter.

## Requirements

- Preserve frontmatter ID precedence and the caller's fallback ID.
- Preserve the metadata conversion, Markdown body, annotation order and
  references, and favicon supplied by each caller. Keep pin lookup and
  persistence in their existing paths.

## Remaining work

- Route both construction paths through one conversion.
- Verify that both paths produce the same values as before, including
  explicit and fallback IDs and caller-supplied annotations and favicon.

## References

- [Markdown conversion](../../xaga/crates/xaga-core/src/md.rs)
- [Article persistence](../../xaga/crates/xaga-core/src/persistence/articles.rs)
