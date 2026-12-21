# Group the ListView by article date

## Summary

When a Topic ListView uses **Sort by most recent**, group its rows by calendar
date and keep the current date heading visible while scrolling. This includes
the automatic use of the date sort while relevance ranking is unavailable.

## Requirements

- Use the existing effective timestamp that orders each row. Group rows by
  calendar day in the same local time zone used for ListView dates. Label each
  group with its date in the user's locale and distinguish dates across years.
  Keep rows without a usable date visible in a final **Undated** group.
- Preserve the current row order and membership. Show one heading per nonempty
  group. Pin the heading at the top of the scrolling list until the next group
  takes its place. Keep article and annotation rows reachable and actionable
  while the heading is pinned.
- Switching to **Sort by most relevant** removes the date headings. Switching
  back restores them. Recompute groups for the displayed rows when the
  collection or filter changes.
- Preserve selection, keyboard navigation across date boundaries, and scroll
  restoration by row identity. A restored date-sorted startup view shows the
  same headings as a live view for the same visible rows. Keep virtualized
  rendering for the live list.
- Verify the behavior with rows on both sides of local midnight, more than one
  row on the same day, different years, undated rows, and a filter that removes
  a whole group. Update the ListView behavior documentation, User Guide, and
  training where they describe the affected view.

## Compliance

Verify that a screen reader can identify date headings in reading order.
Verify that the headings stay out of the tab sequence and that keyboard focus
remains visible when moving between rows beneath the sticky heading.

## Out of scope

Changes to timestamps, sorting, and collection membership. Reading History
uses visit order, and article detail lists use passage order.

## Remaining work

Confirm whether grouping applies only to Topics, where users see the
**Sort by most recent** control, or to every collection that already sorts its
rows by effective date. Applying it to all date-sorted collections would also
cover views such as Feeds, Sites, and All items, which have no sort control.

## References

- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [Effective-date ordering](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/filter.rs)
