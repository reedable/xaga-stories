# Compliance: consolidate model downloads into the article loader

## Summary

Move embedding model downloads to the article loader's WebKit downloader.
From Hugging Face's perspective, a browser downloading a model file is ordinary
behavior. A browser-like request signature may make Xaga less distinguishable
than its current reqwest requests. The pinned revision, requested files, and
request order can still distinguish the download. Verify what the model host
sees on the initial request and redirects.

Reuse the loader's download lifecycle for model validation and visible
failures in the desktop app. Retire the CLI model download command. Atom polling
continues to use reqwest because repeated feed requests with a WebKit
signature could make Xaga stand out to feed publishers.

## Requirements

- Acquire all model files through the loader's downloader and existing network
  policy, isolation, staging, timeout, and cleanup mechanisms.
- Apply the existing model downloader's destination policy to the initial
  request and each redirect before connecting. Keep model responses, including
  renderable files and error responses, out of the page renderer.
- Remove `xaga-cli embeddings download-model` and its `--no-proxy` option.
  Preserve the other CLI embedding commands and their use of installed models.
- Supply a model validator using the pinned revision and per-file SHA-256 manifest.
  Preserve per-file size limits, account-wide locking, and atomic installation of
  the complete validated file set. Failed attempts must not install partial or
  unverified models or replace an existing usable installation.
- Surface download, timeout, validation, installation, and embedding-service startup
  failures to the user. Distinguish downloading, validating, installing, ready,
  failed, and unavailable due to lock contention.
- Start after the model-download consent workflow lands. Preserve its explicit
  download and retry actions, local availability checks, and same-session
  initialization in read-write and compatible read-only modes. Recheck model
  presence and acquire the account-wide right before each attempt.

## Remaining work

- Add a model consumer and completion path to `LoaderDownloads`, which currently
  dispatches only image, icon, and PDF consumers. Extend the Wry response-policy
  override for model requests, including renderable JSON companion files; select
  validation from the native request purpose and manifest, not the response name.
  Update Xaga's Wry pin to include the required policy and download API changes.
- Add a model checksum validator using `ByteValidator::validate_file` and return
  the accepted `StagedFile` owner to the model installer. Keep checksum reads
  incremental and retain staging ownership until installation or cancellation.
- Enforce the existing 256 MiB per-file limit on received content during
  transfer, including when the response length is missing or inaccurate.
  The existing staged-file monitor samples file size and can observe an
  overrun after bytes have been written. Establish an enforcement path that
  bounds staged bytes before relying on it for model files. The public
  `WKDownloadDelegate` API provides a destination URL and cancellation, not
  interception before each write. A bounded temporary disk-image volume can
  enforce a filesystem limit but adds image creation, mounting, and cleanup;
  native WebKit compatibility and crash recovery need verification before using
  that approach. Choose the enforcement mechanism before replacing the current
  model transfer. Verify cancellation and cleanup when the limit is exceeded.
- Replace the app's model client and connect completion to atomic model-set
  installation and embedding-service startup. Choose a model-appropriate deadline
  using the loader timeout mechanism; the article deadline is not a model-download
  budget. Release staging and the account lease on failure or cancellation.
- Connect loader diagnostics and completion errors to model status through
  `DomainEvent` → the shared Tauri event handler → platform events and UI. Existing loader
  diagnostics do not automatically provide model readiness, installation errors,
  service-start errors, or a retry control.
- Reuse or deliberately replace the startup-status delivery channel that exists
  when this work begins; do not add a parallel readiness channel when the richer
  status model reaches the frontend.
- Feed live byte counts into the consent workflow's existing progress UI.
  `WKDownload` exposes progress and a redirect decision delegate. The current
  Wry and Tauri download callbacks expose request and completion only. Bridge
  the needed native information to model status events via the runtime or a
  native Xaga adapter. Expose bytes received and total when known and show
  indeterminate progress when the total is unavailable. Keep validation and
  installation status distinct from transfer completion.
- Verify successful multi-file installation, checksum rejection, interrupted and
  timed-out downloads, size-limit rejection, lock contention, retry, and service
  startup failure. Check progress and error visibility, staging cleanup, and
  preservation of an existing installation. Verify redirect destination
  enforcement and that model responses never enter the renderer. Verify that the CLI no longer
  accepts the download command and that the desktop model download uses WebKit.
  Update durable model and fetching documentation.

## References

- [Model acquisition and manifest](../../xaga/crates/xaga-core/src/embeddings/model.rs)
- [App startup](../../xaga/src-tauri/src/startup.rs)
- [CLI model commands](../../xaga/crates/xaga-cli/src/cmd/embeddings.rs)
- [Loader download consumers](../../xaga/src-tauri/src/loader_download.rs)
- [Injectable validation and staging](../../xaga/src-tauri/src/resource_download.rs)
- [Article loader lifecycle](../../xaga/src-tauri/src/article_loader.rs)
- [WebKit download destination requirements](<https://developer.apple.com/documentation/webkit/wkdownloaddelegate/download(_:decidedestinationusing:suggestedfilename:completionhandler:)>)
- [Wry navigation policy](https://github.com/reedable/wry/blob/343436e2f856f941fb311cde9299fbc95a372901/src/wkwebview/navigation.rs)
- [Domain events](../../xaga/crates/xaga-core/src/events.rs)
- [Shared Tauri event handler](../../xaga/src-tauri/src/events.rs)
- [Platform events](../../xaga/src/platform/events.ts)
- [Model trust](../../xaga/docs/architecture/security/embedding_model_trust.md)
- [Remote content policy](../../xaga/docs/architecture/security/fetching_remote_content.md)
- [Model download consent and startup](../../xaga/docs/architecture/security/embedding_model_trust.md#download-consent-and-startup)
