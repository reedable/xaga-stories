# Shared read handle under concurrent load

## Summary

Application reads share the embedding service's cloned LanceDB handle while the service writes through it. Behavior and throughput under concurrent reads, writes, compaction, and version advancement have not been measured at the design target.

### Evidence and examples

While the embedding service runs, `read_handle()` returns a clone of the
writer's `EmbeddingsDb`, which the code describes as sharing its table state
(`crates/xaga-core/src/embeddings/service.rs:299–302`, `:381–385`). Without a
service, because the model is missing or the instance is read-only, the app opens
a separate read-only connection (`src-tauri/src/startup.rs:744–748`, `:851`),
which sees later commits only after `reload()`
(`crates/xaga-core/src/embeddings/db/lifecycle.rs:224–231`). The comment on
`embeddings_read` describes only the second case (`src-tauri/src/lib.rs:119–121`).
`src-tauri/src/commands/tags.rs:291` and `:312` call `reload()` on every read.
This spike concerns the first case. Not yet verified: whether `reload()` on the
shared clone changes the service's own view.

## Requirements

- Verify thread safety and snapshot behavior from LanceDB guarantees and observed tests.
- Measure contention separately from query execution and result materialization.
- Preserve the rule that compaction advances the shared handle before pruned versions become unavailable.
- Do not add pooling or per-request connections without evidence that the shared handle is the bottleneck.

## Remaining work

- Build a workload covering simultaneous list, similarity, state, write, and compaction operations.
- Measure latency, throughput, failures, and visible version behavior at representative scale.
- Compare the shared handle with additional read handles only if contention is demonstrated.
- Present the measured concurrency and freshness behavior, and any option, for decision. Record the chosen contract in durable documentation after that decision.

## References

- `crates/xaga-core/src/embeddings/db/mod.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `src-tauri/src/lib.rs`
- `docs/architecture/runtime/design_scale.md`
