# Complete favicon discovery

## Summary

The loader selects one `rel="icon"` URL and falls back to `/favicon.ico`. It does not consider touch or manifest icons and cannot try another candidate when acquisition fails.

## Requirements

- Use a deterministic candidate order covering declared icons, touch icons,
  icons from the page’s web manifest, and `/favicon.ico`.
- Resolve relative page-declared links against the document base URL.
  Resolve relative manifest icon URLs against the manifest URL.
- Try the next candidate when a candidate cannot be fetched or validated.
- Prefer an appropriate display size without stretching nonsquare images.
- Keep acquisition in the isolated loader and render only persisted local bytes in the main window.
- Preserve an article's existing favicon when every candidate fails.

## Remaining work

- Replace the current exact `32x32`, then `16x16` preference with ordered candidate discovery covering the required icon sources and size forms.
- Add touch-icon and web-manifest discovery under the existing loader network
  policy. Bound manifest reads and candidate attempts within the loader’s
  acquisition limits. A failed or invalid manifest must allow fallback.
- Pass multiple candidates through the loader so acquisition can continue after a fetch or validation failure.
- Verify candidate ordering, relative page and manifest URLs, an icon found
  only in a manifest, fallback after an invalid manifest or failed icon, a
  changed favicon URL, read-only display, and late loader callbacks.
- Verify the discovery and fallback behavior in the native webviews on macOS.

## References

- `src-tauri/src/article_loader.js`
- `src-tauri/src/commands/articles.rs`
- `src-tauri/src/commands/loader_capture.rs`
- `src-tauri/src/loader_download.rs`
- `crates/xaga-core/src/persistence/articles.rs`
- `crates/xaga-core/src/persistence/images.rs`
- `docs/architecture/security/fetching_remote_content.md`
- `docs/architecture/security/handling_persisted_content.md`
