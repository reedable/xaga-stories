# Let the user decide when to download the embedding model

## Summary

When the embedding model is missing, startup can contact Hugging Face before the
user chooses to download it, disclosing their IP address and launch timing.
Check model availability locally at every launch and let the user initiate any
download.

## Requirements

- Check model availability locally at every launch. If the model is missing
  and download prompts are enabled, ask whether to download it.
  Treat a set with any required file missing as missing and verify checksums
  when all required files are present.
  Run the check and show model UI after the existing library startup gate
  permits model initialization, including when continuing in compatible
  read-only mode.
- Persist the user's choice about download prompts and expose it as a switch in
  Settings. Enable prompts by default when no preference has been saved.
  Declining the launch prompt turns the switch off and suppresses future launch
  prompts until the user turns it back on in Settings. Indexing and search
  continue to use an installed model as usual.
- Require an explicit user action for every download attempt, including retries.
  Launch, a missing model, and prior consent must never start a download.
- Before an initial download or retry, explain the source, approximate size,
  local execution, and unavailable features. Explain that Hugging Face receives
  the request IP address and can observe when the attempt occurs.
- Keep non-embedding features usable when the user declines or download fails.
- Provide visible download progress, failure state, retry, and a later user-triggered download action.
- After successful installation, initialize embedding features in the current
  session according to the library's read-write or read-only mode. Show ready
  only after initialization succeeds and report initialization failure.
- Hold the account-wide resource right across download and installation.
- If an installed model file fails checksum verification at launch, block
  normal use with an on-screen error that explains the failure. Acquire the
  account-wide model resource right and verify that the installed file still
  fails its checksum under that right before removing it. Report the outcome,
  including when the right is held by another process and removal cannot
  proceed. On the next launch, handle a successfully removed file through the
  ordinary missing-model flow.

## Remaining work

- Replace startup download with a local availability check and a prompt. Add
  the download-prompt switch in Settings.
- Add an on-demand command and status events around the existing verified download path.
- Reuse or deliberately replace the startup-status delivery channel that exists
  when this work begins; do not introduce an independent readiness channel.
- Surface missing, downloading, ready, and download-failed states without
  blocking application startup. Handle an installed-file checksum failure
  through the blocking error and removal path.
- Update the durable embedding-model trust and remote-content fetching
  documentation to describe the new installed-file checksum-failure behavior.
- Test missing models on first and later launches, prompt suppression across
  launches, re-enabling prompts in Settings, explicit download and retry,
  concurrent processes and overlapping attempts in one process, failure,
  same-session initialization, and already-installed models. Verify startup
  with the library-upgrade gate and compatible read-only mode. Verify that the
  prompt setting leaves indexing and search with an installed model usable and
  that no model-host request occurs before the user initiates an attempt.
- Verify that an installed-file checksum failure blocks normal use and removes
  the invalid file, that a concurrent valid replacement is preserved, that
  lock contention or a removal failure is reported, and that relaunch after
  successful removal follows the missing-model flow without starting a
  download, even if another required file in the incomplete set is invalid.

### Verification handoff

Verify [PR #104](https://github.com/reedable/xaga/pull/104) at commit
`b3f831cd1aadcb6cb30aa98c1044969534553e32` on
`compliance__embedding-model--oobe-download-consent`. Use a disposable macOS
login or VM with a desktop session, a compatible populated test Library with an
existing embeddings database, and no production Library, settings, or model
files. Build the branch with `npm run build:alpha -- --bundles app` and launch
the built app in that account. Use only the disposable account's
`~/Library/Application Support/xaga` for the following fixtures.

1. Start with the model directory
   `models/Qdrant--all-MiniLM-L6-v2-onnx` absent and the prompt preference
   unset. Identify the Xaga process's loopback proxy listening port with
   `lsof -a -p <pid> -iTCP -sTCP:LISTEN`. Capture CONNECT requests to that port
   on `lo0` during launch, decline, and relaunch. Confirm browsing works,
   Settings → General shows prompts off, and capture contains no
   `CONNECT huggingface.co:443`. Enable the switch, reopen, and confirm the
   dialog returns. Confirm download and retain the corresponding CONNECT as a
   positive control. Check the ready state and semantic search without restart.
2. With files absent, hold an exclusive advisory lock on the disposable
   account's `settings.json` from another process. Confirm download and verify
   Xaga reports contention without contacting the host. Release the lock and
   verify no attempt starts until Retry is confirmed. Disconnect networking
   before a confirmed attempt, restore connectivity after failure, and verify
   browsing, the failure message, and the requirement to confirm a fresh retry.
3. Repeat the missing-model launch with another Xaga process holding the
   populated test Library's write lock. Open a second app instance with
   `open -na <path-to-Xaga.app>`. Confirm the model prompt waits for
   **Continue read-only**. Confirm download in the read-only instance and verify
   semantic search without Library write access. With all instances closed,
   reopen with the valid model installed and confirm no prompt or model-host
   CONNECT.
4. In the disposable account only, back up the valid model directory. With
   Xaga closed, replace `model.onnx` and `tokenizer.json` with invalid bytes.
   Launch while another process holds the account lock and confirm normal use
   is blocked, the dialog reports contention, and both files remain. Reopen
   after releasing the lock. Confirm the first invalid file is removed and the
   second remains. Reopen again and verify the incomplete set follows the
   missing-model flow without any model-host request before confirmation.
   Restore the valid backup and repeat the invalid-file test with the model
   directory unwritable to the test user. Verify removal failure is reported
   and the file remains. Restore permissions and the backup afterward.

Record the build commit, launch mode, UI outcomes, timestamps and CONNECT
observations, and model directory contents before and after each corruption
case. The local Rust fixtures exercise the valid replacement recheck and
single-process request admission independently of the desktop smoke procedure.

## References

- `crates/xaga-core/src/embeddings/model.rs`
- `src-tauri/src/startup.rs`
- `crates/xaga-core/src/events.rs`
- `src-tauri/src/events.rs`
- `src/platform/events.ts`
- `docs/architecture/security/embedding_model_trust.md`
- `docs/architecture/security/fetching_remote_content.md`
