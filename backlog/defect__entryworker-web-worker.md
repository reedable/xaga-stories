# Move entryWorker back into a Web Worker

## Summary

`processEntry` parses article HTML, runs Readability, sanitizes the result, and
converts it to Markdown on the UI thread. Move the CPU-heavy processing into a
Web Worker.

### Evidence and examples

The previous worker failed with `ReferenceError: Can't find variable: document`
in the `remark-stringify` bundle chunk. The dependency that accessed `document`
remains unidentified.

## Requirements

- Preserve the [capture-to-Markdown security contract](../../xaga/docs/architecture/security/handling_remote_content.md#processing-capture--markdown): parse inertly and sanitize extracted HTML before Markdown conversion.
- Move CPU-heavy processing off the UI thread without moving remote acquisition into the worker.
- Transfer only serializable inputs, outputs, progress, and errors across the worker boundary.
- Preserve cancellation and diagnostic step reporting.
- Do not add browser globals to the worker as misleading stubs.

## Remaining work

- Reproduce the worker bundle failure and trace the access from the reported bundle chunk. Account for the current DOM-dependent stages: `DOMParser`, Readability, and DOMPurify.
- Compare replacing that dependency, isolating the DOM-dependent stage, and using a worker-compatible DOM implementation.
- Select the worker boundary and message contract.
- Implement the worker and verify output parity, cancellation, failures, and main-thread responsiveness on large articles.

## References

- [Article processing and worker failure note](../../xaga/src/text/entryWorker.ts)
- [Article-processing callers](../../xaga/src/hooks/useArticles.tsx)
- [Article-processing tests](../../xaga/src/text/entryWorker.test.ts)
