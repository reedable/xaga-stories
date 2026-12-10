# Refine annotation creation and comment saving

Consider when a new selection becomes a saved annotation and when edits to
its comment are committed. Preserve copying, native context menus, and
dragging a selection across existing highlights without accidentally
opening an existing highlight’s controls.

Explore whether annotation removal should support Undo as part of the
[destructive interactions review](../available/spike/destructive-interactions.md).

- [Annotation tooltip](../../../xaga/main/src/components/content/AnnotationTooltip.tsx)
- [Selection and annotation interactions](../../../xaga/main/src/components/content/HtmlReader.tsx)
