# Reconcile library write ownership on focus

## Summary

Recheck library write ownership when the main window regains focus. Apply any
change in the running instance so the user can keep browsing.

## Sequencing

Start after [document indexing control](../enhancement__document-indexing-control.md)
lands.

## Requirements

- If writable, validate the existing held lock against the current library
  lock file. Keep the handle when valid. Use the held file's identity and
  the identity at the lock path to validate ownership.
- Preserve existing startup lock acquisition, read-only cause classification,
  and the **Continue read-only** flow. The focus handler skips lock checks
  while startup is in progress, including while the startup choice is pending.
  A later focus event may check ownership after startup completes.
- Use the existing `LibraryStatus` read-only cause observed at startup to
  determine focus acquisition eligibility. Only a startup cause of
  `LockUnavailable` or a later loss of runtime write ownership qualifies.
  An instance classified as `Unversioned` at startup remains ineligible
  even if another process subsequently publishes a compatible manifest.
  Libraries opened read-only for a format issue must reopen after conversion.
- For eligible read-only instances, check library compatibility and make one
  nonblocking acquisition attempt if compatible. When indexing is enabled, defer acquisition while the
  embedding model is unavailable or still initializing. Remain read-only
  without holding a write lock in those cases. Focus triggers acquisition
  without polling or a new prompt.
- After acquisition, recheck compatibility under the lock, refresh the
  library read state, initialize write services, and, when indexing is enabled, wait for recovery to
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

- When indexing is disabled, acquire ownership using the same compatibility
  and lock checks, then admit writes once the ordinary library writer is
  ready. Skip model readiness and index recovery in this mode.

- Verify focus can restore ordinary writes with indexing disabled and no
  embedding model, without opening LanceDB or running index recovery.

## Remaining work

- Merge [reedable/xaga#153](https://github.com/reedable/xaga/pull/153).

### Verification handoff

Verify commit `f5dfa6bc` on branch `feature/read-only--lock-retry`.

**Script tests.** `npm run test:scripts` was not run. Its release and
version-bump fixtures set `commit.gpgsign false`, which conflicts with the
signing policy. Pull request verification on GitHub runs these tests. Record
its result.

**Focus in the running app.** Requires a macOS desktop session. Run
`npm run dev` from the branch.

1. Use **File → Open Library** to open an empty disposable folder, turn off
   **Index documents** in **Settings → General**, and quit.
2. Hold that library's lock in a terminal:

   ```sh
   python3 -c 'import fcntl, sys; f = open(sys.argv[1], "a"); fcntl.flock(f, fcntl.LOCK_EX); input("Held. Press Return to release.")' /path/to/library/.xaga/xaga.lock
   ```

3. Start the app and choose **Continue read-only**. Expect the **Read-only**
   badge and disabled import menu items.
4. Press Return in the terminal, switch to another application, and return.
   Expect no badge, enabled import items, and no dialog.
5. Delete `/path/to/library/.xaga/xaga.lock`, switch away, and return. Expect
   the badge and disabled import items without a dialog.
6. Switch away and return again. Expect write access to be restored.
7. Repeat steps 2 to 4 with **Index documents** on and the search model
   installed. Expect writes only after recovery finishes.
8. Use **File → Open Library** to return to your own library.

Record pass or fail for each step with the macOS version.

## References

- [Single-writer library lock](../../../../xaga/main/docs/architecture/runtime/single_writer_library_lock.md)
- [File lock and identity check](../../../../xaga/main/crates/xaga-core/src/fs.rs)
- [Application state](../../../../xaga/main/src-tauri/src/lib.rs)
- [Startup](../../../../xaga/main/src-tauri/src/startup.rs)
- [Shutdown](../../../../xaga/main/src-tauri/src/shutdown.rs)
