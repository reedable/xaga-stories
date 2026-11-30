# Let the user control document indexing

## Summary

Give the user control over whether Xaga indexes documents, including when an
embedding model is already installed. This changes the UI and data pipeline.
Scope and behavior need to be agreed before implementation.

## Requirements

- Provide a user-controlled way to enable or disable document indexing.
- Keep this control independent of the prompt to download the embedding model.
- Hide and disable Text Search and Topics while the user is opted out.
  This includes Topic navigation, membership controls, relevance ordering,
  and the similarity check during Topic creation. Preserve saved Topic data.
- Hide the Inspector’s Related tab while opted out. Skip its similarity
  lookup even if Related was the selected tab.
- Keep the list's text Filter available while opted out.
- Preserve ordinary write operations and skip document embedding computation
  while opted out. Continue maintaining the non-vector records used by
  ordinary library browsing.
- Keep All items and its Unread view and unread count available and current
  while opted out. Verify that newly saved items appear and changes to read
  status update the Unread view and count without computing embeddings.

## Remaining work

- Define how the opt-out takes effect for queued and running embedding work,
  including during startup and recovery.
- Decide how to retain existing vectors and catch up when indexing is enabled
  again.
- Define where the preference is stored, which libraries it affects, and how
  the UI explains the setting and its consequences.
- Agree on the expected behavior before defining implementation and verification
  work.

## References

- [Embedding model download prompts](../available/compliance__embedding-model--oobe-download-consent.md)
- [Single Source of Truth](../../xaga/docs/principles/single_source_of_truth.md)
