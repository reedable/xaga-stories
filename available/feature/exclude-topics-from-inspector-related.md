# Exclude Topics from Inspector Related results

## Summary

The Inspector has separate **Related** and **Topics** tabs. Related currently
queries for similar entities without restricting the result kind. Show similar
Topics in the dedicated Topics tab and exclude them from Related.

## Requirements

- Exclude Topic results from Related for every Inspector target, including
  Articles, stored PDFs with an Entry, and Annotations, in both inline and
  drawer presentations where supported.
- Apply the exclusion before the 12-result limit. Preserve the existing
  similarity cutoff, ranking, and selection behavior for eligible items,
  including Articles and Annotations.
- Verify with indexed data containing a Topic that ranks above an eligible
  Related item. Confirm that the Topic is absent from Related and does not take
  a slot from an eligible match. Confirm that a Topic meeting the Topics tab's
  own threshold still appears there.

## References

- [Inspector target and view behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/article_inspector.md)
- [Related query and result limit](https://github.com/reedable/xaga/blob/main/src/components/content/RelatedEntityList.tsx)
- [Related entity search](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/entities.rs)
