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
- While EasyPrivacy is enabled, request a fresh copy from the official
  EasyPrivacy endpoint once the configured interval has elapsed since the
  latest successful installation or update check. Skip scheduled requests
  while EasyPrivacy is disabled.
- When refresh runs and the installed file is missing, ignore saved cadence
  timestamps. If EasyPrivacy is enabled, restore the bundled file through the
  installation operation and start the interval from the successful installation.
- Validate the response and compare its upstream revision with the installed
  revision. Atomically replace the file in place only when the response contains
  a valid newer revision. Record the replacement time after the write succeeds.
- Record a successful check with no newer revision for scheduling purposes and
  keep the installed revision and replacement time. On download, validation, or
  write failure, preserve the installed file and the recorded success times.

## Remaining work

- Add the account-wide Settings value and update state. Initialize the cadence
  from the bundled file's installation time when there is no previous check.
- Coordinate refreshes across Xaga instances. Keep the installed revision and
  persisted times consistent if Xaga exits during an update.
- Verify the minimum interval, longer settings, disabled state, recovery of a
  missing file with a recent saved timestamp, successful replacement, unchanged
  and older revisions, and failed requests and writes.

## References

- [Bundle and install EasyPrivacy data](enhancement__easyprivacy--bundle-and-install.md)
- [Official EasyPrivacy list and refresh interval](https://easylist.to/easylist/easyprivacy.txt)
- [Shared account resources](../../xaga/docs/architecture/single_writer_account_lock.md)
- [Fetching untrusted content](../../xaga/docs/architecture/security/fetching_remote_content.md)
