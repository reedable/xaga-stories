# Compliance: bound resources before native validation

## Summary

Choose an enforcement policy for WebKit image-document navigation before Rust
receives bytes. The existing 8 MiB application limit bounds readback and
validation. It does not cap the first WebKit transfer.

### Evidence and examples

On macOS 27.2.1 (26B131), a 10,487,908-byte PNG produced two requests. The
fixture server wrote the full first response and 20,975,816 body bytes in
total before the loader returned no image payload. Favicon stalls before
headers and after one body byte returned their captured articles at about
five seconds and passed cleanup assertions.

## Requirements

- Test oversized image-document navigation and stalled resource responses through
  the native loader path.
- Measure the bytes, duration, and lifecycle behavior observable before Rust
  validation.
- Preserve captured article content when a resource fails or exceeds a bound.
- Clean up the loader, scoped proxy, and staged files on every failure path.
- Document the observed boundary and the selected policy in the durable remote-
  content documentation.

## Remaining work

- Decide whether image recovery can use a bounded native fetch, whether to
  retain WebKit and reject image documents based on response metadata, or
  whether to accept the observed transfer behavior. A native fetch can enforce
  streamed bytes before decoding but may lose browser-dependent responses.
  A metadata check preserves browser navigation but gives limited coverage
  for responses without trustworthy length information.
- Implement and verify the selected policy, if enforcement is required.
- Resume the full native loader lifecycle suite when desktop validation is
  authorized. Run it from [draft PR #106](https://github.com/reedable/xaga/pull/106)
  at the investigation commit, or at the final enforcement commit if that work
  is included. Use `cargo test -p xaga --test loader_lifecycle_webview --locked`
  on macOS with a desktop session. Record the oversize and stall lines,
  preserved article results, and teardown outcomes.

## References

- [Loader lifecycle](../../xaga/src-tauri/src/article_loader.rs)
- [Resource acquisition](../../xaga/src-tauri/src/article_loader.js)
- [Download consumers](../../xaga/src-tauri/src/loader_download.rs)
- [Validators](../../xaga/src-tauri/src/resource_download.rs)
- [Native tests](../../xaga/src-tauri/tests/resource_download_webview.rs)
- [Remote content policy](../../xaga/docs/architecture/security/fetching_remote_content.md)
