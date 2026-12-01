# Set a default article view per Feed

## Summary

Let users choose Summary or Reader for articles opened from a specific
Feed, with the global Default article view as the fallback.

### Evidence and examples

Use Summary for xkcd to see the Feed-provided comic, and Reader for BBC
articles. The same article can be opened from different Feeds, so use the
Feed the user opened it from.

## Requirements

- Offer Use global default, Summary, and Reader in Feed settings.
- Store the preference with the local Feed record and preserve it through
  refresh and reopening. Existing Feeds inherit the global default.
- Use the opening Feed’s preference for both article loading and reading
  pane presentation. Opening an article without a Feed context uses the
  global default. Preserve the opening context through Back/Forward.
- Clearing a Feed override restores inheritance. Changing a Feed override
  leaves the global setting intact. Preserve existing fallback when the
  preferred article content is unavailable.
- Apply library write restrictions to editing the preference. Increment the
  library storage minor version while the app remains at major version 0.

## Remaining work

- Add the Feed setting and local persistence. Share effective-view
  resolution between article loading and presentation.
- Verify inheritance, both explicit choices, clearing an override, opening
  the same article from different Feeds and from All items, Back/Forward,
  refresh, and read-only behavior. Update the User Guide and storage docs.

## References

- [Default article view](../../xaga/docs/user_guide.md)
- [Feed settings dialog](../../xaga/src/components/dialogs/EditFeedDialog.tsx)
- [Article loading and view selection](../../xaga/src/components/content/EntityView.tsx)
- [ListView navigation](../../xaga/docs/architecture/list_view.md)
