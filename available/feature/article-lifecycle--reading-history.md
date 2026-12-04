# Reading history

## Summary

Provide one opt-in History per library. Use its saved data for Back/Forward
and for the time-based Collections in the History sidebar expander alongside
Feeds and Topics.

## Sequencing

Start this story after [Article deletion](article-lifecycle--deletion.md) lands.
Reading history uses its Trash, Restore, and permanent deletion paths.

## Requirements

- Enable History through a library-scoped Settings preference that defaults
  to false. While disabled, do not record visits or show the History expander
  in the sidebar.
  Disabling pauses recording without deleting retained history; enabling it
  makes retained history available again.
- Record a visit when an article opens successfully, including articles already
  marked read, except when it is opened from a History Collection. Opening an
  article from History must not add a visit or update prior visit times.
  Opening the same article through another route records a visit normally.
  Carry the origin of the opening through navigation and loading rather than
  inferring it from whichever sidebar section happens to be selected later.
  Back/Forward to an article opened from History preserves that origin and
  does not record a visit. Following a link from that article to a different
  article records a visit when the destination opens successfully.
  Bulk Mark read does not record visits.
- Show each entry once per History Collection, ordered by its latest qualifying
  visit within that period. A qualifying visit in a later year does not remove
  the article from a prior year's Collection.
- Provide Today, Last 7 days, Last 30 days, YTD, and one Collection per prior
  year with recorded history. The periods overlap; an article may appear in
  multiple time-window Collections.
- Use local calendar boundaries for Today, YTD, and annual Collections, and
  elapsed time for Last 7 days and Last 30 days.
- Allow History Collections to be pinned through the central pin store.
  Disabling History hides its shortcuts without deleting their pins; enabling
  it restores their visibility. Opening a History shortcut has History origin.
- In History Collections, hide the Unread filter and treat a retained Unread
  selection as All. Keep All, Saved, and text filtering available without
  changing the retained reading-state filter for other Collections.
- Preserve recorded history on disk across application restarts, including
  while recording is disabled. Retain history indefinitely until cleared.
- Scope recorded history to its library and include it in library backups.
  Keep authoritative history outside the disposable derived database; recovery
  must preserve it and rebuild any derived history queries from it.
- Hide trashed articles from fresh History queries while retaining their visits;
  Restore makes those visits visible again. Permanent article deletion removes
  its recorded history. Preserve the established list-stability and permanent
  deletion behavior.
- Provide a separate **Clear History** button in Settings that removes all
  recorded reading history without changing the recording preference. Keep
  the button enabled whenever recording is enabled, including when history is
  empty. When recording is disabled, enable the button only if history exists
  on disk; otherwise disable it and show helper text explaining that there is
  no history on disk.
- In read-only libraries, allow History browsing when enabled but skip visit
  writes. Recording, preference changes, pin changes, and Clear History require
  library write access. This takes precedence over the button's normal enabled
  state; explain unavailable actions without preventing article reading.
- Keep reading history local and out of logs and diagnostics.
- Use the same library-scoped History data for Back/Forward and History
  Collections, including across launches. The History preference and Clear
  History action govern both uses of the saved data. Resolve saved destinations
  against local library content and avoid automatic remote fetches. Preserve
  History-origin suppression when moving through saved destinations.
- Increment the library storage minor version while the app remains at major
  version 0.

- Persist local destinations that the router adds to its Back/Forward path,
  including collection-only routes and annotation selections. Apply router
  replacements to the current destination. Preserve collection context and
  opening origin. Only successful article opens contribute to visit counts.
- Skip saved article and annotation destinations in Trash when traversing.
  Retain those destinations so Restore makes them traversable again. Remove
  them on permanent deletion. If a saved collection is unavailable but its
  article is still available, open the article under All items. Skip a
  collection-only destination that is unavailable.
- Persist the navigation position. On launch, show the normal startup view
  and resume traversal from the saved position. In A → B → C, if the user
  quit at B, the first Back opens A and the first Forward opens C.
- With History disabled, use ordinary session navigation without recording
  visits, destinations, or cursor changes. Re-enabling resumes the saved path
  and cursor. While enabled in read-only mode, traverse the saved path with
  session-only navigation changes and leave the persisted history untouched. Clear History removes visits and the saved navigation
  path. Keep the current view open as a session-only starting point.
  The next eligible navigation starts the new saved path.
- After going Back, a new destination discards the Forward path and
  preserves recorded visits. In A → B → C, going Back to B and opening D
  leaves A → B → D in the navigation path. C stays in its History Collections.
  Discard saved Forward destinations only when the new destination qualifies
  for persistence. If D fails to open, C remains available via Forward after
  relaunch, even though the failed attempt may change session navigation.

- Apply the existing ListView navigation rule to Feed, Topic, Site, All items,
  and History Collection browsing. Opening a collection alone does not add a
  Back/Forward destination or clear Forward. Persist collection context on
  eligible destinations, including existing Tag selection routes.
- Keep unresolved URL-only article routes in the session. Persist a route
  once a successful open resolves it to a locally readable Entry or PDF.
  During saved traversal, skip missing local content and missing annotations.
  Do not initiate remote fetches or remote image recovery during replay.
- Settings Clear History clears reading visits and saved navigation only.
  Keep the native website-data action and label it **Clear Website Data**
  so users can tell the two operations apart.
- While History is enabled, keep annual shortcuts readable as empty
  Collections when no qualifying visits remain after clearing, deletion,
  or Trash. List years with qualifying visits in the History expander.
  Retain pins and apply the usual History visibility rule when disabled.

## Remaining work

- Implement the authoritative history store, library-scoped preference, and
  derived period queries using library paths, writer serialization, and
  recoverable source-first writes. Keep recording and listing bounded in
  memory at the declared design scale despite indefinite on-disk retention.
- Carry visit origin and successful-open completion through article navigation,
  Back/Forward, shortcuts, and link following. Add the History expander,
  Collection navigation, filters, pin targets, and Settings controls.
- Verify period boundaries and overlap, repeat visits across years, origin
  suppression, successful versus failed openings, filters, library isolation,
  backup/recovery, restart persistence, pause/resume, and Clear History button
  states. Cover read-only libraries, pin visibility, Trash/Restore, permanent
  deletion, interruption, and writes racing with clearing or disabling.
- Verify relaunch from the middle of the path, collection and annotation
  destinations, traversal across a trashed and restored article, and the
  session-only starting point after Clear History.
- Document History ownership, recording semantics, Settings, navigation,
  retention, and the storage-format change in durable documentation.

## References

- [Navigation](../../../xaga/main/src/hooks/useRouter.tsx)
- [Secure by Default](https://github.com/reedable/reedable/blob/main/docs/principles/secure_by_default.md)
- [Collections](../../../xaga/main/docs/architecture/library/organization_model.md#collections-and-identity)
- [ListView behavior](../../../xaga/main/docs/architecture/interface/list_view.md)
- [Library pins](../../../xaga/main/docs/architecture/library/pins.md)
- [Library layout](../../../xaga/main/docs/architecture/library/library_layout.md)
- [Design scale](../../../xaga/main/docs/architecture/runtime/design_scale.md)
