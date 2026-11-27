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

- Fetch and record the initial snapshot. Configure the app bundle to include
  the file and its license notices.
- Reuse the same installation operation at startup, when enabling in Settings,
  and for missing-file recovery in the refresh story.
- Verify that the bundled file matches the recorded SHA-256 and includes the
  license notices. Verify that first launch and enabling in Settings install
  matching bytes and record the installation time when the file is missing,
  and that launch while disabled skips installation. Verify that reinstalling
  Xaga and switching libraries both reuse the existing file and timestamp.

## References

- [Official EasyPrivacy download](https://easylist.to/easylist/easyprivacy.txt)
- [EasyList licensing](https://easylist.to/pages/licence.html)
- [Xaga license](../../xaga/LICENSE)
- [Application bundle configuration](../../xaga/src-tauri/tauri.conf.json)
- [Shared account resources](../../xaga/docs/architecture/single_writer_account_lock.md)
- [Crash consistency](../../xaga/docs/architecture/crash_consistency.md)
