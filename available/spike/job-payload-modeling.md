# Define rules for messages that carry IDs and state

## Summary

Some indexing messages carry typed entity references and state patches, and
others carry raw ID strings. The rule governing those choices is implicit, and
content-carrying messages contribute to fresh-recovery memory growth.

### Evidence and examples

`SyncState` carries an `EntityRef` and a `StatePatch`, and `Delete` carries an
`EntityRef`. `SyncStateBatch`, `DeleteBatch`, `DeleteTag`,
`ContinueTagConversion`, `SyncBookmark` and `ReconcileArticleTrash` carry raw
`String` IDs (`crates/xaga-core/src/embeddings/service.rs:55-173`).

## Sequencing

Start after [`record-types` part 2](../feature/record-types--2-generic-messages.md),
which settles the messages that carry domain objects.

## Requirements

- Carry authoritative objects when work depends on the producer's committed view
  and rereading could observe different state.
- Carry intent or typed identity when the consumer must apply a narrow mutation
  to its current row.
- Keep payloads type-safe across entity kinds; consistency does not require
  collapsing semantically different messages.
- Account for queue memory, ownership, retries, and stale-data behavior.

## Remaining work

- Classify each message that carries IDs or state by authoritative input,
  mutation intent, and required consumer state.
- Identify raw identifiers that should become typed relationship payloads.
- Revisit the decisions of `record-types` part 2 where this classification calls
  them into question.
- Coordinate the payload rule with bounded fresh-recovery dispatch.
- Present the model and migration cost for decision.

## References

- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/pipeline.rs`
- `docs/architecture/runtime/carry_intent_end_to_end.md`
- [Fresh-reindex memory investigation](../../available/spike/fresh-reindex-memory-ceiling.md)
