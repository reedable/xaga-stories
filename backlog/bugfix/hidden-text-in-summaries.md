# Hidden text in article summaries

**Priority:** Not low. This is a security risk and a prerequisite to LLM integration.

## Summary

Text in a summary or an article can be a prompt injection attempt, whether the reader shows
it or hides it. This is a security risk now, even though Xaga has no LLM integration:

- Users may already have many such attempts in their libraries, waiting to be exploited.
- Articles are saved as Markdown files, so an AI agent that is given the library reads them.
- DOMPurify removes scripts. It does not remove instructions written as ordinary text.

Hidden and visible text are different attack vectors:

- **Hidden text** reaches an AI agent without the user seeing it, so nothing warns them. The
  difference between the saved text and the displayed text can reveal it, and removing it
  takes away nothing that the user could read.
- **Visible text** can pass as part of the article, and the user may not notice it. No
  difference between the saved and displayed text reveals it, and removing it changes what
  the user reads. It can also be legitimate, such as an example quoted in an article about
  prompt injection.

Hidden text also affects results: an article can appear in a search or match a Topic for a
reason that the user cannot see.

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

## Sequencing

This story must be resolved before any [LLM integration](../../ideas/llm-integration.md)
begins. An LLM feature would read text that is already saved, not only new articles.

## Open decisions

### Prompt injection

How should Xaga protect users from each of these, including in text that is already in their
libraries?

- Prompt injection in hidden text
- Prompt injection in visible text

The two may or may not need different strategies. Decide this explicitly: a protection
against hidden text alone does not resolve the risk from visible text.

### Search, Topics and similarity

Should hidden text count in search, Topics and similarity?

- **Yes, leave it.** What a publisher writes is expected to influence search and Topics.
  This needs no change to search, Topics or similarity.
- **No, ignore it.** Results then depend only on what the user can read. Styles can hide text
  in many ways, so a rule would catch the common ones and miss others. Changing the text
  that Topics and similarity use also means processing the affected articles again.
