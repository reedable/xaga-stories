# Privacy presets: Permissive, Vigilant, Paranoid

Let users choose a privacy posture once instead of working through each switch
in **Settings → Privacy**. A preset is a shortcut: it
sets the individual controls once, and they stay visible and editable. It is not
a mode, so no behavior depends on which preset was chosen, only on the settings
themselves. When the settings match no preset, Settings shows **Custom**. A
later release that changes a preset does not change anyone's saved settings.

- **Permissive**: articles look and work as publishers intended. Publishers and
  image hosts can learn more about the reader.
- **Vigilant**: today's defaults, and the preset for new users. Text is readable
  without image requests or publisher scripts.
- **Paranoid**: Xaga contacts as few servers and keeps as few traces as it can,
  even when articles, Feeds, or whole features stop working. It does not index
  the library or keep reading history.

A possible starting point:

| Setting | Permissive | Vigilant | Paranoid |
| --- | --- | --- | --- |
| Load remote images | On | Off | Off |
| Save article images for offline viewing | On | Off | Off |
| Allow publisher JavaScript | On | Off | Off |
| Allow IndexedDB | On | Off | Off |
| Enable EasyPrivacy | On | On | On |
| Allow compressed feed transfers | On | Off | Off |
| Send referring URLs for feed redirects | Off | Off | Off |
| Keep main window state between launches | On | Off | Off |
| Keep website sessions | Listed sites | Listed sites | None |
| Maximum feed redirects | 3 | 3 | 0 |
| Index documents | On | On | Off |
| Record reading history | On | Off | Off, and cleared |

## Paranoid does not index

Leaving the library unindexed is the largest step between presets. The index is
a second, queryable copy of what the user reads and annotates, and semantic
search needs a model downloaded from Hugging Face, which sees the user's IP
address. Without an index, Xaga reads the saved files directly.

The cost is large too. Text Search, Topics, Smart Folders, Sites, Tags,
Favorites, the Inspector, and unread counts become unavailable, and browsing can be slower.
All Items, Feeds, Trash, and the list's text Filter still work. The user should see this list before confirming Paranoid.

