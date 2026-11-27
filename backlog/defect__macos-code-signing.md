# Configure stable macOS code signing

## Summary

Xaga has shown a recurring WebCrypto keychain prompt across local macOS
rebuilds. The bundle configuration selects ad-hoc signing, and the
[release workflow](../../xaga/docs/development/release_cycle.md#distribution-boundary)
verifies the signature for bundle integrity.

### Evidence and examples

Loading `bbc.com` in Xaga showed this prompt:

> Xaga wants to use your confidential information stored in "Xaga WebCrypto Master Key" in your keychain.

The prompt recurred across local ad-hoc rebuilds after choosing **Always Allow**.
Current reproduction remains unverified.

## Requirements

- Use a stable signing identity for macOS bundles that share persistent WebKit data.
- Keep private keys and machine-specific identity names out of the repository.
- If builds are distributed to other Macs, satisfy the applicable Developer ID, hardened-runtime, notarization, and release-verification requirements.
- Verify the signed bundle's designated requirement and behavior rather than assuming configuration implies a stable identity.

## Remaining work

- Try the original `bbc.com` example in Xaga. Record the exact URL, prompt
  text, macOS version, relevant loader settings, and steps if it reproduces.
  If the site no longer triggers the prompt, use a minimal page that stores a
  WebCrypto `CryptoKey` in IndexedDB through the same loader.
- Load the same page in two successive ad-hoc builds and record whether the
  prompt recurs. For downloaded builds, record whether quarantine was removed
  before launch. Distinguish the page-load keychain prompt from any Gatekeeper
  warning at launch.
- Decide whether stable identity applies to local development bundles, the existing public release workflow, or both.
- Provision the corresponding self-signed or Apple-issued identity outside the repository.
- Configure the build environment to select the identity and fail when a required release identity is unavailable.
- Build and install two successive bundles with the selected stable identity.
  Load the same page in both and verify that the second build accesses the
  WebCrypto key without asking for authorization again.
- Document the release signing and verification commands without recording secrets or a developer-specific certificate name.

## References

- [macOS bundle configuration](../../xaga/src-tauri/tauri.conf.json)
- [Current release verification and installation](../../xaga/docs/installation.md#recommended-verify-and-open-from-terminal)
