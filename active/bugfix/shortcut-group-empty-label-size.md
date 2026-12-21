# Match the shortcut group “Empty” label to shortcut row text size

## Summary

In the Shortcuts sidebar, the “Empty” label in an expanded shortcut group is
larger than the labels in shortcut rows. The reported screenshot shows “Empty”
under the group “Aaa” alongside populated groups with JavaScript and CSS rows.
The empty label inherits its font size, while shortcut rows set theirs to
`0.8125rem`.

## Requirements

- The “Empty” label in an expanded empty shortcut group uses the same computed
  font size as a shortcut row label at the same UI scale.
- Verify in the Shortcuts sidebar with an expanded empty group and an expanded
  populated group. Compare the computed font sizes and confirm that “Empty”
  appears only in the expanded empty group.

## References

- [Shortcut tree rendering](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ShortcutTree.tsx)
- [Shortcut tree styles](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ShortcutTree.module.css)
- [Shortcut row label styles](https://github.com/reedable/xaga/blob/main/src/components/sidebar/SidebarEntity.module.css)
