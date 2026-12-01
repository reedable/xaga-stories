# Smart Folder

Save a named set of criteria as a reusable library view. Opening the Smart
Folder shows the library items that currently match those criteria. Its
membership changes as the library changes.

## Draft requirements

- Let users save the criteria behind a view under a name and reopen it
  later without rebuilding the filter.
- Store the criteria and their scope. Derive membership from the library
  when the view is opened and follow the applicable ListView update rules
  while it is open.
- Allow criteria to combine, such as a collection scope, selected tags,
  free text, and read or bookmark state. Preserve the meaning of the
  underlying criteria, including AND for the combined text and tag filter.
- Let users inspect and edit the saved criteria, rename the view, and
  remove the Smart Folder without deleting its matching items.

## Examples

- **Read later:** tag articles `Read later` and save a Smart Folder for
  that tag and Unread. Articles qualify when tagged and stop qualifying
  when read.
- **Research from a Feed:** save the Feed scope, the `Research` tag, and
  the text filter `protocol` so the same combination can be revisited.

## Questions for review

- Which scopes and criteria should the first version support? Consider
  ordinary list filters and semantic Search separately.
- Where should users create and open Smart Folders? Should they be pinnable
  alongside other library views?
- How should saved criteria behave when a referenced Feed, Topic, Site, or
  Tag becomes unavailable, or indexing is disabled?
- Does a read-later workflow also need reminders? A Smart Folder supplies
  the list. Reminder timing and delivery are separate questions.

## References

- [Finder Smart Folders](https://support.apple.com/en-ie/guide/mac-help/mchlp2804/27/mac/27)
- [ListView behavior](../../xaga/docs/architecture/list_view.md)
- [Combined text and tag filter](../available/enhancement__tags--filter-current-list.md)
- [Sidebar and EntityList filter review](../available/spike__tags--filter-cohesion.md)
