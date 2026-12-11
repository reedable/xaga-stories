# Offer to update the restored list

## Summary

Check the restored viewport against fresh library results once the index can answer the list query. Let the user apply differences without interrupting reading.

## Sequencing

Part 3 of 3. Claim after [Restore the saved list at startup](../../active/feature/startup-view--restore.md) lands. That story depends on [Cache the last list view per library](../../active/feature/startup-view--cache.md).

## Requirements

- Run this check only for a view restored while an enabled index was initializing.
- Compare fresh results for the restored collection, filters, sort, and viewport against the displayed snapshot. Keep the comparison bounded to the restored viewport. Ignore unrelated library changes and discard a comparison result if the user has since changed collection or filters.
- When the displayed rows match, remove the **Updating…** badge without replacing the list, changing selection, or moving scroll.
- When they differ, keep the saved rows visible and change the **Updating…** badge in place into an **Update** button with the accessible name **Show updated list**. If **Read-only** occupies the sidebar slot, keep that badge in place and show the **Update** button in the list.
- Apply differences only when the user activates **Update**. Keep the displayed article open and preserve the list selection and scroll anchor when their rows still exist. Applying the view must require no library write.
- If checking fails, keep the saved-view disclosure visible and provide a retry. Verify matching and changed results, read-only precedence, a failed check, and navigation during a pending check.

## References

- [ListView selection and scrolling](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Design-scale query measurements](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#article-color-query-measurement)
