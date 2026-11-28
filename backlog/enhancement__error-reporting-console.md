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
- Preserve distinctions users can act on, such as a failed search versus a
  successful search with no results, or an unreadable requested item versus
  an absent one.

## Remaining work

- Decide which existing notifications enter the console, where users open it,
  how long entries remain, and whether they survive a restart. Decide how
  repeated messages are grouped and which conditions still warrant a toast
  or a status next to the affected action.
- Define and verify the selected workflows, including revisiting an expired
  notification, reaching an available retry or Details action, and keeping
  unrelated background validation failures out of user-facing reporting.

## References

- [Notification lifecycle and diagnostics](../../xaga/docs/architecture/article_loading_diagnostics.md#notification-lifecycle)
- [Shared error sink](../../xaga/src/providers/ErrorSinkProvider.tsx)
- [Writing user-facing errors](../../xaga/docs/conventions/writing_style.md#ui-copy)
- [Logging defect](../available/defect__silent-drop-error-reporting.md)
