# Review application and CLI call paths

## Summary

Identify complete UI-to-Tauri-to-core and CLI-to-core routes that have no consumer, duplicate another route, or place work in the wrong layer. Symbol-level dead-code analysis does not detect an unnecessary route whose individual symbols call one another.

### Evidence and examples

The layer rule is in `docs/architecture/runtime/layer_ownership.md`: core
implements logic and file operations, Tauri command handlers coordinate writes
and queued work, and the CLI handles presentation and database management. The
surfaces to cover: 153 occurrences of `#[tauri::command` under `src-tauri/src`
(including any test-only), the allowlist in `src-tauri/src/command_policy.rs`,
the 656-line `src/platform/Platform.ts`, and eight CLI subcommand groups in
`crates/xaga-cli/src/main.rs:31–45` (feeds, articles, topics, bookmarks,
embeddings, images, library, config).

## Requirements

- Cover every registered Tauri command, every `Platform` method, and every CLI subcommand.
- Evaluate ownership against `docs/architecture/runtime/layer_ownership.md`.
- Distinguish an unused route from a supported route used only by diagnostics, maintenance, or tests.
- Do not remove or move a route until its consumers and ownership are verified.

## Remaining work

- Map each frontend `Platform` method through its Tauri command to core operations and identify unmatched methods or commands.
- Map each CLI subcommand to its core operations and identify duplicated orchestration or presentation logic below the CLI layer.
- Present each unnecessary or misplaced route with its consumers and removal or relocation consequences for decision.
- Replace this spike with implementation tasks after that decision. Implementation verifies affected UI, IPC allowlists, CLI parsing, and tests.

## References

- `docs/architecture/runtime/layer_ownership.md`
- `src/platform/Platform.ts`
- `src/platform/TauriPlatform.ts`
- `src-tauri/src/commands/`
- `crates/xaga-cli/src/cmd/`
- `crates/xaga-core/src/`
