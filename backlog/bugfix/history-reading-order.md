# Order History by when articles were read

## Summary

A History Collection appears to be sorted by article date. It must be ordered by
when each article was read, most recent first. Rows keep showing the article date.

### Evidence and examples

Reported by the user for **Today**. The app version and the order actually shown
were not given, and the cause is not confirmed.

Example: three articles are read today, in this order.

| Read | Title | Article date |
| ---- | ----- | ------------ |
| 1st  | Foo   | 1 Jan 2026   |
| 2nd  | Bar   | 10 Oct 2025  |
| 3rd  | Baz   | 3 Mar 2026   |

- Expected in **Today**: Baz, Bar, Foo.
- Sorted by article date, the list would be Baz, Foo, Bar.

From the code at `37215f45` (0.30.3), not from running the app:

- `list_visits` sorts by each article's latest visit in the period, newest first.
  `list_entries` keeps that order, and `useEntityListData` does not sort the
  result. No sort by article date was found.
- Each row shows the article's own date, through `Byline` and `getEntityDate`.
  `list_entries` drops the visit time, so the list cannot show it. A list in
  visit order therefore shows article dates that look out of order.

Existing tests check the order of visits. None checks the order of the listed
articles against conflicting article dates.

## Requirements

- Each History Collection lists its articles by their latest reading within the
  period, most recent first, whatever their article dates.
- The order holds with the Unread, Saved, and All filters, with the library
  filter, with document indexing off, and in a restored startup view.
- History rows show the article date, as they do now.
- A native test and a browser test cover the example above: the list is Baz, Bar,
  Foo, and each row shows its article date.
- The User Guide states that History lists the most recently read article first.

## Out of scope

- The order of any other list.
- Showing the reading time in History rows, or grouping them by day.
- The documented rules for which article opens record a visit, and for keeping a
  displayed list stable.

## Remaining work

Reproduce the example in the app and record the version and the order shown. If
the order is wrong, find the cause and add it to the evidence. If it is right,
confirm with the user what remains of the report.

## References

- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`useEntityListData.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [`HistoryNavigationProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryNavigationProvider.tsx)
- [`Byline.tsx`](https://github.com/reedable/xaga/blob/main/src/components/Byline.tsx)
- [`dateGroups.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/dateGroups.ts)
- [`SavedStartupList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/SavedStartupList.tsx)
- [`reading-history.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/reading-history.spec.ts)
- [Reading History Collections](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections)
- [Revisit articles with History](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#revisit-articles-with-history)
