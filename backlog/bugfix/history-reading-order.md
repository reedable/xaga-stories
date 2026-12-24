# Order History by when articles were read

## Summary

A History Collection appears to be sorted by article date. It must be ordered by
when each article was read, most recent first, and the list must make that order
evident.

### Evidence and examples

Reported by the user, without the Collection, app version, or articles involved.
The cause is not confirmed.

From the code at `37215f45` (0.30.3), not from running the app:

- `list_visits` sorts by each article's latest visit in the period, newest first.
  `list_entries` keeps that order, and `useEntityListData` does not sort the
  result. No sort by article date was found.
- Each row shows the article's own date, through `Byline` and `getEntityDate`.
  `list_entries` drops the visit time, so the list cannot show it. A list in
  visit order therefore shows article dates that look out of order.
- Opening an article from a History Collection does not record a visit, so the
  article keeps its earlier position. The User Guide documents this.
- A displayed History list does not reload when a visit is recorded, such as
  after following a link in the open article to another article. Its counts do.

Existing tests check the order of visits. None checks the order of the listed
articles against conflicting article dates.

## Requirements

- Each History Collection lists its articles by their latest reading within the
  period, most recent first, whatever their article dates.
- The order holds with the Unread, Saved, and All filters, with the library
  filter, with document indexing off, and in a restored startup view.
- When a reading is recorded while a History Collection is displayed, the list
  shows the article in its new position without a manual refresh.
- A native test and a browser test use articles whose reading order is the
  reverse of their article dates.
- The date shown in History rows, and the effect of reopening an article from
  History, follow the decisions under **Remaining work**.
- The User Guide and the ListView architecture document describe the result.

## Out of scope

- The order of any other list.
- The dates shown outside History Collections.

## Remaining work

- Reproduce the report. Record the Collection, the app version, and the expected
  and actual order of at least two articles. If the order does follow article
  dates, find the cause and add it to the evidence.
- Decide what date History rows show: the reading time in place of the article
  date, both, or the article date as now. Showing the reading time also allows
  headings by the day read.
- Decide whether opening an article from a History Collection counts as reading
  it. If it does, the article moves to the top of the list while the user is
  browsing it.

## References

- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`useEntityListData.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [`HistoryNavigationProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryNavigationProvider.tsx)
- [`Byline.tsx`](https://github.com/reedable/xaga/blob/main/src/components/Byline.tsx)
- [`dateGroups.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/dateGroups.ts)
- [`SavedStartupList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/SavedStartupList.tsx)
- [`reading-history.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/reading-history.spec.ts)
- [ListView date groups](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#date-groups)
- [Revisit articles with History](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#revisit-articles-with-history)
