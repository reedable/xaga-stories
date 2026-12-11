# Avoid recurring macOS WebCrypto keychain prompts

## Summary

Disable IndexedDB by default in macOS article loaders to prevent the BBC
WebCrypto keychain request while preserving publisher JavaScript and article
capture. Provide an app-wide opt-in in Privacy Settings.

### Evidence and examples

On macOS 27.2.1 (26B131), loading `https://www.bbc.com/` in Reader with
**Allow publisher JavaScript** on in 0.23.0-rc.1 triggered this prompt:

> Xaga wants to use your confidential information stored in "Xaga WebCrypto Master Key" in your keychain.

After choosing **Always Allow**, refreshing the same URL in 0.23.0-rc.1
saved and read back the page without prompting again. In 0.23.0, refreshing
the same URL with JavaScript on brought back the prompt. With JavaScript off
and a fresh loader, refreshing that URL saved and read back the page without
a prompt. The release candidate also captured the BBC Sport article
`https://bbc.co.uk/sport/formula1/articles/c68082p21rzdo` with JavaScript off.

The two ad-hoc bundles were extracted from GitHub release archives and
passed strict signature verification. Their designated requirements used
different code hashes. The bundles had no quarantine attribute at launch,
and no quarantine attribute was removed. The keychain prompt appeared during
page load. The test used a scratch library and the current login keychain.
The user previously observed the prompt recurring across local ad-hoc
rebuilds and downloaded release upgrades.

Copies of the same two builds passed strict verification with one temporary
self-signed identity and an identical designated requirement binding
`app.xaga` to that certificate. With publisher JavaScript on, the user chose
**Always Allow** in the signed release candidate. The signed final release
prompted at a different bundle path. The release candidate then refreshed
successfully at its original path without prompting, confirming that the
approval persisted. Replacing the release candidate at that same path
with the signed final release let the final release capture, save, and read
back the BBC homepage without prompting (diagnostic `1a26303d9cf-2`). This
experiment used the current login keychain and did not test Developer ID.

The BBC homepage loads a [Permutive script](https://cdn.permutive.app/e488cdb0-e7cb-4d91-9648-60d437d8e491-web.js)
that passes a WebCrypto `CryptoKey` to `IDBObjectStore.put`. The standalone
macOS WebKit test observed two native `serializeAndWrapCryptoKey` calls with
the script loaded and zero when that script was blocked. The homepage
rendered in both runs.

In the same standalone harness, disabling WebKit’s private
`IndexedDBAPIEnabled` feature before constructing the webview removed
`indexedDB` and `IDBObjectStore`. The homepage rendered with publisher
JavaScript enabled and generated zero master-key requests. Hiding the same
JavaScript names with an injected script left both requests intact. The
native feature disables IndexedDB reads and writes for the entire webview.

In a bundled Xaga 0.24.0-dev test build on macOS 27.2.1 (26B131), the
IndexedDB-enabled control exposed both IndexedDB APIs in the page and hit
WebKit’s `serializeAndWrapCryptoKey` breakpoint before displaying the
keychain prompt. With the native feature disabled before constructing the
article loader, the page reported both APIs as unavailable. The initial
load and refresh captured, saved, and read back the BBC page (diagnostics
`1a2632164d2-1` and `1a26321d9a6-3`). The same breakpoints for wrapping
and unwrapping keys recorded zero hits, and no prompt appeared. Publisher
JavaScript was enabled in both runs. The page probe did not independently
confirm a specific publisher script executing during the disabled run.
After restarting the test build, Reader reopened and rendered the saved
BBC capture (diagnostic `1a26322aab0-2`).

## Requirements

- Disable and verify IndexedDB in WebKit before creating a macOS article
  loader by default. Provide an app-wide opt-in that applies to new loaders
  independently of publisher JavaScript and persistent website sessions.
- If WebKit cannot verify the required restriction, stop the affected load
  and explain the privacy setting failure.
- Load and refresh `https://www.bbc.com/` in Reader using a scratch library.
  Verify a fresh capture, save, and readback. Observe zero WebCrypto master-key
  requests and no keychain prompt. Run an otherwise equivalent control with
  IndexedDB enabled that reproduces the master-key request. A keychain approval
  already recorded for the build can suppress the prompt in the control.
- Verify from the page that IndexedDB is unavailable in the test loader and
  that publisher JavaScript executes. Keep the loader’s existing isolation,
  proxy, and capture policies in place.

- Update the durable remote-content architecture documentation and the User
  Guide’s Privacy section. Explain how publisher scripts can use IndexedDB
  to store identifiers and activity, and how scripts can use retained data
  to recognize users or link visits. Cover the lifetime of that data in
  ephemeral loaders and persistent website sessions. Explain why WebKit’s
  request to use Xaga’s WebCrypto master key can occur during a site’s
  IndexedDB write. Document the behavior and scope of the policy Xaga ships.

- In Privacy Settings, explain the shipped IndexedDB default, who can enable
  it, and when a change takes effect. Explain that turning publisher
  JavaScript off prevents publisher scripts from using IndexedDB in newly
  opened loaders and leaves previously stored website data in place. Explain
  how **Keep website sessions** affects whether IndexedDB data can survive
  later visits. Before enabling IndexedDB, tell the user that sites can
  store identifiers that link visits and that storing a WebCrypto key can
  trigger a macOS keychain prompt.

## Remaining work

- Verify publisher-script execution with the final loader policy using a
  page whose script produces a distinct observable result.
- Verify the production default and the app-wide opt-in with the BBC
  reproduction. Packaging and signing changes are outside this scope.

## References

- [Xaga’s native loader configuration](../../../../xaga/main/src-tauri/src/webview_policy.rs)
- [Tauri configuration handoff](../../../../xaga/main/src-tauri/src/article_loader.rs)
- [Publisher JavaScript policy](../../../../xaga/main/docs/architecture/security/handling_remote_content.md#publisher-javascript)
- [WebKit preferences](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml)
- [WebKit key serialization](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/WebPageProxy.cpp#L18281-L18324)
- [Loader storage and network policy](../../../../xaga/main/docs/architecture/security/fetching_remote_content.md)
- [User Guide](../../../../xaga/main/docs/user_guide.md)
