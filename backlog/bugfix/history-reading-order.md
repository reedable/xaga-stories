# Sort History by when articles were read

## Summary

History Collections are sorted by article date. They must be sorted by when each
article was read, with the most recently read article first. Each row still shows
the article date.

### Evidence and examples

Reported by the user. Three articles are read today, in this order:

| Read   | Title | Article date |
| ------ | ----- | ------------ |
| First  | Foo   | 1 Jan 2026   |
| Second | Bar   | 10 Oct 2025  |
| Third  | Baz   | 3 Mar 2026   |

| **Today** shows           | Order         |
| ------------------------- | ------------- |
| Wrong: by article date    | Baz, Foo, Bar |
| Expected: by reading time | Baz, Bar, Foo |

The cause has not been found, and the example has not been run. At `37215f45`,
the code read so far sorts by visit time and does not explain the report:

- `crates/xaga-core/src/library/reading_history.rs:304` sorts the visits, newest
  first, and lines 384–388 list the articles in that order.
- `src/components/list/useEntityListData.ts:519-528` displays the articles in the
  order received.

The browser fixtures give their articles one shared date
(`src/platform/capture/fixtures.ts:70-71`), so the browser tests cannot detect
this bug.

## Requirements

- **Today** lists the example as Baz, Bar, Foo.
- Every History Collection follows the documented
  [visit order](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections).
  An article's date does not affect its position.
- Each row shows the article date.

## References

- [Reading History Collections](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections)
- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/37215f456202358ac484b2b4b918cb16f0804e89/crates/xaga-core/src/library/reading_history.rs#L304)
- [`useEntityListData.ts`](https://github.com/reedable/xaga/blob/37215f456202358ac484b2b4b918cb16f0804e89/src/components/list/useEntityListData.ts#L519-L528)
- [`fixtures.ts`](https://github.com/reedable/xaga/blob/37215f456202358ac484b2b4b918cb16f0804e89/src/platform/capture/fixtures.ts#L70-L71)
