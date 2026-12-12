# Add a skill that audits verb conformance

## Summary

Add a skill under `skills/maintenance/` that audits a repository's identifiers
and prose against the project's vocabulary documents. It reports verbs the
vocabulary does not define and verbs used for an operation other than their
defined meaning. It drafts a story in the project's backlog with the findings
and the renames that conform to the vocabulary. It does not rename anything.

### Evidence and examples

Xaga's indexing and recovery code uses `sync`, `reconcile`, `repair`,
`recover`, and `embed`. The shared naming vocabulary does not define them. It
defines `upsert` as creating or updating a database row.

- `sync_topic_row` updates the topic row when it changed, without the embedder
  (`crates/xaga-core/src/embeddings/pipeline.rs:539`). The comment on
  `sync_annotations` says it "reconciles" annotation rows without the embedder
  (`pipeline.rs:111`).
- `reconcile_topic_membership` diffs a topic's member IDs against the recorded
  ones and writes the difference (`pipeline.rs:693`).
- `repair_entity_embeddings` walks the saved files and compares them with
  LanceDB (`crates/xaga-core/src/recovery/embeddings.rs:25`). The CLI help for
  `Recover` says "Reconcile LanceDB with the filesystem"
  (`crates/xaga-cli/src/cmd/embeddings.rs:37`).
- `embed_entry_vector` and `embed_topic_vector` store only the vector, while
  `embed_feed` writes the whole feed row (`pipeline.rs:565`, `pipeline.rs:650`,
  `pipeline.rs:949`).
- The `UpsertEntry` job syncs the row and queues `EmbedEntry`. The `UpsertTopic`
  job syncs the row, reconciles membership, and queues `EmbedTopic`
  (`crates/xaga-core/src/embeddings/service.rs:1221`, `service.rs:1293`).

## Requirements

- Read the project's instructions and vocabulary documents before auditing:
  the shared [naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md)
  and the project's own. The vocabulary is the standard. The skill does not
  derive its own.
- Inventory the verbs in function names, job and event variants, and CLI
  commands. Inventory the same words in comments, logs, CLI help, and durable
  documentation. Record the location of each use.
- Report each verb the vocabulary does not define. For each use, identify the
  operation by reading its code, and name the defined verb that matches it or
  state that none does.
- Report each use of a defined verb for an operation other than its defined
  meaning, and each operation named with different verbs. Keep distinct names
  where operations differ materially.
- Draft the findings as a story in the project's backlog, following the
  [story workflow](https://github.com/reedable/reedable/blob/main/docs/development/story-workflow.md).
  Present the conforming renames, with their effects on code, tests, logs, CLI
  text, and documentation, for the user's decision.
- Leave decisions to the user. The skill does not choose a rename, edit a
  vocabulary document, or change code, tests, or documentation outside the
  drafted story. Where no defined verb fits an operation, the finding says so
  and leaves the response to the user.
- Follow the [Assistant role](https://github.com/reedable/reedable/blob/main/docs/assistant-role.md)
  as other Reedable skills do.
- Verify the skill by running it on Xaga's indexing and recovery code:
  `crates/xaga-core/src/embeddings/`, `crates/xaga-core/src/recovery/`, and
  `crates/xaga-cli/src/cmd/embeddings.rs`. The run produces a drafted story in
  the Xaga stories backlog that lists every verb in that scope the vocabulary
  does not define, with each location, and includes the verbs named in
  Evidence and examples.

## Compliance

The skill applies the [Decision Ownership principle](https://github.com/reedable/reedable/blob/main/docs/principles/decision_ownership.md).
Review the skill to verify that it presents options and leaves vocabulary and
naming decisions to the user.

## Out of scope

- Renaming code, jobs, logs, CLI text, or documentation.
- Editing a project's vocabulary documents.
- Auditing nouns.

## References

- [Naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md)
- [`sweep-dead-code`](https://github.com/reedable/reedable/blob/main/skills/maintenance/sweep-dead-code/SKILL.md) and
  [`sweep-hotspot`](https://github.com/reedable/reedable/blob/main/skills/maintenance/sweep-hotspot/SKILL.md), existing
  audit skills
- Xaga's `docs/conventions/vocabulary/semantic_vocabulary.md`,
  `docs/conventions/vocabulary/conventional_vocabulary.md`, and
  `crates/xaga-cli/src/cmd/embeddings.rs`
