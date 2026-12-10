# Avoid recurring macOS WebCrypto keychain prompts

## Summary

Xaga has shown a recurring WebCrypto keychain prompt across local macOS
rebuilds. The bundle configuration selects ad-hoc signing, and the
[release workflow](../../../../xaga/main/docs/development/release_cycle.md#distribution-boundary)
verifies the signature for bundle integrity.

### Evidence and examples

Loading `bbc.com` in Xaga showed this prompt:

> Xaga wants to use your confidential information stored in "Xaga WebCrypto Master Key" in your keychain.

The prompt recurred across local ad-hoc rebuilds after choosing **Always Allow**.
Loading `bbc.com` also reproduced the prompt in the current downloaded build.
After choosing **Always Allow**, revisiting `bbc.com` in that same installed
build did not prompt again.
The prompt returned on `bbc.com` after every upgrade to a newer downloaded
release that the user tried.

## Requirements

- Verify the selected approach against the `bbc.com` reproduction and confirm
  that Xaga can still capture the article in the tested configuration.

## Remaining work

- Use `bbc.com` to reproduce the prompt. Record the exact URL, prompt text,
  macOS version, relevant loader settings, and steps. If needed, use a minimal
  page that stores a WebCrypto `CryptoKey` in IndexedDB through the same loader.
- Capture a repeatable baseline across the affected ad-hoc builds. For
  downloaded builds, record whether quarantine was removed before launch.
  Distinguish the page-load keychain prompt from any Gatekeeper warning at
  launch.
- Compare the following alternatives before selecting one.

### Use the existing publisher JavaScript control

- Test `bbc.com` in newly opened loaders with **Allow publisher JavaScript**
  off and on. Record whether the keychain prompt appears and whether article
  capture succeeds in each state. This uses the existing control and requires
  no Apple Developer Program membership.
- If selected, update the user guide, training, and Privacy Settings copy.
  Explain when publisher scripts can trigger the WebCrypto keychain prompt,
  how to turn the setting off and reopen the loader, and that some pages need
  publisher JavaScript to render their article content.

### Use a stable signing identity

- Test two successive local bundles signed with the same self-signed identity.
  Choose **Always Allow** on the first build and load `bbc.com` on the second.
  Verify the designated requirement and whether the second build asks again.
- If selected, decide whether to apply stable signing to local builds, public
  releases, or both. Public Developer ID signing and notarization require
  Apple Developer Program membership and release credentials. Keep keys and
  machine-specific identity names out of the repository. Configure identity
  selection, fail when a required release identity is unavailable, and document
  the signing and verification commands.

## References

- [macOS bundle configuration](../../../../xaga/main/src-tauri/tauri.conf.json)
- [Current release verification and installation](../../../../xaga/main/docs/installation.md#recommended-verify-and-open-from-terminal)
- [Publisher JavaScript policy](../../../../xaga/main/docs/architecture/security/handling_remote_content.md#publisher-javascript)
- [User guide](../../../../xaga/main/docs/user_guide.md)
- [Training lessons](../../../../xaga/main/docs/training/lessons.js)
- [Privacy Settings copy](../../../../xaga/main/src/components/settings/PrivacySettings.tsx)
