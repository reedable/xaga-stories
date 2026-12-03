# Reject saves that conflict with external edits

## Summary

An external editor can save Entry or Topic Markdown after Xaga reads it for
a read-modify-write operation. If Xaga replaces that file using its earlier
snapshot, the external edit can be lost. Detect conflicts before replacement
and show the user the latest saved content.

## Requirements

- Apply conflict detection to Entry and Topic Markdown, including annotation
  edits that write the parent Entry and Entry records stored as PDF companions.

- Compare the destination with the snapshot used to prepare the save as close
  as possible to atomic replacement. If the file differs, reject the save
  and preserve the external edit. Preserve per-file writer serialization.
- On article refresh, base the conflict check on the original article snapshot
  used to prepare the refresh, including work done before image and favicon
  staging. A later read inside the document upsert must not replace that baseline.
- On a detected conflict, reload the latest saved content for the affected
  open view and report that the file changed outside Xaga and the attempted
  change was not saved. If reload fails, report that failure without showing
  the rejected change as saved.
- Keep external edit reconciliation through existing startup recovery. Only
  reload the affected view on conflict.
- Document the remaining race between the last check and atomic replacement
  for editors that do not participate in Xaga’s locking.

## Remaining work

- Implement the pre-replacement check, typed conflict result, and view reload.
- Verify ordinary Entry and Topic saves still succeed. Cover a conflicting
  Topic edit and an annotation save that conflicts with an edit to its parent
  Entry. Verify an external edit before the
  final check survives, the attempted change is rejected, and the view shows
  the latest saved content. Cover a reload failure and verify no index update
  is submitted for the rejected change.

## References

- [Library lock](../../xaga/docs/architecture/single_writer_library_lock.md)
- [Crash consistency](../../xaga/docs/architecture/crash_consistency.md)
- [Markdown document updates](../../xaga/crates/xaga-core/src/persistence/documents.rs)
- [Atomic replacement](../../xaga/crates/xaga-core/src/fs.rs)
