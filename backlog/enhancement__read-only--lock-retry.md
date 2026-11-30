# Reconcile library write ownership on focus

## Summary

Recheck library write ownership when the main window regains focus. Apply any
change in the running instance so the user can keep browsing.

## Requirements

- If writable, validate the existing held lock against the current library
  lock file. Keep the handle when valid. Use the held file's identity and
  the identity at the lock path to validate ownership.
- If read-only due to lock contention, check library compatibility and make
  one nonblocking acquisition attempt if compatible. Remain read-only if
  acquisition fails. Focus is the trigger, with no polling or prompt.
- On acquisition, refresh the library read state and initialize write
  services before admitting writes. Release the acquired lock and remain
  read-only if the transition fails.
- If ownership cannot be validated, immediately stop admitting writes and
  fail queued writes that have not started. Stop write services and prevent
  in-flight operations from starting further durable writes once failure is
  detected. Report failed operations and preserve already committed changes
  for recovery. Ordinary shutdown with a valid lock retains its drain behavior.
- Keep the writer as the source of write availability. Serialize focus checks
  with transitions and shutdown. Publish `library:mode-changed` only when
  the corresponding state is established.

## Remaining work

- Implement held-lock validation and in-place transitions for the writer,
  embedding service, recovery, and read handle.
- Verify valid ownership is retained, contention leaves the app read-only,
  focus after writer exit enables writes, and invalidated ownership disables
  writes. Cover queued and active writes, initialization failure, repeated
  focus events, incompatible libraries, and shutdown during a transition.
- Document the focus checks, transitions, and limits of advisory locking.

## References

- [Single-writer library lock](../../xaga/docs/architecture/single_writer_library_lock.md)
- [File lock and identity check](../../xaga/crates/xaga-core/src/fs.rs)
- [Application state](../../xaga/src-tauri/src/lib.rs)
- [Startup](../../xaga/src-tauri/src/startup.rs)
- [Shutdown](../../xaga/src-tauri/src/shutdown.rs)
