# Add a skill that audits verb consistency

## Summary

Add a skill under `skills/maintenance/` that audits a repository's identifiers
and prose for verbs used without a defined meaning, or for the same operation
named with different verbs. The skill drafts a story in the project's backlog
with the findings and candidate rename sets. It does not rename anything.

### Evidence and examples

Xaga's indexing and recovery code uses `sync`, `reconcile`, `repair`,
`recover`, `embed`, and `upsert` without defined boundaries.

- `sync_entry_row`, `sync_topic_row`, and `sync_annotations` update derived
  rows.
- `reconcile_topic_membership` applies a full membership diff.
- `repair_entity_embeddings` scans for drift. Recovery orchestrates the
  repairs, and CLI prose describes recovery as reconciliation.
- `embed_entry_vector` and `embed_topic_vector` differ from `embed_feed`.
- The `UpsertEntry` and `UpsertTopic` jobs do more than a database upsert.

## Requirements

- Read the project's instructions and its vocabulary documents, including the
  shared [naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md), before
  auditing.
- Inventory each audited verb in function names, job and event variants,
  comments, logs, CLI commands, CLI help, and durable documentation. Record
  the location of each use.
- Identify the operation each use performs by reading its code. Report where
  one verb names different operations and where different verbs name the same
  operation. Keep distinct names where operations differ materially.
- Draft the findings as a story in the project's backlog, following the
  [story workflow](https://github.com/reedable/reedable/blob/main/docs/development/story-workflow.md). Present
  coherent rename sets, with their effects on code, tests, logs, CLI text, and
  documentation, for the user's decision.
- Leave decisions to the user. The skill does not choose a rename set, add a
  verb to a vocabulary document, or change code, tests, or documentation
  outside the drafted story. Verbs the vocabulary documents do not define are
  reported as findings.
- Follow the [Assistant role](https://github.com/reedable/reedable/blob/main/docs/assistant-role.md) as other
  Reedable skills do.

## Compliance

The skill applies the [Decision Ownership principle](https://github.com/reedable/reedable/blob/main/docs/principles/decision_ownership.md).
Review the skill to verify that it presents options and leaves vocabulary and
naming decisions to the user.

## Out of scope

- Renaming code, jobs, logs, CLI text, or documentation.
- Adding verbs to a project's vocabulary documents.
- Auditing nouns.

## References

- [Naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md)
- [`sweep-dead-code`](https://github.com/reedable/reedable/blob/main/skills/maintenance/sweep-dead-code/SKILL.md) and
  [`sweep-hotspot`](https://github.com/reedable/reedable/blob/main/skills/maintenance/sweep-hotspot/SKILL.md), existing
  audit skills
- Xaga's `docs/conventions/vocabulary/semantic_vocabulary.md`,
  `docs/conventions/vocabulary/conventional_vocabulary.md`,
  `crates/xaga-core/src/embeddings/pipeline.rs`,
  `crates/xaga-core/src/embeddings/service.rs`,
  `crates/xaga-core/src/recovery/`, and
  `crates/xaga-cli/src/cmd/embeddings.rs`
