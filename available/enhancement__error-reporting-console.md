# Improve error reporting and add an error console

## Summary

Give users a place to revisit meaningful errors after a toast disappears, and
improve how Xaga explains failures that affect what the user tried to do.

### Evidence and examples

The shared error sink queues one toast at a time. Ordinary toasts expire;
article notifications with diagnostics offer **Details** and stay until
dismissed. A user who opens a particular saved article benefits from knowing
that Xaga could not read it. A background scan can encounter an unreadable
article without evidence that it mattered to the user.

## Requirements

- Surface an error when it has a tangible consequence for the user, such as a
  failed action they can retry or a saved item they explicitly tried to open.
  Keep background validation failures in diagnostics when their relevance to
  the user's task is unknown.
- Let users revisit surfaced errors after the toast disappears. Use plain
  language for the consequence and any available next step. Keep technical
  details behind the existing diagnostics affordance where available.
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
- Preserve distinctions users can act on, such as a failed search versus a
  successful search with no results, or an unreadable requested item versus
  an absent one.

## Remaining work

- Implement the console window, View-menu action, shared in-memory history,
  retention limits, toast action, and repeat grouping without tying retention
  to the window's lifetime. Apply the trusted-window command and network
  policies to the new window.
- Verify menu and toast entry points, window reuse and reopening, revisiting an
  expired notification, repeat separation and grouping, both retention limits,
  eviction order, oversized notifications, and restart clearing. Verify Details
  access and existing toast behavior, and keep unrelated background validation
  failures out of user-facing reporting.

## References

- [Notification lifecycle and diagnostics](../../xaga/docs/architecture/article_loading_diagnostics.md#notification-lifecycle)
- [Shared error sink](../../xaga/src/providers/ErrorSinkProvider.tsx)
- [Writing user-facing errors](../../xaga/docs/conventions/writing_style.md#ui-copy)
- [Native menus and Settings window](../../xaga/src-tauri/src/menus.rs)
- [Trusted-window command policy](../../xaga/docs/architecture/security/command_surface.md)
