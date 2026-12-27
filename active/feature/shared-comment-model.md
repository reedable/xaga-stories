# Give comments one shared model

## Summary

Model a comment once, as a capability that articles, annotations, and Notes share.
Use one name, `comment`, from the article file to the UI, and one meaning for "none".

No shared type says that something has a comment, so comments were modeled twice:

- An `Annotation` is a `Document`, and its comment is the mandatory `content`. No
  comment is `""`.
- An `Article` already uses `content` for its body, so its comment is an optional
  `note`. No comment is `None`.

### Evidence and examples

- Article files store both kinds of comment under `note`: one at the top level, and
  one in each entry of `annotations`.
- `md.rs` and the `set_article_note` command convert between `""` and `None`.
- `src/platform/native/payloads.ts` turns the `null` that Rust sends for a missing
  color, summary, or date into `undefined`. `Entry.reference` already uses `null` for
  "none" and `undefined` for "not known".
- `Entry.has_comment`, `Entry.has_annotations`, and `Entry.imported_at` use `None` for
  "not known", which the
  [vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md#none)
  forbids. `TagValues` and `ResourceReference` have an explicit `Unknown`.
- Each capability is written by hand in Rust and TypeScript, and they differ.
  `Countable` has `countPending` and `ManagedEntity` has `effectiveAt` only in
  TypeScript.
- Capabilities stay traits because their fields differ by type. An annotation always
  has a color, and an article may have none. `ts-rs` cannot read a trait.
- After a successful upgrade, the app restarts without waiting for the user.

## Requirements

### Model

- `Commentable` is a `ManagedEntity` with a `comment`.
- `Document` is a `Commentable` with `content`.
- `Annotation` is `Colorable` and `Commentable`, and is not a `Document`.
- `Article` and `Note` are `Document`s. `Note` means only a standalone note.
- Each capability is declared once, in Rust. That declaration produces the Rust trait
  and the TypeScript type that `src/domain.ts` uses. The build fails when the
  generated TypeScript is stale.
- `comment` replaces `Article.note` and `Annotation.content`, and every other name in
  the code that says "note" for a comment.

### None and not known

| Meaning             | UI          | Rust                | Article file |
| ------------------- | ----------- | ------------------- | ------------ |
| Known to have none  | `null`      | `None`              | No key       |
| Not known           | `undefined` | Explicitly unknown  | —            |

- Values that Rust reports as none reach the UI as `null`.
- A loaded article or annotation has a comment or `null`, never `undefined`.
- No entity field in Rust uses `None` for "not known".
- `""` in a file reads as none. Xaga never writes it.

### Library upgrade

- The change ships in 0.35, with the minor-version increment that a storage change
  requires.
- The explicit upgrade renames `note` to `comment` in every article file that has it,
  for the article and its annotations, including articles in Trash. It keeps the
  comment text and everything else in the file.
- When an article or one of its annotations has both `note` and its own `comment`, the
  upgrade leaves that file unchanged, continues, and lists the file in its report. The
  CLI prints the list. The app shows it and waits for the user before restarting.
- Interrupted upgrades can run again.
- Outside the upgrade, Xaga reads only `comment`. A library that has not been upgraded
  gets no fallback.
- The rename alone does not embed any annotation again.

### Verification

- Tests cover setting, clearing, and reloading an article comment and an annotation
  comment; upgrading both; skipped files; and retrying an interrupted upgrade.
- The library upgrade works from every version that Xaga can upgrade.

## Out of scope

- Saving, editing, or indexing Notes.
- Showing comments in ListView.
- Changing how comments are edited or displayed.

## References

- [`domain.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/domain.rs)
- [`md.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/md.rs)
- [`upgrade.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/upgrade.rs)
- [`domain.ts`](https://github.com/reedable/xaga/blob/main/src/domain.ts)
- [`payloads.ts`](https://github.com/reedable/xaga/blob/main/src/platform/native/payloads.ts)
- [`LibraryUpgradeControl.tsx`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/LibraryUpgradeControl.tsx)
- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Library version metadata](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [Generated types](https://github.com/reedable/xaga/blob/main/docs/development/frontend_tooling.md#generated-types)
