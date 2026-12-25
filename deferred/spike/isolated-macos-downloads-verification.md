# Plan isolated macOS Downloads verification

## Summary

Determine how to provide an isolated macOS test account for bundled Xaga Downloads
verification under independently established undecided and denied access states,
and for desktop startup/library-upgrade smoke checks.

### Evidence and examples

Read on 2026-12-25 from the code and docs at Xaga `fcc0be51`, the host Mac, and
the linked pages. No account was created and no check was run.

Setup options:

| Option                     | Isolation                                                         | Needs                                                                                                                                          | Drawback                                                                            |
| -------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| New account on this Mac    | Separate home folder, Xaga settings, and Downloads decisions      | An administrator to create it, and a person at the screen                                                                                      | Shares the macOS version and `/Applications` with the primary user                  |
| Existing secondary account | Same as a new account                                             | Confirmation of what the account is used for                                                                                                   | Earlier Xaga use or permission choices could undermine the undecided state          |
| macOS VM in UTM            | Strongest. A clean copy could be reused                           | About 60 GB free, by [one guide's estimate](https://computingforgeeks.com/utm-macos-vm-apple-silicon/). UTM is installed; about 21 GB was free | Needs disk cleanup or an external drive                                             |
| Separate Mac               | Complete                                                          | Another Apple silicon Mac                                                                                                                      | Extra hardware to set up                                                            |

Findings that apply to every option:

- **Permission scope:** `tccutil reset` affects only the current account
  [unless run with `sudo`](https://developer.apple.com/documentation/xcode/resetting-access-to-protected-resources-in-macos.md).
- **Bundle identity:** Xaga is ad-hoc signed, so macOS
  [cannot recognize a rebuilt copy as the same app](https://developer.apple.com/forums/thread/795739).
  One unchanged bundle, such as a published DMG, avoids this. Gatekeeper requires
  manual approval of a published build.
- **Test page:** the loader proxy refuses private addresses, and no setting to
  allow them was found. The controlled article probably needs a public HTTPS host
  that can set response headers, with one valid and one invalid favicon, each
  served as a download.
- **Staging:** resource downloads are staged in a system temporary directory, not
  in Downloads (`src-tauri/src/resource_download.rs`). Ordinary use may therefore
  never ask for Downloads access, and the denied state needs a separate trigger.
- **No installed model:** the model is stored per account, so a new account also
  covers that library-upgrade check.

Thoughts, not decisions:

- A new standard account, with no Apple Account signed in, looks like the
  simplest setup that meets the requirements. A VM is worth its cost if these
  checks will be repeated for many releases.
- Check the undecided state first, before Xaga has asked for Downloads. No
  permission reset is then needed.
- To establish the denied state, set Xaga's library to a folder in Downloads, open
  Xaga from Finder, and choose **Don't Allow**. Confirm the denial in System
  Settings, then restore the library setting. This is untested. If no prompt
  appears, the denied state stays unverified until another trigger is found.

## Requirements

- Follow the bundled Downloads procedure in resource persistence verification.
- Preserve the primary user's TCC permissions and account settings. Keep bundle identity stable between
  establishing permission states and running each check.
- Present setup options, access requirements, and trade-offs for the user's decision.
  Complete when the user selects a setup and the subsequent verification is actionable.

## Remaining work

Decisions for the user:

- Which setup to use.
- Where to host the controlled test page.

Then:

- Confirm that the chosen setup can establish the denied state.
- Define the follow-up checks for persistence, retained content, staging cleanup,
  and startup/library-upgrade gates in a `test/` story, including the required
  environment, disposable libraries, and bundle records.

## References

- [Bundled Downloads verification](../../../../xaga/main/docs/development/resource_verification.md#bundled-macos-downloads-authorization-check)
- [Desktop library-upgrade smoke checks](../../../../xaga/main/docs/development/library_upgrade_verification.md)
- [Decision ownership](https://github.com/reedable/reedable/blob/main/docs/principles/decision_ownership.md)
