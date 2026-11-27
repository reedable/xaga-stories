# Apply EasyPrivacy in the article loader

## Summary

Use the shared EasyPrivacy file in Application Support to block tracking
requests during remote article loading on macOS.

## Requirements

- For each new article load, use the account-wide EasyPrivacy setting. When
  enabled, apply rules derived from the installed revision before the first
  navigation. When disabled, load with the existing policies.
- Preserve the loader's network, isolation, and image policies in both states.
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
- Decide which navigations to filter, including the requested article and its
  redirects, favicon acquisition, and image recovery. Decide what the loader
  does if it cannot prepare the rules while EasyPrivacy is enabled.
- Verify request arrival with EasyPrivacy on and off using the native loader.
  Cover matching requests, redirects, legitimate same-host requests, upstream
  exceptions, the image policy, favicon acquisition, image recovery, and
  article capture. Verify that a refresh
  affects new loads and that a disabled setting skips rule installation.

## References

- [EasyPrivacy WebKit findings](../ideas/easyprivacy-webkit-findings.md)

- [Bundle and install EasyPrivacy data](enhancement__easyprivacy--bundle-and-install.md)
- [Refresh installed EasyPrivacy data](enhancement__easyprivacy--refresh-installed-data.md)
- [Loader image policy](../../xaga/src-tauri/src/loader_image_policy.rs)
- [Article loader](../../xaga/src-tauri/src/article_loader.rs)
- [Fetching untrusted content](../../xaga/docs/architecture/security/fetching_remote_content.md)
