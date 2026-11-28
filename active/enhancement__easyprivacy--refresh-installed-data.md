# Refresh installed EasyPrivacy data

## Summary

Keep the shared EasyPrivacy file in Application Support current while
EasyPrivacy is enabled.

## Requirements

- Use the account-wide EasyPrivacy setting and installed revision and timestamp
  from the installation story.
- Let the user set the update interval in Settings. Use EasyPrivacy's officially
  published refresh interval as the default and minimum. The official list
  currently advertises four days. Honor any longer interval the user selects.
- Check for a due refresh only at app launch, without a recurring background
  job. If the configured interval has elapsed since the latest successful
  installation or update check, fetch the full upstream `easyprivacy.txt`
  over HTTPS from `https://easylist.to/easylist/easyprivacy.txt`. Use a Rust
  [`reqwest` fetch client](../../xaga/src-tauri/src/fetch_client.rs) configured
  to route every request and redirect hop through Xaga's local network proxy.
  Redirect hops follow the proxy's [HTTP preference enforcement](../../xaga/docs/architecture/security/fetching_remote_content.md#plaintext-http-enforcement).
  Apply the documented [resource bounds](../../xaga/docs/architecture/security/fetching_remote_content.md#resource-bounds)
  for transfer time and response size. This is the same upstream artifact used
  for the bundled snapshot. Skip launch checks while EasyPrivacy is disabled.
- Read the installed revision from the file. When EasyPrivacy is enabled and
  the file exists, treat the update check as due at launch if metadata is
  absent or records a different revision.
- When refresh runs and the installed file is missing, ignore saved cadence
  timestamps. If EasyPrivacy is enabled, restore the bundled file through the
  installation operation and start the interval from the successful installation.
- Validate the response as an EasyPrivacy list and compare its published
  `Version` with the installed version. For a valid newer version, atomically
  replace the file in place with the downloaded list bytes. Record the upstream
  version, commit, and replacement time after the write succeeds.
- When a successful check finds no newer revision, record the check time for
  the revision read from the installed file. Keep the file and any known
  installation or replacement time for that revision. Use the successful check
  time for subsequent cadence, including when that check repaired missing or
  mismatched metadata. On download, validation, or
  file replacement failure, preserve the installed file and recorded success
  times. If replacement succeeds but recording metadata fails, keep the new
  file and use the revision mismatch to detect the due check at launch.
  A failed due check remains due at the next launch when EasyPrivacy is enabled.

## Remaining work

- Land [Xaga PR #90](https://github.com/reedable/xaga/pull/90), then update
  [Xaga PR #91](https://github.com/reedable/xaga/pull/91) against main and
  complete review and merge.

### Verification handoff

- Use commit `a68e40d` from [PR #91](https://github.com/reedable/xaga/pull/91)
  in an isolated macOS desktop account. Build the app with
  `npm exec tauri -- build --debug --bundles app`.
- Quit Xaga and set the matching revision's `checked_at` in `easyprivacy.json`
  to zero. Launch with EasyPrivacy enabled and verify the saved successful
  check or replacement timestamp advances. Confirm that
  changing the interval or toggling EasyPrivacy in Settings does not trigger a
  fetch. Force a request failure, then relaunch and verify the check retries
  with the installed bytes and previous success timestamps preserved. Disable
  network access for the failed launch, then restore it before retrying. Record
  the list hash, installed revision, and timestamps before failure, after
  failure, and after retry.

## References

- [Bundle and install EasyPrivacy data](enhancement__easyprivacy--bundle-and-install.md)
- [Official EasyPrivacy list and refresh interval](https://easylist.to/easylist/easyprivacy.txt)
- [Fetching untrusted content](../../xaga/docs/architecture/security/fetching_remote_content.md)
