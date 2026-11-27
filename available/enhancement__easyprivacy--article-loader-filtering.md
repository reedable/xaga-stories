# Apply EasyPrivacy in the article loader

## Summary

Use the shared EasyPrivacy file in Application Support to block tracking
requests during remote article loading on macOS.

## Requirements

- For each new article load, use the account-wide EasyPrivacy setting. When
  enabled, apply rules derived from the installed revision before the first
  navigation. When disabled, load with the existing policies.
- If enabled rules cannot be prepared, use the loader's existing
  [webview setup failure path](../../xaga/src-tauri/src/article_loader.rs#L378-L396)
  and report the failure before navigation, as with the
  [WebKit image policy](../../xaga/src-tauri/src/loader_image_policy.rs).
- Apply EasyPrivacy to the initial article navigation, page subresources,
  [favicon acquisition](../../xaga/docs/architecture/security/fetching_remote_content.md#native-resource-downloads),
  and [direct image recovery](../../xaga/docs/architecture/security/fetching_remote_content.md#direct-content-image-recovery),
  including redirects on each path.
- Preserve the loader's [network and isolation policies](../../xaga/docs/architecture/security/fetching_remote_content.md#additional-loader-protections)
  and [image policy](../../xaga/src-tauri/src/loader_image_policy.rs) in both states.
  Preserve article extraction and saved content. Exclude cosmetic filtering and
  scriptlet injection.
- Associate compiled rules with the installed revision. Use a successfully
  refreshed revision for new loads and keep in-flight loads on the revision
  they started with.
- Preserve applicable upstream exceptions for the blocking rules included.
  Omit a blocking rule if its applicable exceptions cannot be preserved.
  Document supported syntax and any omitted coverage.

## Remaining work

- Use the existing WebKit image policy as the integration point for compiling
  and attaching a separate EasyPrivacy content rule list. Reuse compiled rules
  for the same revision.
- Verify request arrival with EasyPrivacy on and off using the
  [native loader verification harness](../../xaga/docs/architecture/security/fetching_remote_content.md#native-loader-lifecycle-verification).
  Cover matching requests and redirects on each loader path, legitimate
  same-host requests, upstream exceptions, the image policy, and article
  capture. Verify that preparation failure prevents navigation, that
  a refresh affects new loads, and that disabling skips rule installation.

## References

- [EasyPrivacy WebKit findings](../ideas/easyprivacy-webkit-findings.md)
- [Bundle and install EasyPrivacy data](enhancement__easyprivacy--bundle-and-install.md)
- [Refresh installed EasyPrivacy data](enhancement__easyprivacy--refresh-installed-data.md)
- [Loader image policy](../../xaga/src-tauri/src/loader_image_policy.rs)
- [Article loader](../../xaga/src-tauri/src/article_loader.rs)
- [Fetching untrusted content](../../xaga/docs/architecture/security/fetching_remote_content.md)
