# Let the user control document indexing

## Summary

Give the user control over whether Xaga indexes documents, including when an
embedding model is already installed. This changes the UI and data pipeline.
Scope and behavior need to be agreed before implementation.

## Requirements

- Provide a user-controlled way to enable or disable document indexing.
- Keep this control independent of the prompt to download the embedding model.
- Hide and disable Text Search while the user is opted out.
- Keep the list's text Filter available while opted out.
- Preserve ordinary write operations and skip document embedding computation
  while opted out. Continue maintaining the non-vector records used by
  ordinary library browsing.

## Remaining work

- Define how the opt-out takes effect for queued and running embedding work,
  including during startup and recovery.
- Decide whether the remaining similarity reads can use saved vectors while
  opted out: Topic automatic members and counts, Topic result relevance sort,
  Inspector Related, Topic picker relevance sort, and the similar-Topic check
  during creation. Define the corresponding fallbacks if disabled.
- Decide how to retain existing vectors and catch up when indexing is enabled
  again.
- Define where the preference is stored, which libraries it affects, and how
  the UI explains the setting and its consequences.
- Agree on the expected behavior before defining implementation and verification
  work.

## References

- [Embedding model download prompts](../available/compliance__embedding-model--oobe-download-consent.md)
- [Single Source of Truth](../../xaga/docs/principles/single_source_of_truth.md)
