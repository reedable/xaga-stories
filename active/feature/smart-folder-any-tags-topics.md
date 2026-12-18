# Choose All or Any for Smart Folder Topics and Tags

## Summary

A Smart Folder with several Topics lists only the items in every Topic, and one
with several Tags lists only the items that have every Tag. Let the user choose
All or Any separately for Topics and for Tags, and evaluate each choice in
LanceDB. Also build every LanceDB filter in `xaga-core` in one module from
typed values, so that no value can change a filter's meaning.

### Evidence and examples

- The dialog labels the fields "In all of these Topics" and "Has all of these
  Tags", and its help text says "A result must match every criterion you set"
  (`src/components/dialogs/SmartFolderDialog.tsx:177-181`, `:200-217`).
- `Criteria` saves `topicIds`, `tagIds`, `readStatus` and `colors`, and uses
  `deny_unknown_fields` (`crates/xaga-core/src/smart_folders.rs:32-49`).
- Tags: `criteria_predicate` builds one predicate per Tag identity group and
  joins the groups with `AND` (`crates/xaga-core/src/embeddings/db/queries.rs:455-503`).
  During a committed merge a group holds both merging IDs, which are joined with
  `OR` (`crates/xaga-core/src/tags.rs:115-125`).
- Topics: `evaluate` runs `topic_matches` once per Topic, with the other criteria
  as its predicate, keeps the rows every Topic returns, and returns early when the
  intersection is empty (`crates/xaga-core/src/smart_folders.rs:483-506`).
- Colors already match any selected color (`color IN (...)`, `queries.rs:493-501`).
- The capture platform evaluates Smart Folders with `topics.every` and
  `criteria.tagIds.every` (`src/platform/capture/MockPlatform.ts:1443-1468`).
- Filter construction today:
  - Tag IDs must be canonical UUIDv4 before they are interpolated
    (`queries.rs:306-312`).
  - Smart Folder colors must be in `COLOR_NAMES` (`smart_folders.rs:157-161`),
    and they are also quoted.
  - Topic IDs only pass `is_safe_id`, which allows quotes and backslashes
    (`crates/xaga-core/src/persistence/entries.rs:96-102`). They reach
    `id = '{escaped}'` in `search_related_matching` (`similarity.rs:332-337`).
    `smart-folders.json` can be edited outside Xaga.
  - String literals are quoted by doubling single quotes inline at 20 sites:
    `embeddings/db/queries.rs` (9), `embeddings/db/mutations.rs` (9),
    `embeddings/db/similarity.rs` (1) and `library/upgrade.rs` (1). One helper,
    `id_predicate`, exists (`queries.rs:978-984`).
  - No one has checked whether doubling quotes is enough for the filter parser in
    `lancedb` 0.33, for example whether a backslash escapes a quote.

## Requirements

### All or Any

- The Smart Folder dialog offers a radio group for Topics and another for Tags,
  in the same form as Read status, with the options **Match all** and **Match at
  least one**. These labels do not use "Any", which the dialog keeps for an
  unset criterion. Each group's accessible name identifies its field, the field
  label states the current choice, and the help text no longer says that every
  selected Topic and Tag must match.
- The choice can be saved and edited whatever the number of selections. With
  fewer than two selections it does not change the results.
- `smart-folders.json` saves the choices as `topicMatch` and `tagMatch`, each
  `"all"` or `"any"`. A missing field reads as `"all"`, so existing folders keep
  their results without an upgrade step. An unknown value makes the store
  invalid, as other invalid criteria do.
- Any Tags: an entity matches when it has at least one selected Tag directly
  assigned. Each merge identity group still accepts either merging ID. The Tag
  groups are joined with `OR` inside one LanceDB predicate, which is still
  combined with the other criteria using `AND`.
- Any Topics: an entity matches when it is a member of at least one selected
  Topic. Each Topic's query keeps the other criteria as its predicate, and the
  folder takes the union of the rows, counting each row once in the members, the
  unread count and the Saved count.
- Topics, Tags, read status and colors are still combined with `AND`.
- Tag deletion and merge keep updating `tagIds` as they do now, and keep the
  folder's `tagMatch`.
- The capture platform evaluates `topicMatch` and `tagMatch` as Xaga does.
- `evaluation_in_lancedb_selects_the_items_the_saved_files_match` covers both
  values of `topicMatch` and `tagMatch` with two or more Topics and Tags, and Any
  Tags during a committed Tag merge. Its reference evaluation of the saved files
  applies the same choices.
- `e2e/smart-folders.spec.ts` covers choosing All and Any for Topics and for
  Tags, saving them, and reopening the folder with its choices, and checks the
  resulting members.
