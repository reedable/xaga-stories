# Group the ListView by article date

## Summary

In every ListView already ordered newest first by effective date, group rows by
calendar date and keep the current date heading visible while scrolling. This
covers collections with implicit date ordering, including Feeds, Sites, All
items, Tags, and Smart Folders, and Topics using **Sort by most recent**,
including when that sort is the fallback while relevance ranking is unavailable.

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
  collection or filter changes. Views with other orderings keep their existing
  presentation.
- Preserve selection, keyboard navigation across date boundaries, and scroll
  restoration by row identity. A restored date-sorted startup view shows the
  same headings as a live view for the same visible rows. Keep virtualized
  rendering for the live list.
- Verify grouping in a Topic using each sort option and a collection with
  implicit date ordering. Exercise rows on both sides of local midnight, more
  than one row on the same day, different years, undated rows, and a filter
  that removes a whole group. Update the ListView behavior documentation, User
  Guide, and training where they describe the affected views.

## Compliance

Verify that a screen reader can identify date headings in reading order.
Verify that the headings stay out of the tab sequence and that keyboard focus
remains visible when moving between rows beneath the sticky heading.

## Out of scope

Changes to timestamps, sorting, and collection membership. Reading History
uses visit order, and article detail lists use passage order.

## References

- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [Effective-date ordering](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/filter.rs)
