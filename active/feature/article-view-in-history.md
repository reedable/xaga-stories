# Record the article view in history

## Summary

Back and Forward must return to an article in the view it was last shown in,
**Summary** or **Reader**. If the view is Reader and the body is missing, Xaga
must download it and show it.

### Evidence and examples

From reading the code at Xaga 0.30.2; not yet reproduced in the app:

- `EntityView` holds a switched view in component state and drops it when the
  article or opening Feed changes. Neither `NavigationState` nor the saved
  `HistoryDestination` has a view.
- With **Record reading history** on, Back and Forward replay saved destinations
  and set `localHistoryReplay`. `EntityView` then never allows a page load, even
  after the user switches to Reader.
- With recording off, Back and Forward use the browser history, and an article
  with no body that reopens in Reader is loaded from the network.
- For an article opened from a list, switching to Reader fetches and saves a
  missing body, but nothing appears to make the mounted `ArticleReader` read it.
  `ArticleReader` reads again when the view changes, which can be before the
  fetch finishes. Its progress bar does not follow this load.
- `useContentLoader` returns a trashed article without loading its page. Articles
  from the saved startup list are read from local storage only. In a read-only
  library the page is fetched, but `create_article` fails without a writer.
- The `EntityView` test for switching to Reader mocks the resolver and the
  reader, so it does not check that the body appears.
- The native `HistoryDestination` uses `deny_unknown_fields`. Records without a
  view still parse if the new field is optional, but older Xaga versions reject
  records that have one.

## Sequencing

1. This story.
2. [Restore the article view from History Collections](../../available/feature/article-view-in-history--list-view.md)

## Requirements

### History

- Every article history entry records the view shown when the article opens,
  including when it is the default. This applies with recording on or off.
- Switching views updates the current entry. It adds no Back step, keeps the
  Forward entries, and records no new visit.
- Back and Forward restore the recorded view, including after Xaga is reopened
  with recording on. A recorded view takes precedence over the current defaults.
- An entry with no recorded view uses the current default of the Feed it was
  opened from, then the app default. Existing entries are not rewritten.
- In a read-only library, switching views still works and saves nothing.
- The change ships with a minor-version increment, and the library upgrade
  preserves existing history.

### Downloading a missing body

- If the view is Reader and the body is missing, download it and show it. How the
  user got there does not matter.
- This includes articles in Trash, in a read-only library, or opened from the
  saved startup list. In Trash and in a read-only library, show the body without
  saving it.
- The reading pane reports that the download is in progress, including to screen
  readers.
- A failed download reports the error and leaves the article open. Switching to
  Summary and back to Reader tries again.
- A download that finishes after the user has moved to another article does not
  change what is shown.

### Tests and documentation

- Tests cover each history rule, entries saved without a view, and the body
  appearing in the real reader after a switch, after Back, in Trash, in a
  read-only library, and from the saved startup list.
- The User Guide, ListView behavior, and library version documents describe the
  new behavior. The first two currently describe a switched view as temporary.

## Out of scope

- Recording the view for PDFs or for tag selections with no article open.

## Remaining work

### Verification handoff

Verify commit `15b7c7569160eafedb02643d89f86ab426da61bb` on
`feature/article-view-in-history` ([pull request 241](https://github.com/reedable/xaga/pull/241))
on macOS with a desktop session. The browser tests mock page downloads and saved
history files, so these checks remain:

1. Run `npm run test:gui` from the checkout. Expect every native test to pass.
2. Run the app on a copy of a 0.30 library that has saved reading history, and
   upgrade the library. Expect Back to open older entries in the current default
   view.
3. Open a Feed article with no saved body in **Summary** and switch to
   **Reader**. Expect a loading status, then the body.
4. Switch views on one article, open another, and quit. Reopen Xaga and choose
   Back. Expect the first article in the view last used there.
5. Repeat step 3 for an article in Trash, and in a second Xaga window opened
   read-only on the same library. Expect the body to appear with no error, and
   to be missing from the article's saved file.

Record the macOS version, the result of each step, and any error details.

## References

- [`EntityView.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/EntityView.tsx)
- [`ArticleReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/ArticleReader.tsx)
- [`useContentLoader.ts`](https://github.com/reedable/xaga/blob/main/src/hooks/useContentLoader.ts)
- [`HistoryNavigationProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryNavigationProvider.tsx)
- [`navigation.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Library version metadata](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
