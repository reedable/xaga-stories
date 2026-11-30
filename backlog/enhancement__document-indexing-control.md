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
- Hide Sites and Tags while opted out.
- Hide the entire Inspector and its entry points while opted out, for both
  articles and annotations. Skip reads for the Related, Topics, and Tags
  views, including when the Inspector was open at the time of opt-out.
- Keep the list's text Filter available while opted out.
- Preserve ordinary file writes while opted out. Skip embedding computation
  and all LanceDB activity, including updates to non-vector records.
- Keep All items and Feeds available from saved library files. Use the shared
  Entry discovery path for All items and resolve saved Feed membership to
  Entry records for Feeds.
- Hide all unread counts while opted out, including All items and Feed
  counts. Suppress the count reads rather than displaying a zero fallback.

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