Turning indexing off today stops index work but keeps the existing index, so
switching to Paranoid would also need to delete it to remove that copy. The
index can be rebuilt from the library files if the user switches back. The
saved articles and annotations themselves remain readable on disk unless the
library is [encrypted](#paranoid-encrypts-the-library).

## Paranoid does not keep history

Recording is already off by default, so the difference from Vigilant is what
happens to history the user has. Turning **Record reading history** off only
pauses recording and hides the History Collections; saved visits stay in the
library and return when it is turned back on. Paranoid would keep nothing:
choosing it clears saved visits and Back/Forward history, as **Clear History…**
does today, and records no more. Back and Forward could still work within a
session without being saved.

Unlike the index, history cannot be rebuilt. The user should confirm the
deletion, and switching back to another preset does not restore it.

## Paranoid encrypts the library

Without an index or history, the main thing left to read is the library itself:
articles, annotations, Topics, and Feed subscriptions in plain files.
Encrypting them would protect a library that reaches a backup, a synced folder,
or another person with access to the files. FileVault covers a lost or stolen
Mac that is locked or off, but not those copies. Neither protects against
software that can read Xaga's memory or keys while the library is open.

Xaga does not support encryption today, partly because much of the library's
content is also stored unencrypted in the index. Encrypting only the files would
leave that copy readable. Paranoid removes the index, and with it that obstacle,
so encryption becomes worth considering there.

This is a larger commitment than the other Paranoid changes:

- The library stops being plain files that other editors, search tools, and
  scripts can read. That is a promise in Xaga's README and part of what owning
  the data means today.
- Losing the key means losing the library. Keeping the key in the macOS
  Keychain is convenient but ties access to that account; a passphrase travels
  with the library but can be forgotten. Either needs a recovery path.
- It converts every file, and must survive interruption. Plain copies can remain
  in earlier backups, upgrade archives, and storage snapshots.
- [File names reveal what the user saved](#names-that-identify-articles), so
  encrypting only the contents is not enough. Sizes and dates can reveal
  information too.
- Browsing without an index reads files directly, so decryption adds to the
  slowest path.

Encryption is offered only when **Index documents** and **Record reading
history** are both off. An encrypted library with a readable index gives false
security: anyone who looks beside the files finds much of the same text. A
warning does not fix that.

Turning those settings off is not enough, because today both keep their existing
data. Encrypting also deletes the index and saved history. While the library is
encrypted, both settings stay off and explain why; turning either on means
decrypting the library first. Paranoid sets all three together, and a user on
another preset can reach the same state one setting at a time. An export to
plain files should always be available.

The index is the obvious leak, but any other readable copy has the same effect.
Do not ship encryption until every place Xaga writes library content has been
found and either encrypted, removed, or named to the user. Check saved window
state, logs, temporary files, upgrade archives, and PDFs opened in another app.

### Names that identify articles

Many names in a library are the first 12 hexadecimal characters of the SHA-256
of a URL, with no secret involved. Someone who suspects the user read a
particular article can hash its URL and look for the name, without decrypting
anything.

- **Reading history** is the worst case. Each visit is stored under the
  article's ID in a file named for the time, so a match can show that the user
  opened the article, and when. This is why history must be off and deleted
  before encryption is offered. A keyed hash does not make history safe: the
  visit times still show when the user was reading something, even if the
  article cannot be identified.
- **Article, PDF, and image files** allow the same check. A match shows that the
  library holds the article, though not that the user read it. Articles whose
  ID comes from their Feed can be matched if that ID is known.

**Requirement: an encrypted library must name files with a keyed hash, using a
secret key.** An ordinary salt is not enough. A salt stored in readable form lets
the same person add it to the suspected URL, hash that, and find the match.

```text
today:      name = SHA-256(url)
encrypted:  name = HMAC-SHA-256(name key, url)
```

- Derive the name key from the library's encryption key, and never store it in
  readable form. With the library unlocked, Xaga can still go straight from a URL
  to its file.
- Apply this to every name that identifies content: articles, PDFs, images,
  Feeds, and website icons. IDs supplied by a Feed need it too.
- Encrypting an existing library renames its files and updates the references
  between them. No old name may remain.

### Times that reveal reading

Turning history off does not remove every record of when the user was reading.
Opening an unread article marks it read by rewriting its file, so the file's
modification date shows about when it was opened. Encryption and keyed names do
not hide that date, and synced copies and backups can keep a series of them.

**Current direction: write nothing when an article is opened.** An encrypted
library does not save read state on opening, so there is no new date to hide.
Articles stay unread unless the user marks them.

### Alternatives for hiding times

Setting every modification date to a fixed value is only a partial fix:

- The file system keeps a separate change time that apps cannot normally set.
  Folder dates, snapshots, and system logs can show activity too.
- Sync services and backups can record when they received a changed file.
- Backup and sync tools that compare size and modification date could miss a
  real change and keep an outdated copy.

Randomly re-encrypting files as decoys would make one file's date weaker
evidence. The same text encrypts to different bytes each time, so a decoy can
look like a real edit. Changing only the date would not: comparing two copies
shows that the content is the same. Random re-encryption still has weaknesses:

- Decoys written only while Xaga is open hide which article changed, but still
  show when Xaga was in use. Hiding that needs a schedule unrelated to the
  user's activity, even while Xaga is closed.
- A real edit that changes a file's size can stand out from decoys that do not.
- Each decoy is synced and backed up again, and rewrites user data for no other
  reason, which adds a chance of sync conflicts or damage.

Consider it only for writes that cannot be avoided, such as annotations, and not
in a first version.

Saving an annotation or a newly downloaded article body still leaves a time. The
setup sequence should say so instead of promising that no trace remains.

## Turning on Paranoid

Choosing Paranoid opens a short sequence instead of applying immediately.
Nothing changes until the last step, and the user can cancel before then.

1. **Explain the consequences**, grouped by whether they can be undone:
   - Unavailable while Paranoid is on: Text Search, semantic search, Topics,
     Smart Folders, Sites, Tags, Favorites, the Inspector, and unread counts.
     These features return if the user leaves Paranoid.
   - Deleted permanently: reading history.
   - Changed on disk: library files are encrypted, and other apps can no longer
     read them.
2. **Show a recovery key** and ask the user to print it or save it in a password
   manager. Say plainly that without the key or this Mac's Keychain, nobody can
   open the library, including Xaga's developers.
3. **Check that the user has the key** by asking for part of it. A checkbox is
   too easy to click past.
4. **Convert the library**: encrypt and verify the files, then delete the index
   and history. An interrupted conversion resumes or returns to the original
   library.

The recovery key is for emergencies. Day to day, the Keychain unlocks the
library. Printing can leave a copy in a print queue or a saved PDF, so the
screen should mention that. The user should be able to replace the recovery key
later if a printed copy is lost.

Leaving Paranoid needs its own confirmation, because it decrypts the files and
rebuilds the index.

## Other behavior to consider

Paranoid could also cover refreshing Feeds at startup and fetching an article
without an explicit request.

## Open questions

- Can a user choose Paranoid without encryption, for example to keep using other
  editors with the library?
- Does each library have its own recovery key?
- What happens to earlier plain copies, such as upgrade archives beside the
  library? Xaga can list the ones it made, but not backups made elsewhere.
- Does Paranoid suspend the list of sites with kept sessions, or clear it?
  Switching back should not lose the user's list. Data already saved by
  websites also stays on disk unless the user clears it.
- Indexing and reading history are set per library, while the Privacy settings
  apply to all libraries. Does a preset set the per-library controls only for the
  open library? Settings would then need to show which libraries still differ.
- Do **Allow unencrypted HTTP** and **Allow HTTPS connections on other ports**
  stay outside presets? They are security protections, and Permissive should not
  quietly weaken them.
- Permissive relaxes several protections for every site at once, while
  [Secure by Default](https://github.com/reedable/reedable/blob/main/docs/principles/secure_by_default.md)
  asks for narrow exceptions. Is listing each consequence before the user
  confirms enough, or should Permissive apply per site or per Feed?
- Do the names set the right expectations? "Paranoid" may sound like a judgment
  of the user, and may promise more than Xaga can enforce: WebKit can bypass the
  proxy for some local requests.

## References

- [The User Owns the Data](https://github.com/reedable/reedable/blob/main/docs/principles/user_owns_data.md)
- [Reading history in the User Guide](../../../xaga/main/docs/user_guide.md#revisit-articles-with-history)
- [Index documents in the User Guide](../../../xaga/main/docs/user_guide.md#index-documents)
- [Data ownership and derived indexes](../../../xaga/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
- [Privacy settings in the User Guide](../../../xaga/main/docs/user_guide.md#privacy)
- [User-controllable trade-offs](../../../xaga/main/docs/architecture/security/fetching_remote_content.md#user-controllable-trade-offs)
- [Settings and defaults](../../../xaga/main/src-tauri/src/settings.rs)