- This changes the library storage model and ships with the 0.29 minor increment,
  which is not yet released. If 0.29.0 is released before this story lands,
  increment the minor version.

### LanceDB filter safety

- First, find out whether `lancedb` 0.33 accepts a filter as a structured
  expression as well as SQL text, and how it parses string literals in SQL text,
  including quotes, backslashes and any other character that can end or escape
  a literal. Record both findings in the Xaga security architecture
  documentation.
- One module in `xaga-core` builds every LanceDB filter, for queries, row
  counts, updates and deletes, from typed values. It covers the constructs the
  filters use today, including comparisons, `IN`, `IS NULL`, `array_has_all`,
  and `AND` and `OR` grouping. If LanceDB accepts structured expressions, the
  module builds them; otherwise it builds the SQL text and quotes every value
  in the one place, correctly for the parser.
- Call sites do not write filter text. This includes the 20 places that quote
  values today and the fixed fragments, such as `Kind::predicate`,
  `visible_rows`, `saved_predicate` and the Tag filters. Column names come only
  from fixed values in the module. Code review checks that no filter text is
  written outside the module.
- Unit tests cover every construct the module offers, with ordinary values and
  hostile ones, including a single quote, a backslash followed by a quote, and
  `' OR true --`.
- Tests against a LanceDB table show that a query, a row count, an update and a
  delete built by the module with each hostile value match only that value, and
  that no other row is returned, counted, updated or deleted.
- An end-to-end test evaluates a Smart Folder whose saved Topic ID, for an
  existing Topic, contains the hostile values. The folder lists only that
  Topic's members.
- Record the rule that filters are built only by this module in the Xaga
  security architecture documentation.
- Existing behavior of the query paths is unchanged, and the full suite passes.

Decisions made during implementation (2026-12-18):

- LanceDB 0.33 accepts DataFusion expressions for queries and deletes. Its
  `expr_to_sql_string` does not quote every value safely (a value with a
  backslash before a quote escaped its literal), so Xaga never converts an
  expression to text.
- Filters are DataFusion expressions. Row counts use the Lance scanner with an
  expression filter. Updates are a `merge_insert` on `id` of rows read with an
  expression filter.
- Deriving `is_saved` for a whole table uses one fixed expression with no values,
  as before this story: batched `merge_insert` or delete-and-insert was estimated
  at minutes for two million rows, against about 6 s. No other filter text remains
  outside tests.

### Documentation and measurement

- Update "Smart Folder criteria" in `organization_model.md`, the User Guide
  section "Save criteria as a Smart Folder", and any training lesson that
  describes Smart Folder criteria. Add `topicMatch` and `tagMatch` to "Smart
  Folder criteria and Saved index state in 0.29" in `library_version.md`.
- Extend `saved_count_at_design_scale` with an Any Tags folder of at least two
  Tags. Record the result in "Smart Folder shortcut counts" in `design_scale.md`,
  stating that Any Topics, like the other Topic criteria, was not measured.

## Compliance

- **Accessibility:** both radio groups work by keyboard, announce their field and
  both choices to a screen reader, and show the selected choice in text, not color
  alone. Verify with the browser tests and by hand with VoiceOver.
- **Security:** a saved Smart Folder value, or any other value from storage or a
  caller, cannot change the meaning of a LanceDB filter
  ([Secure by Default](https://github.com/reedable/reedable/blob/main/docs/principles/secure_by_default.md#stored-content)).
  The evidence is the recorded LanceDB findings, the unit tests of the filter
  module, the LanceDB tests and the end-to-end Smart Folder test.

## Out of scope

- All or Any for colors, which already match any selected color.
- Combining Topics, Tags, read status and colors with anything other than `AND`.
- All or Any in Topic browsing and Tag browsing outside Smart Folders. Their
  LanceDB filters are still covered by the filter-safety requirements.

## References

- [Smart Folder store and evaluation](../../../../xaga/main/crates/xaga-core/src/smart_folders.rs)
- [LanceDB filter construction](../../../../xaga/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [Topic membership query](../../../../xaga/main/crates/xaga-core/src/query/topics.rs)
- [Smart Folder dialog](../../../../xaga/main/src/components/dialogs/SmartFolderDialog.tsx)
- [Capture platform](../../../../xaga/main/src/platform/capture/MockPlatform.ts)
- [Smart Folder criteria](../../../../xaga/main/docs/architecture/library/organization_model.md#smart-folder-criteria)
- [Handling persisted content](../../../../xaga/main/docs/architecture/security/handling_persisted_content.md)
- [Smart Folder shortcut counts](../../../../xaga/main/docs/architecture/runtime/design_scale.md#smart-folder-shortcut-counts)
