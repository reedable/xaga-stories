# Make the restart check in the window shutdown test reliable

## Summary

The native test `window_shutdown` can fail when Xaga works correctly. In its `restart`
mode, the restarted process says that it is ready before it releases the library lock,
and the test then expects the lock to be free at once. Make the test wait for the
restarted process to finish, and report that process's failures.

### Evidence and examples

Checked at Xaga `6ebbcae1` on 2026-12-26, in `src-tauri/tests/window_shutdown.rs`:

- `npm run test:gui` failed once on a busy Mac, at
  `assert!(xaga_core::library::acquire_lock(directory.path()).is_some())`, after `close`
  and `quit` had passed. The next full run and five repeats passed.
- The restarted process writes the `successor` file and drops its lock on the next line.
  The parent waits only for that file.
- With a temporary 500 ms sleep between those two lines, the test failed three times out
  of three, at the same assertion.
- In those runs the restarted process also panicked, because the parent had already
  deleted the log folder that it checks last. The parent started the first process, not
  the restarted one, so it does not see how that one ends. That last check can fail
  without failing the test.
- CI does not run this test. A failure stops `npm run test:gui`, and the tests after it
  do not run.

## Requirements

- The parent checks the lock only after the restarted process has released it.
- The test still proves that the restarted process got write mode, saw the pending edit,
  and found no log folder, and that the lock is free afterwards.
- A failure of any check in the restarted process fails the test, with a message that
  names the check or the mode.
- The parent keeps the library and log folders until the restarted process has finished.
- The wait has a limit, and a restarted process that never finishes fails the test.
- The test does not retry the lock to hide a process that keeps it.
- With a temporary 500 ms sleep before the restarted process drops the lock, the test
  passes. With a temporary failure in its last check, the test fails. Neither change is
  kept.
- `npm run test:gui` passes.

## Out of scope

- The app's shutdown and restart behavior.
- Running the native window tests in CI.

## References

- [`tests/window_shutdown.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/tests/window_shutdown.rs)
- [`scripts/test-gui.mjs`](https://github.com/reedable/xaga/blob/main/scripts/test-gui.mjs)
- [Single-writer library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
