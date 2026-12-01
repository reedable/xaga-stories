# Smart Folder

Save a named set of criteria as a reusable library view. Opening the Smart
Folder shows the library items that currently match those criteria. Its
membership changes as the library changes.

## Draft requirements

- Let users save the criteria behind a view under a name and reopen it
  from Shortcuts without rebuilding the filter. Shortcuts and Smart Folders
  are available only while indexing is enabled.
- Create Smart Folders from the existing Shortcuts section header action,
  alongside creation of regular shortcut groups.
- Store the criteria. Derive membership from the library when the view is
  opened and follow the applicable ListView update rules while it is open.
- Combine all supplied criteria with AND:
  - Topics: reference every selected Topic by its stable ID. Use the same
    membership logic as Topic browsing so changes to that logic apply to
    Smart Folders automatically.
  - Tags: match every selected Tag by its stable ID. Resolve its current
    name for display so renaming a Tag leaves the criterion intact.
  - Read status: match Read or Unread, as selected.
  - Colors: match any selected color.
  - Document type: match Text or PDF, as selected.
  - Date range: match a relative or absolute range against the effective
    date used for display. Share one date-precedence rule with display. The
    current order is updated, published, then created. Changes to the rule
    apply to both uses.
- Let users inspect and edit the saved criteria, rename the view, and
  remove the Smart Folder without deleting its matching items.
- Before deleting a Tag or Topic, warn the user by naming the Smart Folders
  that reference it. After deletion, those folders enter an informational
  Error state and remain unusable until the user updates their criteria.
  Keep the affected folders visible in Shortcuts while indexing is enabled.
  Show the state on the folder and explain which criterion needs attention.
  The deletion warning is the point at which Xaga calls for attention; the
  later Error state requires no additional alert.
- Treat a Tag merge as deletion of the retired Tag ID for Smart Folders.
  Name affected folders in the merge warning and put them in Error after
  the merge. Criteria that reference the surviving ID remain usable.

## Examples

- **Read later:** tag articles `Read later` and save a Smart Folder for
  that tag and Unread. Articles qualify when tagged and stop qualifying
  when read.
- **Recent research PDFs:** match every selected Topic and Tag, PDF
  documents only, either blue or green, and a relative date range.

## Questions for review

- Which relative ranges should the UI offer?
- Consider renaming shortcut Group to Folder in the UI so the creation
  choices can read Folder and Smart Folder.
- Does a read-later workflow also need reminders? A Smart Folder supplies
  the list. Reminder timing and delivery are separate questions.

## References

- [Finder Smart Folders](https://support.apple.com/en-ie/guide/mac-help/mchlp2804/27/mac/27)
- [Shortcuts header action](../../xaga/src/components/sidebar/ShortcutList.tsx)
- [Display date precedence](../../xaga/src/utils/formatDate.ts)
- [ListView behavior](../../xaga/docs/architecture/list_view.md)
- [Combined text and tag filter](../available/enhancement__tags--filter-current-list.md)
- [Sidebar and EntityList filter review](../available/spike__tags--filter-cohesion.md)
