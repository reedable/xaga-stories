# Use the saved site icon and refresh it after the article loads

## Summary

Every hidden article load requests the site icon, even when the library already has it,
and the article waits for that request. Use the saved icon at once, and request an icon
only when the library has none or its copy is more than 30 days old. Make that request
after the article is saved.

### Evidence and examples

- After capturing a page, `receive_html` navigates the loader window to the icon's address
  without checking `metadata/favicons/`. Several declared icons are requested one after
  another in separate windows, also before the article is processed.
- In a load recorded on 2026-12-31, the article waited 267 ms for its icon. The page had no
  article, so the icon was then discarded.
- An icon that does not respond delays the article until the load timeout.
- When the icon request fails, a new article is saved without an icon, even if the library
  has a copy from the same address.
- A successful request already rewrites the icon's file, even with the same bytes. The
  file's modification date therefore records the last successful request, and the library
  format does not change.

## Development style

**Agentic.** The tests measure the requests, the saved files, and the displayed icon.

## Requirements

- A load never waits for an icon request. The article is processed, saved, and displayed
  first.
- The icon is chosen from the page's candidates in the loader's existing order of
  preference. The first candidate with a saved file is the article's icon.
- An icon saved or successfully requested in the last 30 days is not requested again. This
  includes **Reload this page**.
- An older icon is displayed at once and requested after the article is saved.
- If no candidate is saved, the article is displayed without an icon. When the icon
  arrives, it is saved, the article refers to it, and the address bar shows it.
- If the new image differs, it replaces the saved file, and the open article shows it if it
  uses that icon. If it is the same, only the file's date changes.
- A failed request leaves the saved icon and the article's reference to it unchanged. It
  shows no notification and is recorded in the load's diagnostics. The next load that uses
  the icon can try again.
- Articles that need the same icon while it is being requested share that request, and each
  gets the icon.
- Moving to another article does not cancel the request.
- A page without an article causes no icon request.
- Icon requests keep the current conditions: both image settings are on, and the library is
  writable. They use an isolated image loader with the existing proxy, redirect limit,
  timeout, and image validation.
- These documents describe the new behavior:
  - `docs/architecture/security/handling_persisted_content.md`, which now says that every
    remote load requests the icon and that requests are not shared
  - `docs/architecture/security/fetching_remote_content.md`
  - `docs/architecture/runtime/crash_consistency.md`
  - `docs/architecture/runtime/article_loading_diagnostics.md`

## Tests

`tests/saved_favicon_webview.rs` goes in `src-tauri/tests/`. Register it in
`src-tauri/Cargo.toml` with `harness = false`, and run it in `scripts/test-gui.mjs` with
`article_processor_webview`, because it needs the built frontend and
`--features tauri/custom-protocol`. It drives the `load_article` and `create_article`
commands and prints a result for each case.

New behavior, which fails until the story is implemented:

- `a recent saved icon is not requested`
- `a recent saved alternative icon is not requested`
- `an old icon is shown, then replaced`
- `a first icon arrives after its article`
- `articles share one icon request`
- `a page without an article requests no icon`
- `a failed request keeps the saved icon`

Protection, which passes today:

- `an unchanged icon counts as checked`
- `no icon is requested when saving images is off`
- `tests/Toolbar.faviconSwap.test.tsx`, which goes in `src/components/content/`: the address
  bar shows an icon that was replaced at the same reference
- `crates/xaga-core/src/library_writer/resource_lifecycle_tests.rs`

`loader_lifecycle_webview` and `loader_missing_load_event_webview` expect the icon's bytes in
the article's capture. Change those checks to the separate icon request, and keep what they
prove about rejected, stalled, and redirected icons.

Not covered by the scripts:

- The open article showing an icon that another article's load replaced.
- Moving to another article while the icon is requested.
- The absence of a notification after a failed request.
- **Reload this page** with a recent icon.

## Out of scope

- Waiting for the article when a hidden load first gets a bot check.
- Showing an icon from another article on the same site before the page has loaded.
- Requesting icons for **Show original site**, which does not request them today.

## References

- [Images in summaries and bodies](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md#images-in-summaries-and-bodies)
- [Article loading diagnostics](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/article_loading_diagnostics.md)
- `src-tauri/src/article_loader.rs`
- `src-tauri/src/article_loader.js`
- `src-tauri/src/commands/loader_capture.rs`
- `src-tauri/src/commands/articles.rs`
- `crates/xaga-core/src/persistence/articles.rs`
- `src/components/content/Toolbar.tsx`
