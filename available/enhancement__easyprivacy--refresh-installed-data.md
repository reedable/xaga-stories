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

- Add the account-wide Settings value and update state. Initialize the cadence
  from the bundled file's installation time when there is no previous check.
- Coordinate refreshes across Xaga instances through the existing
  [account lock](../../xaga/docs/architecture/single_writer_account_lock.md#who-takes-it).
  Follow the [crash consistency policy](../../xaga/docs/architecture/crash_consistency.md)
  for the installed file and persisted metadata.
- Verify that checks run only at launch. Cover the minimum interval, longer
  settings, disabled state, a due check for an installed file with absent or
  mismatched metadata, cadence after that check finds no newer revision,
  recovery of a missing file with a recent saved timestamp,
  successful replacement, unchanged and older revisions, and retry at the next
  enabled launch after a failed request or write.

## References

- [Bundle and install EasyPrivacy data](enhancement__easyprivacy--bundle-and-install.md)
- [Official EasyPrivacy list and refresh interval](https://easylist.to/easylist/easyprivacy.txt)
- [Fetching untrusted content](../../xaga/docs/architecture/security/fetching_remote_content.md)
