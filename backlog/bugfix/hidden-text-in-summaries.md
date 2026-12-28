# Hidden text in article summaries

**Priority:** Low

## Summary

A Feed can put text in an article summary that the reader never shows. Decide whether that
text should count when Xaga searches articles or compares them with Topics and with each other.

This is not a security problem. The hidden text is harmless, and DOMPurify removes scripts.
The only effect is that an article can appear in a search or match a Topic for a reason
that the user cannot see.

### Evidence and examples

DOMPurify keeps each of these with its default settings, both when a Feed is saved and when
the reader shows the summary:

| Saved summary                      | What hides the text  |
| ---------------------------------- | -------------------- |
| `<p style="display:none">text</p>` | A style              |
| `<p hidden>text</p>`               | The `hidden` setting |
| `<p style="font-size:0">text</p>`  | A style              |

`html_to_text` in `crates/xaga-core/src/html_text.rs` removes tags and the contents of
scripts and stylesheets. It does not look at styles, so it keeps this text.

## Open decision

Should hidden text count in search, Topics and similarity?

- **Yes, leave it.** What a publisher writes is expected to influence search and Topics, and
  hidden text does no harm. This needs no change, and the story can be closed.
- **No, ignore it.** Results then depend only on what the user can read. Styles can hide text
  in many ways, so a rule would catch the common ones and miss others. Changing the text
  that Topics and similarity use also means processing the affected articles again.

## Out of scope

Search, Topics and similarity use the saved HTML of a summary today, including its tags.
That is a separate problem from hidden text.
