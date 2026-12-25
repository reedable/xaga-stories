# Investigate responsive-image recovery in feed summaries

## Summary

Feed summaries can retain `srcset` and `<picture>` HTML, but image recovery only
discovers `img src`. Determine whether and how responsive-only summary images
should participate in the existing setting-gated recovery.

### Evidence and examples

The recovery options and their costs are in
`docs/architecture/security/handling_persisted_content.md` (Responsive images in
feed summaries: recovery options). Six synthetic summary cases reproduce the gap
(`src/text/summaryResponsiveImages.test.ts`). How common these patterns are in
real subscriptions is not established.

Measured on 2026-12-12 with a read-only count over the maintainer's library: 133
saved entries, 130 with an HTML summary, and none of those summaries contains
`<img`, `srcset`, or `<picture`. That library has one feed, so the count does not
estimate prevalence across real subscriptions.

## Requirements

- Use representative feed-summary examples to establish the user-visible gap.
- Compare candidate selection for density, width, media, and type alternatives,
  including relative URLs, absent fallback `src`, and unsupported formats.
- Evaluate preserving responsive markup versus storing one selected local image,
  including compatibility and rewrite consequences.
- Retain the existing local-only reader policy and acquisition boundary. Proposals
  must honor **Save article images for offline viewing**, preserve unrelated
  content, and leave failed acquisitions unchanged.
- Exclude externally edited article bodies and changes to feed ingestion.

## Remaining work

- Count responsive-image patterns in the summaries of a representative set of
  subscriptions: `img` elements with `srcset` and no `src`, and `picture`
  elements with no `img src` fallback. Run the count read-only over saved
  entries and report counts, not content.
- Present the measured counts with the
  [recovery options](../../../../xaga/main/docs/architecture/security/handling_persisted_content.md#responsive-images-in-feed-summaries-recovery-options)
  for the PO's selection/rewrite policy decision.
- Capture the chosen policy in bounded implementation stories, or record an
  explicit decision to retain fallback-only behavior; then delete this spike.

## References

- [Image discovery](../../../../xaga/main/src/text/imageReferences.ts)
- [Reader preparation](../../../../xaga/main/src/text/prepareEntryImages.ts)
- [Recovery persistence](../../../../xaga/main/crates/xaga-core/src/persistence/image_recovery.rs)
- [Image contract](../../../../xaga/main/docs/architecture/security/handling_persisted_content.md)
