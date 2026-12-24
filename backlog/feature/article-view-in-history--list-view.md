# Restore the article view from History Collections

## Summary

Opening an article from a History Collection in the ListView must show it in the
view recorded for that visit, **Summary** or **Reader**. The article view in
history story does this for **Back** and **Forward** only.

### Evidence and examples

Reported by the user: going through a History Collection does not show each
article in the view, Summary or Reader, it was viewed in.

From reading [pull request 241](https://github.com/reedable/xaga/pull/241) at
`e6e78963`, not from running the app:

- `selectEntry` clears `articleView` (`src/hooks/useRouter.tsx:269`), including
  when the article is opened from a History Collection
  (`src/components/list/EntityList.tsx:475` and `589`). The article then opens in
  its default view.
- A saved visit is an empty file named for its time
  (`crates/xaga-core/src/library/reading_history.rs:231-240`), so it has no view.
- The User Guide says that opening an article again from a list starts in its
  default view.

## Sequencing

1. [Record the article view in history](../../active/feature/article-view-in-history.md)
2. This story, claimed after the first one lands.

## Requirements

- Each recorded visit saves the article view last shown during that visit.
- Opening an article from a History Collection, by pointer or with the Up and Down
  keys, shows it in the view saved with the visit that places it in that
  Collection.
- A visit saved without a view opens in the article's default view. Existing visits
  are not rewritten.
- Opening an article from a History Collection still records no visit and does not
  change its position.
- Opening an article from any other list still starts in its default view.
- The change ships in 0.31 under the minor-version increment made by the first
  story. It needs its own increment only if 0.31 is released without it.
- The library upgrade preserves existing visits.
- The User Guide and ListView behavior describe History Collections as the
  exception to the default view.

## Remaining work

Decide what happens when the user switches views in an article opened from a
History Collection:

- **Update the saved visit.** The article opens in the new view next time. This
  matches Back and Forward, where switching updates the current entry. Browsing
  History then changes saved visits, though not their times.
- **Leave the saved visit unchanged.** History keeps the view used at the time of
  the visit. A view switched while browsing History is not remembered there.

## References

- [`useRouter.tsx`](https://github.com/reedable/xaga/blob/e6e78963a008d924bee7426e4574c0a964da49ba/src/hooks/useRouter.tsx#L256-L272)
- [`EntityList.tsx`](https://github.com/reedable/xaga/blob/e6e78963a008d924bee7426e4574c0a964da49ba/src/components/list/EntityList.tsx#L475)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/e6e78963a008d924bee7426e4574c0a964da49ba/crates/xaga-core/src/library/reading_history.rs#L231-L240)
- [Reading History Collections](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections)
- [Library version metadata](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#revisit-articles-with-history)
