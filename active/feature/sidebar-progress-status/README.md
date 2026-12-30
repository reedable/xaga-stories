# Show background progress at the bottom of the Sidebar

## Summary

While Xaga prepares Text Search, a floating notification covers the top of the List View and the
reading pane until the work ends. Show this progress at the bottom left of the window instead, in
the Sidebar, as Mail does. Do the same for the other background progress that uses that floating
notification, the search model download and an index rebuild, and for the **Updating…** badge.

### Evidence and examples

Checked on `develop` at `b3cadb23`.

- The user's screenshot shows **Preparing Text Search…** over the List View title, its buttons, and
  the address bar. The notification has no close button.
- `ModelDownloadControl.tsx` draws both the progress and the problems of the search model in one
  `Snackbar` at the top center. The states that show progress are `downloading`, `validating`,
  `installing`, and `initializing`.
- `IndexRebuildNotice.tsx` uses the same place for an index rebuild (`preparing` and `rows`), and
  shows it instead of the search model's notification while both apply.
- Only a download whose size is known has a measured value. The other search model stages show an
  indeterminate bar. With reduced motion, no stage shows a bar and only the text remains.
- The search model's progress has the role `alert`, which interrupts a screen reader.
- **Updating…** says that Xaga is still checking a saved list for changes. It shows in the Sidebar's
  toolbar row, behind the window buttons, and at the same time as **Preparing Text Search…**. It is 75
  pixels wide, and the row has 39 pixels free at the default Sidebar width.
- The Sidebar can be `15rem` wide. The download text includes a file name and two byte counts.

## Development style

**Rapid iteration** is recommended. Tests can show where the status is, but only the user can judge
whether it is as quiet as Mail's.

Points to judge:

- **Does the status look right at the bottom of the Sidebar?** Build first: a line of small
  secondary text with a thin progress bar below it, on the Sidebar's own background, without an icon
  or a raised panel. To see it, run `npm run ui:capture` and open `/?scenario=startup-view-scrolled`
  for **Preparing Text Search…**, or `/?scenario=model-download-progress` for each download stage.
- **Is it distracting when it appears and goes away?** Build first: it appears and disappears
  without animation, and the lists above it give up and take back the space. To see it end, run
  `window.dispatchEvent(new Event("capture:finish-startup"))` in the console of the first scenario.

## Requirements

- These show at the bottom of the Sidebar, below its lists, and not in a floating notification:
  - the search model states `downloading`, `validating`, `installing`, and `initializing`
  - the index rebuild states `preparing` and `rows`
- **Updating…** shows there too, and no longer in the toolbar row.
- Only one shows at a time. An index rebuild takes precedence, as it does now, then the search model,
  then **Updating…**.
- A read-only library still does not show **Updating…**.
- The Sidebar no longer says **Counts appear when the library index is ready.** Nothing takes its
  place, at the bottom of the Sidebar or beside the collections. The notes for an index that is not
  built, failed, or is incomplete stay.
- The status fits the Sidebar at every width that the Sidebar allows. Text wraps rather than being
  cut off.
- It does not cover the lists. They stay usable at the minimum window height, and take the space
  back when the work ends.
- It has the role `status`. A changing count or number of bytes is not announced.
- A measured value shows as a determinate bar, and other work as an indeterminate one. Reduced
  motion keeps its current behavior.
- Messages that report a problem or offer an action stay notifications: a missing model, a failed or
  blocked download, a search model that could not start, an unavailable index, and a failed rebuild.
- The progress keeps the test IDs `model-setup-status`, `model-transfer-progress`, and
  `index-rebuild-notice`, and `data-state` on the first.

`e2e/startup-view.spec.ts` expects **Updating…** while the search model is being prepared. Change those
assertions to expect the progress that takes precedence.

Update these documents:

- `docs/conventions/interface/ui_styling.md`: “Notifications” says that background progress belongs
  at the bottom of the Sidebar, and what remains a notification.
- `docs/conventions/interface/motion.md`: where this progress shows and what reduced motion changes.
- `docs/architecture/interface/app_layout.md`: the status area and the space it takes from the lists.
- `docs/architecture/interface/list_view.md`: “Restoring a view at startup” says where **Updating…**
  shows and when other progress takes its place.
- `docs/architecture/runtime/index_access.md`: when the Sidebar shows its note.
- `docs/user_guide.md`: where to find the progress of the model download and an index rebuild, and
  where **Updating…** shows.
- `docs/development/browser_tests.md`: what the new browser tests cover.

## Tests

`sidebar-progress.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- **Preparing Text Search…** is at the bottom of the Sidebar, below the lists, with the role
  `status`, in windows 900 and 480 pixels high. When the work ends, the lists take the space back.
- The download with a measured value, and the installation after it, are in the same place.
- An index rebuild is in the same place.
- The toolbar row shows no progress while Xaga checks a saved list.

These pass today and must keep passing:

- A missing model shows a notification outside the Sidebar, with its download button.
- A failed download shows a warning notification outside the Sidebar, with its retry button.

The script does not cover the following. Add tests for them with the implementation:

- An index rebuild that takes precedence over the search model's progress.
- **Updating…** at the bottom of the Sidebar when the search model is ready before the check ends.
- The Sidebar at its minimum width with enlarged text, and the window at its minimum height.
- Counts and bytes that are not announced.

## Out of scope

- Progress while the Sidebar is hidden. None of the progress above shows then.
- The read-only lock, and the **Update** button that replaces **Updating…** when the saved list is out
  of date.
- The progress of an index rebuild in Settings, and of a library upgrade in its dialog.
- The progress bar in the address bar.
- The progress that views show in their own content, such as **Preparing the library index…**.

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Notifications](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md#notifications)
- [Motion and progress feedback](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
- `src/components/ModelDownloadControl.tsx`
- `src/components/IndexRebuildNotice.tsx`
- `src/components/IndexRebuildProgress.tsx`
- `src/components/sidebar/Sidebar.tsx`
- `e2e/model-download.spec.ts`, `e2e/index-rebuild.spec.ts`, and `e2e/startup-view.spec.ts`
