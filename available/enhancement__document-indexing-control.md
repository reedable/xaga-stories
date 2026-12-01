# Let the user control document indexing

## Summary

Give the user control over whether Xaga indexes documents, including when an
embedding model is already installed. Keep ordinary file-backed browsing
available for libraries with indexing off.

## Requirements

- Persist the indexing preference per library and default it to enabled.
  Let the user change it in Settings whether or not the model is installed.
- When Xaga offers to download the embedding model for the current library,
  let the user decline and opt that library out of indexing. Explain the
  effect before the user chooses. Leave other libraries’ preferences intact.
- Hide and disable Text Search and Topics while the user is opted out.
  This includes Topic navigation, membership controls, relevance ordering,
  and the similarity check during Topic creation. Preserve saved Topic data.
- Hide Sites, Tags, and Shortcuts while opted out. Shortcut navigation is
  available only while indexing is enabled.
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

- Preserve existing cache data while indexing is off. On re-enable, use the
  model if installed and offer the download if needed. Reconcile the cache
  from authoritative library files, retaining vectors for unchanged content.
- Increment the library storage minor version while the app remains at major
  version 0 if persisting the preference changes the library storage model.

## Remaining work

- Implement the per-library setting and model download choice. Apply the
  setting at startup and coordinate service shutdown so disabling stops
  queued indexing and leaves no LanceDB activity in the disabled mode.
- Implement the file-backed All items and Feed reads and apply the agreed
  visibility rules across navigation and reader controls. Verify the
  filesystem path at Xaga’s declared design scale.
- Verify switching libraries, default behavior, declining the download,
  toggling with a model installed, ordinary reads and writes while disabled,
  and reconciliation after re-enabling. Update the durable docs and User Guide.

## References

- [Model download prompt](../../xaga/src/components/ModelDownloadControl.tsx)
- [Library layout](../../xaga/docs/architecture/library_layout.md)
- [Single Source of Truth](../../xaga/docs/principles/single_source_of_truth.md)
- [Design scale](../../xaga/docs/architecture/design_scale.md)
