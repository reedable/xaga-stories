# Bundle and install EasyPrivacy data

## Summary

Ship EasyPrivacy with Xaga and install one copy in Application Support for all
libraries used by the same macOS user.

## Requirements

- Include a pinned EasyPrivacy data file as a resource inside `Xaga.app` at
  build time.
- Distribute the file under CC BY-SA with EasyList attribution, the source
  revision, the license notice, and a description of any changes. Explicitly
  exclude this resource from Xaga's proprietary license restrictions.
- Add an account-wide EasyPrivacy setting in Settings. Default to enabled and
  persist the user's choice across launches and libraries.
- When EasyPrivacy is enabled and the installed file is missing, atomically
  copy the bundled file to `~/Library/Application Support/xaga/`. After the
  copy succeeds, record its revision and the date and time of installation.
  A fresh first launch performs this installation without a network request
  or a selected library.
- Reuse an existing file and its recorded installation or replacement time
  on launch, including after reinstalling Xaga with Application Support
  intact. Skip installation while EasyPrivacy is disabled.
- Applying the rules to article loading is separate work.

## Remaining work

- Pin the input and record its checksum. Add the file and accompanying license
  notices to the app bundle.
- Wire the Settings control and saved choice to the startup installation check.
  Make the installation operation available to the refresh story for recovery
  when the file is missing.
- Verify that the built app includes the file and notices, that first launch
  installs matching bytes and records the installation time, and that a
  disabled setting skips installation. Verify that reinstalling Xaga and
  switching libraries both reuse the existing file and timestamp.

## References

- [EasyList licensing](https://easylist.to/pages/licence.html)
- [Xaga license](../../xaga/LICENSE)
- [Application bundle configuration](../../xaga/src-tauri/tauri.conf.json)
- [Shared account resources](../../xaga/docs/architecture/single_writer_account_lock.md)
