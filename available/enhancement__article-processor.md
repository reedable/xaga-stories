# Move article processing into article_processor

## Summary

Process captured publisher HTML in a dedicated `article_processor` webview.
Keep raw publisher HTML out of the main window and let the main window remain
responsive while processing runs.

## Requirements

- Keep remote page loading and resource acquisition in `article_loader`.
  Route captured HTML to `article_processor` without passing it through the
  main window.
- In `article_processor`, parse the capture as an inert document, run
  Readability, restore the captured image references, sanitize the extracted
  HTML, and convert it to Markdown. Preserve title, favicon, and image data
  needed by the existing persistence path.
- Deny network access in the processor. Use app-owned code and limit native
  commands and message delivery to what the processor needs. Associate each
  request and result with its originating capture.
- Return Markdown and the metadata needed for persistence to the main window
  asynchronously. Keep existing Markdown rendering safeguards.
- Preserve cancellation and diagnostic phase reporting. Ignore stale results
  after cancellation or navigation and surface processor failures through the
  existing article-loading error path.

## Remaining work

- Add the processor webview and connect the loader, processing, and
  persistence paths without duplicating article extraction logic.
- Verify Markdown and metadata parity for existing capture fixtures,
  including responsive images and favicons. Cover cancellation, late
  results, processing failure, and isolation from network and unrelated
  native commands.
- Verify main-window responsiveness during a large capture in the bundled
  macOS app. Update the durable capture-to-Markdown and command-surface docs.

## References

- [Current article processing](../../xaga/src/text/entryWorker.ts)
- [Article processing tests](../../xaga/src/text/entryWorker.test.ts)
- [Capture-to-Markdown contract](../../xaga/docs/architecture/security/handling_remote_content.md#processing-capture--markdown)
- [Native command surface](../../xaga/docs/architecture/security/command_surface.md)
