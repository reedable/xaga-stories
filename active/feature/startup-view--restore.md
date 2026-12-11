# Restore the saved list at startup

## Summary

Open the main shell and restore the last saved view while indexing is enabled and the library index is still initializing. Let users open a saved article directly from a cached row during that wait.

## Sequencing

Part 2 of 3. The implementation branch is stacked on [Cache the last list view per library](startup-view--cache.md) in [PR #160](https://github.com/reedable/xaga/pull/160). Land this before [Offer to update the restored list](../../available/feature/startup-view--update.md).

## Requirements

- Apply this startup restoration only when indexing is enabled and the index is still initializing. Libraries with indexing disabled use their ordinary startup behavior.
- Once the library startup gate permits browsing, show the shell and restore the matching snapshot when present. With no snapshot, show the shell with an initializing list state where the live list is still pending. Avoid a library-wide file scan on this path.
- Clearly identify cached rows as the saved view. Use a compact **Updating…** badge in the sidebar during startup while the live view is pending. Give **Read-only** precedence in the sidebar when both apply and keep the cached-view disclosure in the list.
- Clicking a cached article row reads the current saved article by ID. If the article is missing, show that it is unavailable. Support this in both writable and read-only libraries.
- Keep semantic search, related items, and relevance ranking disabled until embedding startup allows them. Use the existing typed startup events with a subscribe-before-snapshot read in place of readiness polling. Preserve the existing support for the read-only choice, download, and failure paths.
- During embedding startup, keep Topic sorting on **Most recent**, with the sort control disabled and an initializing explanation. When embeddings become available, enable the control without requerying or moving the current Topic list. If embedding startup ends unavailable, retain **Most recent** and explain that relevance ranking is unavailable.
- Verify that indexing-disabled startup skips restoration. With indexing enabled, verify startup with a saved view and without one, simultaneous read-only startup, opening a saved article before semantic readiness, and opening a stale row whose article is missing.

## References

- [Embedding startup status](https://github.com/reedable/xaga/blob/main/docs/architecture/security/embedding_model_trust.md#download-consent-and-startup)
- [Saved article read command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/articles.rs)
- [Sidebar status area](https://github.com/reedable/xaga/blob/main/src/components/sidebar/Sidebar.tsx)
