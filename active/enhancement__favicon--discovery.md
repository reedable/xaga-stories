# Complete favicon discovery

## Summary

The loader selects one `rel="icon"` URL and falls back to `/favicon.ico`. It cannot try another candidate when acquisition fails. Use macOS Safari tabs
as the reference for candidate selection and fallback.

## Requirements

- Match observable macOS Safari tab icon selection where supported by Xaga’s
  isolated loader and validator. Use Safari tabs as the reference surface.
- Resolve relative page-declared links against the document base URL and
  relative manifest icon URLs against the manifest URL. Verify which origin
  Safari uses for the conventional `/favicon.ico` request when the page
  declares a cross-origin base URL. Apply the loader’s destination policy
  to every resolved URL.
- Try the next candidate when a candidate cannot be fetched or validated.
- Prefer an appropriate display size without stretching nonsquare images.
- Keep acquisition in the isolated loader and render only persisted local bytes in the main window.
- Preserve an article's existing favicon when every candidate fails.

## Remaining work

Start with the Safari investigation below. Its observations determine which
candidate sources the implementation needs to support.

- Before choosing the order, use controlled pages in macOS Safari with fresh
  hostnames to avoid cached icons. Serve distinct icons for each source and
  record both the icon shown in the tab and the requests received. Cover
  declared icons, touch icons, manifest icons, and `/favicon.ico` alone and
  in competition. Test missing and invalid candidates, equal-size candidates,
  multi-size declarations, `sizes="any"`, and a cross-origin base URL. Record
  the Safari version and observed behavior.
- Implement the observed precedence and size preferences within the loader’s
  existing network, validation, and acquisition limits. If Safari tabs do not
  use a candidate source in the controlled cases, omit that source from tab
  matching. Document any difference required by Xaga’s loader or validator.
- Pass multiple candidates through the loader so acquisition can continue after a fetch or validation failure.
- Verify candidate ordering, relative page and manifest URLs, an icon found
  only in a manifest if Safari tabs use it, fallback after a failed icon, a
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
