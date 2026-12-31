# LLM integration

Local or remote, with compatibility for Ollama, ChatGPT, and Anthropic Claude.

**Prerequisite:** resolve the security risk of
[prompt injection in saved content](../backlog/bugfix/prompt-injection-in-saved-content.md) first.

## No tool access by default

An LLM that reads saved content has no access to tools by default. Saved content can contain
prompt injection, and detection will miss some of it. With tools, an injected instruction
could:

- read files or other articles that the user did not ask about
- send the user's data to someone else
- change or delete what is in the library

Without tools, an injected instruction can still control what the LLM returns. These risks
remain:

- **Scripts in the output.** A script that ran in the main window would run as Xaga and could
  call its trusted commands, such as emptying the Trash or changing settings. That is tool
  access by another route.
- **Imitation of Xaga.** Styled HTML in the main window could show a false button or prompt.
- **Misleading output.** An article can distort its own summary, or what is said about other
  articles when several are combined.
- **Links and images in the output.** Their addresses can carry private text, such as
  annotations. An image sends it when displayed, and a link sends it when opened.
- **Actions based on the output.** If Xaga changes anything because of what the LLM returns,
  such as applying tags, the LLM has tool access in effect.

## Displaying LLM output

Treat LLM output as untrusted, as Xaga treats articles. This is the third check in the
[approach to prompt injection](../backlog/bugfix/prompt-injection-in-saved-content.md#approach).

- **Shown as HTML:** run DOMPurify last, on the HTML made from the LLM's Markdown.
  `markdownToHtml` in `src/text/markdownPipeline.ts` already does this for articles.
- **Saved and shown again:** sanitize it each time it is displayed. See
  [Secure by Default](https://github.com/reedable/reedable/blob/main/docs/principles/secure_by_default.md#stored-content).
- **Shown as plain text:** let React display it as text. DOMPurify is not needed, and could
  delete legitimate text such as `<canvas>`.

DOMPurify removes scripts and event handlers. By default it keeps links, styled HTML and
misleading text. The sandboxed reading pane also keeps the output away from the app and its
commands. The Content Security Policy blocks injected scripts in the bundled app, but it is
not applied under `tauri dev`. See
[Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md).
