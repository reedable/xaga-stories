# Log invalid list items and event payloads

## Summary

Log schema validation failures when `TauriPlatform` discards invalid
list or search items and event payloads.

### Evidence and examples

`listEntries` and `queryByEntity` filter out failed `safeParse` results.
The `unread:changed` listener ignores an invalid payload. The IPC logging
wrapper does not report these per-item validation failures. Native discovery
already logs malformed persisted records, including identity conflicts.

## Requirements

- Use shared logging for rejected list and search items and event payloads.
  Include the command or event name, safe schema diagnostics, and item identity
  when safely available. Keep document content and raw payloads out of the new
  rejection diagnostics. Changes to existing IPC debug tracing are out of scope.
- Preserve valid results, event delivery, and existing request failure behavior.
  Keep user-facing reporting and the error console in the separate enhancement.

## Remaining work

- Replace silent schema-failure branches in the adapter with shared logging.
- Verify that mixed responses retain valid items and log the rejected items,
  and that malformed events are logged without reaching their callbacks.
  Verify that valid results and events produce no rejection logs and that
  rejection diagnostics exclude raw payloads and document content.

## References

- [Tauri adapter](../../xaga/src/platform/TauriPlatform.ts)
- [IPC logging wrapper](../../xaga/src/utils/Decorator.ts)
- [Logger](../../xaga/src/utils/Logger.ts)
- [Native record discovery](../../xaga/crates/xaga-core/src/persistence/walk.rs)
- [Error reporting and error console](../backlog/enhancement__error-reporting-console.md)
