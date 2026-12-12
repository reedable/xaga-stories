# Read-model abstraction over the LanceDB cache

## Summary

Commands and queries call `EmbeddingsDb` directly even though durable files are authoritative and LanceDB is a derived read model. Decide whether a cache-oriented interface would clarify ownership or only add indirection.

### Evidence and examples

`EmbeddingsDb` is used directly in `src-tauri/src/commands/library.rs`,
`src-tauri/src/commands/annotations.rs`,
`crates/xaga-core/src/query/entities.rs`, and
`crates/xaga-core/src/query/sites.rs`. The list comes from a search for the type
name in the commands and query directories; the inventory step confirms it.

## Requirements

- Preserve the distinction between authoritative persistence and derived reads.
- Define an interface around consumer needs rather than mirroring every LanceDB method.
- Do not introduce an unused alternate implementation solely to justify a trait.
- Account for freshness, unavailable-cache, and rebuilding states.

## Remaining work

- Inventory direct database consumers and group their required read shapes.
- Compare concrete application services, a trait boundary, and retaining direct access with clearer naming.
- Identify how projected and paginated reads would affect the proposed surface.
- Present the options and migration cost for decision.

## References

- `crates/xaga-core/src/embeddings/db/mod.rs`
- `crates/xaga-core/src/query/entities.rs`
- `crates/xaga-core/src/query/sites.rs`
- `src-tauri/src/commands/library.rs`
- `src-tauri/src/lib.rs`
- `src-tauri/src/commands`
- [Data ownership and derived indexes](../../../../xaga/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
