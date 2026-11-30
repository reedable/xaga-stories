# Reconcile library write ownership on focus

## Summary

Recheck library write ownership when the main window regains focus. Apply any
change in the running instance so the user can keep browsing.

## Requirements

- If writable, validate the existing held lock against the current library
  lock file. Keep the handle when valid. Use the held file's identity and
  the identity at the lock path to validate ownership.
- Keep the existing startup **Continue read-only** choice. Start focus-based
  acquisition only after the user continues past that startup choice.
- Allow acquisition for instances that opened read-only due to lock
  contention or later lost write ownership. Check library compatibility and
  make one nonblocking acquisition attempt if compatible. An instance that
  opened with an incompatible library must reopen it after conversion,
  including when another process performed the conversion. An empty library
  that lost the initialization lock race counts as lock contention. It
  becomes eligible after its manifest shows a completed compatible version. Defer acquisition while
  the embedding model is unavailable or still initializing. Remain read-only
  without holding a write lock in those cases. Focus triggers acquisition
  without polling or a new prompt.
- After acquisition, recheck compatibility under the lock, refresh the
  library read state, initialize write services, and wait for recovery to
  reconcile index records with saved files before admitting writes. Deferred
  vector computation can continue afterward. An incomplete source walk
  that withholds absence-based deletions does not satisfy this check, even
  if ordinary startup recovery would report success. If any step
  fails, stop partially initialized write services, release the lock, and
  remain read-only.
- If ownership cannot be validated, immediately stop admitting writes and
  fail queued writes that have not started. Stop write services and prevent
  in-flight operations from starting further live file commits or database
  mutations once failure is detected. Any live filesystem mutation already
  submitted to the OS, including rename or removal, or any database mutation
  already submitted to LanceDB may finish.
  Staged files whose rename has not been submitted must not be published.
  Report failed operations and preserve committed changes for recovery.
  Complete teardown before a later focus can try acquisition again, with
  the same compatibility and model checks. Ordinary shutdown with a valid
  lock retains its drain behavior.
- Keep the writer as the source of write availability. Serialize focus checks
  with transitions, explicit library upgrade, library switching, and shutdown.
  Preserve the existing restart requirement after explicit upgrade. Publish `library:mode-changed` only when
  the corresponding state is established. Refresh the read-only explanation,
  write controls, and native import menu in both directions.

## Remaining work

- Implement held-lock validation and in-place transitions for the writer,
  embedding service, recovery, and read handle.
- Verify valid ownership is retained, contention leaves the app read-only,
  focus after writer exit enables writes, and invalidated ownership disables
  writes. Cover queued and active writes, initialization failure, repeated
  focus events, incompatible libraries, the startup choice, model readiness,
  recovery completion and failure (including an unreadable source), concurrent
  empty-library initialization, later focus after teardown, and shutdown
  during a transition. Verify ownership loss between successive commits and
  after a commit is already submitted. Cover live file deletion as well as
  file replacement and database mutations.
- Document the focus checks, transitions, and limits of advisory locking.

## References

- [Single-writer library lock](../../xaga/docs/architecture/single_writer_library_lock.md)
- [File lock and identity check](../../xaga/crates/xaga-core/src/fs.rs)
- [Application state](../../xaga/src-tauri/src/lib.rs)
- [Startup](../../xaga/src-tauri/src/startup.rs)
- [Shutdown](../../xaga/src-tauri/src/shutdown.rs)
