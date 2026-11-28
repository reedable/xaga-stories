# Let the user control document indexing

## Summary

Give the user control over whether Xaga indexes documents, including when an
embedding model is already installed. This changes the UI and data pipeline.
Scope and behavior need to be agreed before implementation.

## Requirements

- Provide a user-controlled way to enable or disable document indexing.
- Keep this control independent of the prompt to download the embedding model.

## Remaining work

- Define which indexing operations the control governs. Identify how disabling
  indexing affects queued and running work, new and changed documents, and
  startup and recovery.
- Decide what happens to existing index data and which search and browsing
  features remain available while indexing is disabled. Determine how Xaga
  catches up when indexing is enabled again.
- Define where the preference is stored, which libraries it affects, and how
  the UI explains the setting and its consequences.
- Agree on the expected behavior before defining implementation and verification
  work.

## References

- [Embedding model download prompts](../available/compliance__embedding-model--oobe-download-consent.md)
- [Single Source of Truth](../../xaga/docs/principles/single_source_of_truth.md)
