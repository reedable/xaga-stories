# Bundle and install EasyPrivacy data

## Summary

Ship EasyPrivacy with Xaga and install one copy in Application Support for all
libraries used by the same macOS user.

## Requirements

- Download the upstream `easyprivacy.txt` directly from the official EasyList
  endpoint. Keep the exact downloaded file in Xaga and record its source URL,
  upstream version and commit, and SHA-256 checksum.
- Bundle the stored snapshot as a resource inside `Xaga.app` at build time.
  Builds use the pinned bytes without contacting EasyList or npm for the list.
- Distribute the file under CC BY-SA with EasyList attribution, the source
  revision, the license notice, and a description of any changes. Explicitly
  exclude this resource from Xaga's proprietary license restrictions.
- Add an account-wide EasyPrivacy setting in Settings. Default to enabled and
  persist the user's choice across launches and libraries through the existing
  [settings write path](../../xaga/docs/architecture/single_writer_account_lock.md#writing-settingsjson-the-rotation-protocol).
- On launch with EasyPrivacy enabled, or when enabling it in Settings, install
  the bundled file if it is missing. Atomically copy it to
  `~/Library/Application Support/xaga/`, then record its revision and
  installation time. Complete installation before a Settings enable takes
  effect. Installation uses the bundled copy without a network request or a
  selected library.
- Reuse an existing file on launch, including after reinstalling Xaga with
  Application Support intact. Reuse its recorded installation or replacement
  time when available. The [launch refresh check](enhancement__easyprivacy--refresh-installed-data.md#requirements)
  handles missing metadata. Skip installation while EasyPrivacy is disabled.
- Applying the rules to article loading is separate work.

## Remaining work

- Complete review and merge [Xaga PR #90](https://github.com/reedable/xaga/pull/90).

### Verification handoff

- Use commit `46140ff` from [PR #90](https://github.com/reedable/xaga/pull/90)
  in an isolated macOS desktop account. Build the app with
  `npm exec tauri -- build --debug --bundles app`.
- Launch the packaged app with no installed list
  and verify that it installs the bundled bytes and writes revision and timestamp
  metadata. Disable EasyPrivacy, remove the test account's installed list, and
  relaunch. Verify that the file stays absent until enabling EasyPrivacy in
  Settings. Reinstall the app and switch libraries, then compare the list hash
  and timestamp to confirm they were preserved. Record the hash, list revision,
  and timestamps before and after each step.

## References

- [Official EasyPrivacy download](https://easylist.to/easylist/easyprivacy.txt)
- [EasyList licensing](https://easylist.to/pages/licence.html)
- [Xaga license](../../xaga/LICENSE)
- [Application bundle configuration](../../xaga/src-tauri/tauri.conf.json)
- [Shared account resources](../../xaga/docs/architecture/single_writer_account_lock.md)
- [Crash consistency](../../xaga/docs/architecture/crash_consistency.md)
