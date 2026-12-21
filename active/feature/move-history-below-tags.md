# Move History below Tags in the sidebar

## Summary

Move Xaga’s expandable **History** section, currently between **Feeds** and
**Sites**, to the end of the sidebar section list.

## Requirements

- When both sections are visible, **History** appears immediately below **Tags**.
- In the compact sidebar’s **Collection list** selector, **History** appears
  immediately after **Tags** when both options are available.
- With indexing off and History recording on, **History** remains available after
  **Feeds**. With History recording off, the section and selector option are
  hidden.
- Expanding **History** and selecting a date range still opens that range.

## References

- [Sidebar section order and compact selector](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Xaga User Guide](../../../../xaga/main/docs/user_guide.md)
