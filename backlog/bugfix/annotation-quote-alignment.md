# Align annotation quotation marks in lists

## Summary

The opening quotation mark on an annotation row starts to the right of the date
heading, the row's secondary line, and the divider. It should share their left
edge.

### Evidence and examples

Observed in a Topic named "TypeScript", in dark mode, using **Sort by most
recent**. The date heading "Wednesday, December 23", the "14 hours ago" lines, and
the dividers share a left edge. The opening mark is indented by a few pixels on
every annotation row shown:

```text
❝TypeScript team to ❞
❝write VS Code in TypeScript❞
❝VS Code and TypeScript❞
```

The first row also has a wider gap before its closing mark than the others.

From the code:

- `Quotes` draws both marks with the MUI `FormatQuote` icon at `1em`. The shape
  spans 5 to 19 of the icon's 24 units, so the rotated opening mark has empty space
  of 5/24 em on its left. That is about 2.9 CSS pixels at a `14px` title size.
- The row content and the date heading are both inset by `1.25rem`, so the
  row's padding does not cause the offset.
- An annotation's list title is its selected text segments joined by spaces.
  Selection capture keeps leading and trailing whitespace, so a selection that ends
  in a space would produce the wider gap. The stored text of the first row was not
  inspected.

## Requirements

- The visible left edge of the opening mark is within 0.5 CSS pixels of the left
  edge of the row's secondary line.
- This holds in every list that uses `Quotes`: the ListView, the saved startup
  list, search results, and related items.
- It holds when the interface is scaled, and when a title wraps.
- Neither mark is clipped, including on selected rows.
- Article rows do not move.
- A browser test measures the drawn shape of the mark, not the icon's box, against
  the secondary line.

## Out of scope

- The larger left inset of article rows, which leaves room for the bookmark bar.
- Changing the stored text of annotations. Highlights are found in the article by
  matching that text exactly.

## Remaining work

Decide whether this story also removes the gap in the first row by trimming
leading and trailing whitespace from the title where `Quotes` displays it.

## References

- [`Quotes.tsx`](https://github.com/reedable/xaga/blob/main/src/components/Quotes.tsx)
- [`Quotes.module.css`](https://github.com/reedable/xaga/blob/main/src/components/Quotes.module.css)
- [`EntityList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityList.module.css)
- [`buildEntryHtml.ts`](https://github.com/reedable/xaga/blob/main/src/text/buildEntryHtml.ts)
- [`pipeline.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/pipeline.rs)
- [List view: date groups](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#date-groups)
