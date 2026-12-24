# Refine annotation creation and comment saving

Consider when a new selection becomes a saved annotation and when edits to
its comment are committed. Preserve copying, native context menus, and
dragging a selection across existing highlights without accidentally
opening an existing highlight’s controls.

Explore whether deleting an annotation should support Undo. Today its palette asks
in place, following the
[destructive actions convention](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md).

- [Annotation tooltip](../../../xaga/main/src/components/content/AnnotationTooltip.tsx)
- [Selection and annotation interactions](../../../xaga/main/src/components/content/HtmlReader.tsx)
