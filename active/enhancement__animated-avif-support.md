# Improvement: animated AVIF support

## Summary

Verify animated AVIF (`avis`) playback in the bundled macOS reader, including
offline reopening.

## Requirements

- Accept valid animated AVIF for favicon and image-recovery consumers through
  native downloads and image-document callbacks.
- Preserve original animation bytes for recovered images, persist them locally,
  and animate them in the bundled reader without remote requests. Keep favicon
  transformations separate from validation.
- Reject malformed, truncated, and oversized inputs without committing unusable
  references or overwriting existing content. Preserve support for still AVIF
  and other image formats.

## Remaining work

### Verification handoff

Verify commit `e2d253ada3e13f7caeb8df9939aef1feaf26ac0c` on the published Xaga
branch `enhancement__animated-avif-support`. This requires a macOS desktop,
the normal Rust/frontend build dependencies including CMake and Protocol Buffers,
and an available embedding model for normal library startup. Automated native
acquisition checks and Chromium playback do not establish bundled-reader playback.

1. Check out the commit, install frontend dependencies with `npm ci`, and run:

   ```sh
   XAGA_PERSISTED_IMAGE=avif XAGA_KEEP_AVIF_FIXTURE=1 cargo test -p xaga --test persisted_resources_webview --locked
   npm run build:alpha -- --bundles app
   ```

2. Record the `AVIF fixture library:` path printed by the passing native test.
   Launch `target/release/bundle/macos/Xaga.app`, use **Switch library** in
   Settings to open that disposable library, and wait for startup recovery.
3. Open **Article** in All items. Verify alternating red and blue frames in
   both Summary and Reader. Record the app version, commit, macOS version,
   library path, and observed animation in each view.
4. Quit the app, disconnect networking, relaunch the same bundle, and reopen
   the article in both views. Verify animation still plays from local bytes.
   Record pass/fail and any missing image or unexpected network dependency.

Keep the story active until these checks pass and the completion gate is met.

## References

- [Image validation](../../xaga/src-tauri/src/resource_download.rs)
- [Download consumers](../../xaga/src-tauri/src/loader_download.rs)
- [Image-document acquisition](../../xaga/src-tauri/src/article_loader.js)
- [Article commands](../../xaga/src-tauri/src/commands/articles.rs)
