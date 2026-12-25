# Cap redirects on an article's first page load

## Summary

Apply the `max_redirects` setting to the first page load in the article loader.
The setting currently limits feed requests only. The loader follows redirects
until its deadline.

### Evidence and examples

A temporary probe ran the production loader against local servers on macOS, over
HTTP and HTTPS:

- `on_navigation` ran once for the initial request and once for each main-frame
  redirect, before the redirected request was sent. This included a redirect to a
  PDF and, over HTTP, redirects between `localhost` and `127.0.0.1`.
- With a chain of five redirects and a cap of two, returning `false` from
  `on_navigation` kept the server to the three permitted requests in 20 of 20 runs
  over each scheme.
- After a refusal, the load did not end until the probe destroyed the window.
- `on_navigation` receives only a URL. It also runs for script navigation, page
  refreshes, and iframes, so a count is unambiguous only until the first page
  starts loading. It does not run for image redirects.

Not tested: cross-origin HTTPS redirects, visible loader windows, and navigations
that WebKit upgrades from HTTP to HTTPS.

## Requirements

- The article loader follows at most `max_redirects` redirects before the first
  page starts loading. Zero refuses the first redirect.
- The cap applies to article loads, including visible loader windows and PDF
  responses, and to image-only loads.
- `on_navigation` refuses the redirect over the cap, so its request is not sent.
- Counting stops when the first page starts loading. Later navigations, including
  iframes and links in a visible loader window, are not refused by the cap.
- A refused load ends promptly instead of waiting for the deadline. It closes its
  window, releases its proxy and pending request, and reports that the page
  redirected too many times. Load diagnostics record the reason.
- Each load uses the setting's value when the load starts.
- The label and description in **Settings → Security** and the User Guide say that
  the setting covers feeds and the first page load of an article. They no longer
  say that article windows are excluded.
- `docs/architecture/security/fetching_remote_content.md` records the enforced
  scope and the limits listed under **Out of scope**.
- Native loader tests cover a chain at the cap, a chain over the cap, a cap of
  zero, a redirect to a PDF, a visible window, cross-origin and HTTPS redirects,
  and an iframe and a script navigation after the first page starts loading.

## Out of scope

- Redirects in later navigations, iframes, images, and other subresources.
- Search model downloads, which do not navigate the webview.
- Changes to Wry or Tauri.
- Changing the setting's default of 3 or its range of 0–10.

## References

- [`article_loader.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [`fetch_client.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/fetch_client.rs)
- [`SecuritySettings.tsx`](https://github.com/reedable/xaga/blob/main/src/components/settings/SecuritySettings.tsx)
- [`loader_lifecycle_webview.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/tests/loader_lifecycle_webview.rs)
- [Fetching remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
