# Animate rearranging in every expandable list

## Summary

Rows in the sidebar's Favorites section glide to their new places when the list
rearranges. Rows in Topics, Feeds, Sites, Tags, and History jump. Give those
sections the same rearranging animation as Favorites.

### Evidence and examples

- `SidebarEntity` applies the Framer Motion `layout` animation (300 ms,
  `easeOut`) only when it renders as an `li`. Favorites uses that form.
- Topics, Feeds, Sites, Tags, and History pass `component="div"`, which renders
  a plain row. A code comment gives the reason: Virtuoso owns virtual row
  geometry, and layout transforms would compete with it.
- `ExpandableList` virtualizes its rows by default. Favorites opts out with
  `virtualized={false}`.
- Topics, Feeds, Sites, and Tags are ordered by `sortCollections` with the
  current count kind, so their order can change with the collection filter.
  History keeps a fixed order, but its rows move when others are filtered in or
  out.

## Requirements

- In Topics, Feeds, Sites, Tags, and History, rows that stay on screen glide to
  their new places when the order changes or when rows are added or removed. The
  motion matches Favorites in duration and easing unless the user chooses
  otherwise during iteration.
- Rows move at once, without animation, when the user prefers reduced motion.
- Scrolling, and rows mounting or unmounting because of scrolling, do not
  trigger the animation.
- The five sections stay virtualized. Their scroll position, keyboard Tab
  traversal, context menus, and selection keep working during and after a
  rearrangement.
- In Favorites, folder headings glide to their new places like the favorites
  around them, and stay sticky while scrolling. Favorites themselves keep their
  current animation.
- Develop the animation iteratively with the user. Commit each iteration on the
  story branch, merge it into the local `develop` worktree with
  [preview-branches](https://github.com/reedable/reedable/blob/main/skills/preview-branches/SKILL.md),
  and have the user try it there before starting the next. The user decides when
  the motion is acceptable; open the pull request after that.
- Automated tests cover a rearrangement in a virtualized section, with and
  without reduced motion.

## Out of scope

- The animation of sections expanding and collapsing.
- Changes to how the lists are sorted or filtered.

## References

- [SidebarEntity.tsx](https://github.com/reedable/xaga/blob/main/src/components/sidebar/SidebarEntity.tsx)
- [ExpandableList.tsx](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ExpandableList.tsx)
- [FavoriteTree.tsx](https://github.com/reedable/xaga/blob/main/src/components/sidebar/FavoriteTree.tsx)
- [collectionCounts.ts](https://github.com/reedable/xaga/blob/main/src/utils/collectionCounts.ts)
