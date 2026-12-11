# Cache the last list view per library

## Summary

Save a small snapshot of the last displayed collection in the main WebView's IndexedDB so Xaga can restore useful browsing context while the live list is loading.

## Sequencing

Part 1 of 3. Land this before [Restore the saved list at startup](../../available/feature/startup-view--restore.md) and [Offer to update the restored list](../../available/feature/startup-view--update.md).

## Requirements

- Use the existing IndexedDB view-state store. Key the bounded, replaceable snapshot by the name of the library that produced the list. Use the currently open library's name when restoring. Keep snapshots isolated when libraries share a name or a list request completes during a library switch.
- Save the collection, effective filters and sort, selected article identity, scroll anchor, and the minimum ordered row summaries needed to display one viewport and open its entries by ID. Keep article bodies out of the snapshot. Save only from an authoritative list result and its displayed context.
- Handle missing, invalid, and unreadable snapshots as cache misses. A cache read or write failure leaves ordinary browsing available.
- Verify persistence across a normal desktop restart, isolation across two libraries, and cache miss behavior.

## Remaining work

### Verification handoff

Verify Xaga commit `c8088c08da90374187edb77f07fac379a9f646de` on
[`feature/startup-view--cache`](https://github.com/reedable/xaga/tree/feature/startup-view--cache).
Use a disposable macOS account with an Apple Silicon desktop session so the
development app uses test settings and WebView data. The isolated native WebKit
probe passed across two processes. The restart of the Xaga desktop app itself
still needs verification.

In the implementation checkout, run `npm ci`. Create two test libraries with
the same directory name and distinguishable Entries:

```sh
fixture=$(mktemp -d /private/tmp/xaga-startup-view.XXXXXX)
for prefix in alpha bravo; do
  library="$fixture/$prefix/Library"
  mkdir -p "$library/metadata" "$library/entries"
  printf 'format_version: "0.24"\ndocument_indexing: false\n' > "$library/metadata/library.yaml"
  for number in $(seq -w 1 24); do
    id="$prefix-$number"
    cat > "$library/entries/$id.md" <<ENTRY
---
id: $id
source: https://example.invalid/$id
title: $id
created: 2026-10-$number
is_unread: true
---
Fixture body for $id.
ENTRY
  done
done
printf '%s\n' "$fixture/alpha/Library" "$fixture/bravo/Library"
npm run dev
```

1. In Xaga's General settings, use **Switch library** to open the Alpha library.
   Select **All items**, select **All**, scroll the list, and select a visible
   Entry. Open Web Inspector for the main window. Run this in the console to
   record the path, collection, filter, selection, anchor, and row IDs:

   ```js
   const { readStartupView } = await import("/src/components/list/startupViewSnapshot.ts");
   const openLibrary = await window.__TAURI_INTERNALS__.invoke("get_library");
   const savedView = await readStartupView(openLibrary);
   console.log(openLibrary, savedView);
   ```

   Expect the active filter and selected Entry to match the UI. The anchor
   should identify the first rendered row, and the ordered rows should match
   the viewport and carry no bodies or URLs.

2. Switch to the Bravo library. Repeat the console read and use
   `readStartupView` with the recorded Alpha path. Expect the Alpha snapshot to
   equal the previous result and the Bravo rows to carry only Bravo IDs.
   Record both results.

3. Quit Xaga normally with **Command-Q** and relaunch with `npm run dev`.
   With Bravo open, read the Alpha snapshot again. Expect it to match the one
   recorded before quitting. Read an unused path with the same leaf directory
   name, such as `/private/tmp/xaga-startup-view-unused/Library`, and expect
   `undefined`. Record both results and confirm that the Bravo list still
   browses normally.

## References

- [IndexedDB view-state store](https://github.com/reedable/xaga/blob/main/src/storage/viewState.ts)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
