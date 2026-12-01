# Review Sidebar and EntityList filters together

## Summary

Compare the Sidebar filter with the EntityList filter after EntityList
supports combined text and tag filtering. Identify where their scope,
controls, or behavior could confuse users, and determine whether either
filter needs redesign. Review the related Tag and Topic browsing and
assignment workflows together.

## Sequencing

Start after [Filter the current EntityList by text and tags](enhancement__tags--filter-current-list.md)
lands so the review reflects the implemented interaction.

## Requirements

- Trace what each filter narrows, what it matches, and what remains selected
  when the filter changes. Compare labels, input and clearing behavior,
  keyboard interaction, empty results, and state across navigation.
- Use concrete workflows, including finding a Feed in the Sidebar and
  narrowing the articles inside it in EntityList. Identify inconsistencies
  that affect those workflows and differences that help communicate scope.
- Explore whether selecting multiple Topics should narrow EntityList in the
  same way selecting multiple Tags does. Identify how this would interact
  with the current collection, text and tag filters, and manual versus
  automatic Topic membership.
- Compare how users browse and assign Tags and Topics. Consider opening a
  Topic directly from an article or annotation Inspector and explain how
  navigation and membership changes would be distinguished.
- Report the gaps and present options for keeping the current design or
  changing one or both filters. Explain the expected user benefit and
  trade-offs. Bring any proposed redesign to the user for decision before
  implementation.

## Remaining work

- Inspect and exercise both filters in the post-change app. Record concrete
  examples of any gaps and recommend how to address them.
- If the user chooses changes, record the agreed interaction and file the
  implementation work separately.

## References

- [Sidebar filter](../../xaga/src/components/sidebar/Sidebar.tsx)
- [EntityList filter and data loading](../../xaga/src/components/list/useEntityListData.ts)
- [Navigate to related Topics idea](../ideas/navigate-to-related-topics.md)
- [ListView behavior](../../xaga/docs/architecture/list_view.md)
