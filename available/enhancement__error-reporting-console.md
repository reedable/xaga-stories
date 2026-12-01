# Improve error reporting and add an error console

## Summary

Give users a place to revisit errors already surfaced through Xaga’s shared
error sink after the toast disappears. Auditing error coverage or changing which
failures trigger notifications is outside this story.

## Requirements

- Retain errors from the existing shared error sink. Reuse their user-facing
  messages and any available diagnostics.
- Present the error console in a separate window, following the existing
  Main/Settings window pattern. Open or focus it from the macOS View menu.
  Closing the console window must not discard the retained errors.
- Keep console history in memory only, retaining at most 500 groups and 5 MiB
  of retained payload, whichever limit is reached first. Evict the least
  recently occurring groups to remain within both limits; do not persist
  console history across application restarts or accumulate per-occurrence
  payloads. Enforce the byte bound even for a single oversized notification.
- Group repeats by error type, operation, and affected target, keeping different
  articles and Feeds separate. Show each group's message, affected target,
  occurrence count, and first and last occurrence times.
- Preserve existing toast presentation, expiration, dismissal, cancellation
  suppression, and favicon deduplication behavior. Add an **Open error console**
  action to toasts that opens or focuses the console and selects the relevant
  group. Keep **Details** opening the existing diagnostics or Feed failure view
  where available; expose those details from retained console groups as well.

- Group errors with missing metadata only when their available identity and
  message match. Treat missing operation and target as unknown. If the toast
  action’s group is no longer retained, open the console without a selection.
  When diagnostics have expired, retain the group summary and show that
  details are unavailable.

- For a refresh toast reporting multiple Feed failures, retain a group per
  Feed. The toast opens the console without selecting an arbitrary Feed.
  Its existing Details action continues to show the full batch.

## Remaining work

- Implement the console window, View-menu action, shared in-memory history,
  retention limits, toast action, and repeat grouping without tying retention
  to the window's lifetime. Apply the trusted-window command and network
  policies to the new window.
- Verify menu and toast entry points, window reuse and reopening, revisiting an
  expired notification, repeat separation and grouping, both retention limits,
  eviction order, oversized notifications, and restart clearing. Verify Details
  access and existing toast behavior.

## References

- [Notification lifecycle and diagnostics](../../xaga/docs/architecture/article_loading_diagnostics.md#notification-lifecycle)
- [Shared error sink](../../xaga/src/providers/ErrorSinkProvider.tsx)
- [Writing user-facing errors](../../xaga/docs/conventions/writing_style.md#ui-copy)
- [Native menus and Settings window](../../xaga/src-tauri/src/menus.rs)
- [Trusted-window command policy](../../xaga/docs/architecture/security/command_surface.md)
