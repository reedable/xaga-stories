# Order History by when articles were read

## Summary

A History Collection is reported to be sorted by article date. It must list the
most recently read article first, while each row still shows the article date.

### Evidence and examples

Reported for **Today**. Three articles are read today, in this order:

| Read | Title | Article date |
| ---- | ----- | ------------ |
| 1st  | Foo   | 1 Jan 2026   |
| 2nd  | Bar   | 10 Oct 2025  |
| 3rd  | Baz   | 3 Mar 2026   |

- Expected: Baz, Bar, Foo.
- Sorted by article date, newest first: Baz, Foo, Bar.

The example has not been run, and the cause is not known. In the code at
`37215f45`, `list_visits` sorts by latest visit, `list_entries` keeps that order,
and `useEntityListData` does not sort the result.

No existing test checks the order of the listed articles when their article dates
are in a different order.

## Requirements

- Every History Collection, under any filter, orders articles by their latest
  qualifying visit, newest first. Article dates do not affect the order.
- Each row shows the article date.
- A native test and a browser test cover the example: the list is Baz, Bar, Foo,
  and each row shows its article date.

## Remaining work

Run the example in the app, record the order shown, and find the cause of any
difference from the expected order.

## References

- [Reading History Collections](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`useEntityListData.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [`HistoryNavigationProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryNavigationProvider.tsx)
- [`Byline.tsx`](https://github.com/reedable/xaga/blob/main/src/components/Byline.tsx)
- [`reading-history.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/reading-history.spec.ts)
