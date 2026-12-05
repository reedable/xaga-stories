# Isolate article loader capture internals

## Summary

Keep Xaga’s loader identifiers, capture configuration, and capture helpers out
of the publisher’s JavaScript world. Preserve access to the page DOM for
capture and retain the loader’s existing network and session policies.

### Evidence and examples

The native fingerprint probe found that publisher scripts could see
`__LOADER_ID__`, `__LOADER_LABEL__`, `__LOADER_URL__`,
`__xagaCaptureImage`, and `__TAURI_INTERNALS__`. The fixture used a local
HTTP page and two fresh loader data stores. It establishes visibility of
these implementation details, with no measurement of user identification.

## Requirements

- Run the loader’s capture code in an isolated JavaScript world. Publisher
  scripts must be unable to read its private identifiers or configuration,
  or invoke its capture helpers.
- Keep the existing native checks for capture attribution and command
  authorization. Limit bridge access to the commands capture needs and
  document any bridge surface that remains visible in the publisher world.
- Preserve hidden and visible article loading, resource acquisition for
  images and favicons, PDF download routing, cancellation, and diagnostics.
- Preserve the current user agent, viewport behavior, proxy policy,
  WebRTC and speculative-DNS restrictions, and session isolation.

## Remaining work

- Move capture initialization and required native callbacks to the isolated
  world. Verify that scripts in the publisher world cannot read the moved
  data or invoke the moved helpers.
- Run the native loader checks on macOS for article capture and resource
  downloads. Record before and after visibility using controlled fixtures.
- Update durable documentation with the isolation boundary and remaining
  page-visible bridge surface.

## References

- [Loader setup](../../../xaga/main/src-tauri/src/article_loader.rs)
- [Capture script](../../../xaga/main/src-tauri/src/article_loader.js)
- [Native fingerprint probe](../../../xaga/main/src-tauri/tests/fingerprint_webview.rs)
- [Loader command boundary](../../../xaga/main/docs/architecture/security/command_surface.md)
- [Fingerprint baseline](../../../xaga/main/docs/architecture/security/fetching_remote_content.md#loader-fingerprint-exposure)
