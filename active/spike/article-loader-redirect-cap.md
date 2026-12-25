# Spike: article-loader redirect cap

## Summary

Determine whether and where Xaga can enforce `max_redirects` on requests handled
by the WebKit article loader. The loader currently has a total deadline and
per-destination proxy validation, but no redirect-count limit.

### Evidence and examples

The article loader sets a total deadline (`src-tauri/src/article_loader.rs:164`)
and registers an `on_navigation` callback (`article_loader.rs:478`).
`max_redirects` is a setting (`src-tauri/src/fetch_client.rs:19`,
`src-tauri/src/startup.rs:467`); `article_loader.rs` does not reference it.

## Requirements

The investigation must use the production loader configuration and controlled
redirect endpoints. It must distinguish the initial navigation, server redirects,
user or script navigation, and subresource requests. Proxy observations alone do
not establish redirect count, especially for HTTPS tunnels and reused connections.

## Remaining work

- Test HTTP and HTTPS main-frame redirect chains, both same-origin and
  cross-origin, and record whether `on_navigation` fires once for every server
  redirect before the request proceeds.
- Determine which redirect classes are visible through current Tauri/Wry hooks,
  including response-to-download navigation, and whether a Wry extension would
  expose any missing main-frame events.
- Prototype a Wry callback for
  `webView:didReceiveServerRedirectForProvisionalNavigation:` that only reports
  the redirect. Xaga counts redirects and stops the load or destroys the webview
  when the count exceeds the cap. Record whether the callback fires once per
  main-frame redirect, whether Xaga can attach a handler before the first
  redirect without patching Tauri, and whether the request over the cap is sent
  before the load stops. Keep the Wry prototype local.
- Establish whether subresource redirect chains can be observed and refused. If
  they cannot, separate that limitation from enforceable main-frame behavior.
- Present the enforceable scopes and their tradeoffs for a user decision. The
  result must be sufficient to replace this spike with a concrete implementation
  task or to retain deadline-only handling with a documented limit.

## References

- `src-tauri/src/article_loader.rs`
- [Wry navigation policy](https://github.com/reedable/wry/blob/343436e2f856f941fb311cde9299fbc95a372901/src/wkwebview/navigation.rs)
- `crates/xaga-core/src/network_proxy.rs`
- `docs/architecture/security/fetching_remote_content.md`
