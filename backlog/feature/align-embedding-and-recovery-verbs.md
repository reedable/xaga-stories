# Align embedding and recovery verbs with the naming vocabulary

## Summary

Decide how to name index writes, model inference, and recovery operations
whose current verbs are undefined or used inconsistently. The audit covers
Xaga revision `9ac39ea509cbdd5c816f75f4b51ef4b05570eca9` in
`crates/xaga-core/src/embeddings/`, `crates/xaga-core/src/recovery/`, and
`crates/xaga-cli/src/cmd/embeddings.rs`. The file references below use those
roots.

### Evidence and examples

| Verb                                     | Locations and operation                                                                                                                                                                                                                                                                                                                                                                                                              | Candidate or vocabulary gap                                                                                                                                                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sync`                                   | Embeddings `pipeline.rs:296,316,410,539`: write derived Entry or Topic metadata rows and invalidate stale vectors. Entry paths can also update annotation rows and publish changes.                                                                                                                                                                                                                                                  | `upsert_topic_row` fits the Topic row write. `upsert_entry_row` and `upsert_entry_rows` fit the row writes, but the orchestration that also changes annotation membership has no single defined verb.                                       |
| `sync`, `reconcile`                      | Embeddings `pipeline.rs:111,121,129,163,393`: delete obsolete annotation rows, upsert changed rows, and update the parent membership. The comment calls the operation reconciliation and the debug message calls it sync.                                                                                                                                                                                                            | No defined verb covers the entire sequence. Use `delete`, `upsert`, and `update` where the text describes individual writes.                                                                                                                |
| `sync`, `apply`, `emit`                  | Embeddings `service.rs:83,88,115,124,815,840,859,1050` and `pipeline.rs:17,485,844,894`: update reading state, bookmark color, or tags from saved state or carried values and send change notifications. Bookmark and tag paths may create a missing Entry row.                                                                                                                                                                      | `update_entry_state` fits the existing-row state write. `upsert_saved_entry_row` fits the fallback row write. No single verb covers the fallback and notification together. `dispatch` is a candidate where the helper sends change events. |
| `reconcile`                              | Embeddings `pipeline.rs:693–723`: compare persisted Topic membership against the indexed base, then add or remove reverse links and checkpoint the base. `service.rs:94,871`: delete rows when an Article is absent or trashed, otherwise populate rows and restore Topic links.                                                                                                                                                     | `update_topic_membership_index` fits the update of the existing index records. No single defined verb covers both branches of the trash operation.                                                                                          |
| `repair`, `recover`, `reconcile`         | Recovery `embeddings.rs:1–5,22–43,70–104` streams changes for differences discovered between the files and the index. Embeddings `service.rs:433` runs queued recovery and reports completeness. CLI `embeddings.rs:37–38,112–132` describes recovery as reconciling LanceDB and runs the inline path. Recovery `README.md:15–19,42–46` calls the same scan repair and reconciliation.                                               | No defined verb covers the scan plus its downstream inserts, updates, deletes, and optional inference. Keep scan and execution distinct in any proposal.                                                                                    |
| `embed`, `compute`, `store`              | Embeddings `model.rs:585` returns a computed vector. `pipeline.rs:254,567,579,625,650` completes pending vectors with database writes. The Entry path also completes Annotation vectors; the Topic path builds and upserts a row when inference is needed. `pipeline.rs:949,960` can reuse a vector and upserts the whole Feed row when metadata differs. CLI `embeddings.rs:43–46,85–110` computes a vector and prints diagnostics. | No defined verb covers inference. `upsert_feed_row` describes the Feed write at the caller's layer. Verify the vector helpers' missing-row behavior before choosing between `update` and `upsert`.                                          |
| `upsert`                                 | Embeddings `service.rs:102,109,120,1221–1309`: Entry and Topic jobs write rows and enqueue vector work. The Topic job also updates Topic membership. The job name and the underlying database operation share `upsert`.                                                                                                                                                                                                              | Retain `upsert` for database row writes. No defined verb captures the whole job if the name must include the membership and queue effects.                                                                                                  |
| `reset`, `reindex`, `destroy`            | Embeddings `db/lifecycle.rs:148,161` replaces the documents table or deletes the index directory respectively. CLI `embeddings.rs:39–42,138–167` deletes and recreates an empty index, or deletes it and then populates a new index through recovery. Embeddings `service.rs:451` queues reset.                                                                                                                                      | `replace_documents_table` fits the table operation and `delete_index_directory` fits directory deletion. No single defined verb covers rebuilding the populated index.                                                                      |
| `calibrate`, `sample`, `count`           | CLI `embeddings.rs:48–54,169–215` samples similarity scores and prints a histogram. Embeddings `db/queries.rs:444,482,496,567` returns counts of filtered records or of all documents.                                                                                                                                                                                                                                               | No defined verb covers sampling or counting. Calibration describes the user's purpose, while the command reads scores and prints their distribution.                                                                                        |
| `get`, `list`                            | Embeddings `db/queries.rs:215,775,800`: find one optional row by ID, read matching rows as a map keyed by ID, or read matching rows as a list.                                                                                                                                                                                                                                                                                       | `find_entry_by_id` fits the optional lookup. `filter_entries_by_ids` is a candidate for narrowing a list to the supplied IDs. Preserve the map contract of `get_entries` when considering a name.                                           |
| `verify`, `accept`                       | Embeddings `model.rs:82,136,174,186,202`: check model file size and checksum, stage a checked file, or read verified files.                                                                                                                                                                                                                                                                                                          | `validate_model_download` and `validate_checksum` fit the error-returning checks. Keep reading, checking, and staging distinct. No single defined verb covers accepting the staged file.                                                    |
| `ensure`, `compact`, `maintain`, `guard` | Embeddings `db/lifecycle.rs:6,10,17,173,234,244`: store writer ownership, check current ownership, run maintenance, create missing indexes, or optimize table fragments.                                                                                                                                                                                                                                                             | `set_mutation_ownership`, `validate_ownership`, and `create_missing_indexes` fit those operations. No documented verb covers compaction or its maintenance orchestration.                                                                   |

| `trigger`, `request`, `confirm`, `start` | Embeddings `service.rs:167–177,420,433,458`: queue recovery, signal restart, or reply with the recovery result. | Use `enqueue` for the caller-facing queue operation. Recovery is a bounded operation, while the vocabulary defines `start` for a long-lived service. No documented verb describes the completion barrier that sends the result back. |
| `insert`, `flush`, `process`, `run`, `dispatch` | Recovery `dispatch.rs:47,210,230,241,269` drains accumulated work, writes rows in batches, and queues follow-up jobs. `inline.rs:46–77,106–149` computes and applies corrections inline. Its errors use “sync” for row writes and “embed” for vector or Feed-row work. | `enqueue` describes queue operations, while `upsert` describes batch writes that can create or replace rows. No single defined verb covers draining and applying all corrections. `dispatch` is defined for events, so its role name needs review where it queues jobs. |
| `embed`, `compute`, `refresh` | Embeddings `service.rs:143–155,1311–1335`: scheduled Entry, Topic, and Feed work. Variant comments say “Compute/refresh” even when the Feed path can reuse the vector and write only changed metadata. | Describe Feed as an upsert in help or comments when referring to the whole operation. There is no defined verb for inference or for the complete Entry follow-up. |
| `prepare`, `project`, `refresh`, `resolve`, `retain`, `patch` | Embeddings `service.rs:693,711,763,776,949`, `db/queries.rs:69,80`, and `db/mutations.rs:5`: project tag assignments, obtain current IDs, re-read an Article after a tag change, prepare the values for a row write, or update tag columns in place. | `read` fits the Article file read and `update` fits existing-row tag changes. No single verb describes preparation that can both read files and resolve tag identities. |

Related durable wording includes Topic membership reconciliation in
`docs/architecture/runtime/crash_consistency.md:26` and
`docs/architecture/runtime/design_scale.md:14`. The CLI help uses
“Reconcile” for index recovery, while the Topic and Annotation paths use
that verb for narrower updates.

#### Locations for the five verbs that prompted the audit

These matches include identifiers, comments, logs, tests, and adjacent
noun forms. The findings above distinguish the operations each term names.
Paths are relative to `crates/`.

**sync**

- `xaga-core/src/embeddings/db/mod.rs:9,78`
- `xaga-core/src/embeddings/db/tests.rs:684,710,718,886`
- `xaga-core/src/embeddings/mod.rs:85`
- `xaga-core/src/embeddings/model.rs:2`
- `xaga-core/src/embeddings/pipeline.rs:2,63,113,121,126,129,173,252,292,296,303,316,345,393,401,406,410,467,476,538–539,705,708,711,839,1010,1139,1148,1158,1171,1181,1192,1208,1215,1225,1233,1261,1289,1324,1332,1364,1382,1390,1411,1444,1447,1474,1514,1520,1524,1542,1560,1573,1581`
- `xaga-core/src/embeddings/service/add_feed_scaling.rs:4`
- `xaga-core/src/embeddings/service/batch_tests.rs:103,142`
- `xaga-core/src/embeddings/service/interactive_burst.rs:60`
- `xaga-core/src/embeddings/service/mark_all_read_scaling.rs:1–2,5,30–31,63,104,107,128,273,276,283,286`
- `xaga-core/src/embeddings/service.rs:2–3,19,41,63,69,80,83,88,91,96,98,115,117,119,124,169,175,259,271,328,434,517,815,836,840,849,859,866,894,937,963,1022,1050,1060,1153,1181,1185,1197,1200,1205,1249,1283,1285–1286,1294,1312,1336,1340,1364,1372,1497,1536,1645,1691,1856,1878`
- `xaga-core/src/recovery/dispatch.rs:6,109`
- `xaga-core/src/recovery/embeddings.rs:75,528,545,795,832,987,1141,1206,1225`
- `xaga-core/src/recovery/inline.rs:5,8,23,97,99–100,112,126`
- `xaga-core/src/recovery/mod.rs:18`
- `xaga-cli/src/cmd/embeddings.rs:2`

**reconcile**

- `xaga-core/src/embeddings/db/lifecycle.rs:159`
- `xaga-core/src/embeddings/db/mod.rs:77,79`
- `xaga-core/src/embeddings/db/mutations.rs:58`
- `xaga-core/src/embeddings/db/queries.rs:600`
- `xaga-core/src/embeddings/db/tests.rs:528,531,547–548,580–581,1034,1037,1048,1074,1091,1113,1146,1168`
- `xaga-core/src/embeddings/pipeline.rs:111,238,280,295,391,617,693,708,712,717,720,723,752,910–911,1514`
- `xaga-core/src/embeddings/row.rs:49,84,224`
- `xaga-core/src/embeddings/service.rs:19,93–94,123,166,175,425,434,439,442,575,584,591,871,1149,1157,1208–1209,1298,1301–1302,1912,1941,1943`
- `xaga-core/src/recovery/README.md:16,49,51,54,59`
- `xaga-core/src/recovery/dispatch.rs:9,109,129,172,174,189`
- `xaga-core/src/recovery/embeddings.rs:23,72,76,100,281,479`
- `xaga-core/src/recovery/inline.rs:46`
- `xaga-core/src/recovery/mod.rs:1–2`
- `xaga-cli/src/cmd/embeddings.rs:37`

**repair**

- `xaga-core/src/embeddings/db/lifecycle.rs:85`
- `xaga-core/src/embeddings/service.rs:1433,1521,1679`
- `xaga-core/src/recovery/README.md:17,46`
- `xaga-core/src/recovery/dispatch.rs:1,15–16,63,95,97,125,128,140,164`
- `xaga-core/src/recovery/embeddings.rs:1–2,4,20,25,30–31,34,39–40,43,49,160,361,378,448,459,467,505,513,598,693,701,756,790,799,826,836,898,911,918,979,1005,1040,1050,1058,1064,1121,1148,1180,1195,1200,1222,1249`
- `xaga-core/src/recovery/inline.rs:13–14,31,65,69,80`
- `xaga-core/src/recovery/mod.rs:5,15,19,29–30,32`

**recover**

- `xaga-core/src/embeddings/db/lifecycle.rs:171`
- `xaga-core/src/embeddings/db/mod.rs:76`
- `xaga-core/src/embeddings/db/mutations.rs:160,193–194`
- `xaga-core/src/embeddings/db/queries.rs:96,597,600`
- `xaga-core/src/embeddings/model.rs:201`
- `xaga-core/src/embeddings/pipeline.rs:50,237,239,252,617,688,705,711`
- `xaga-core/src/embeddings/service.rs:54,166–167,173,217,279,419–420,423,430,433,437,450,546,555,573,575,583–585,591,638–639,1067,1085,1419,1431,1433,1442,1520–1521,1524,1529–1530,1532–1535,1678–1679,1682,1687–1688,1690,1692,1906,1912,1934–1935,1941`
- `xaga-core/src/recovery/README.md:1,3,5,15–16,20,52,70`
- `xaga-core/src/recovery/dispatch.rs:2,18–19,24,44,98,100,103,114–115,119,128,136,140,150,174,182,187,195,205–206,276`
- `xaga-core/src/recovery/embeddings.rs:3,76,122,150,163,282,286,291,318,322,333,354,479,493,634,709,763,811,1024,1071`
- `xaga-core/src/recovery/inline.rs:1,16–17,46,49–51,56–57,83,92`
- `xaga-core/src/recovery/mod.rs:1–2`
- `xaga-cli/src/cmd/embeddings.rs:9,38,138,149,153,185,295`

**embed**

- `xaga-core/src/embeddings/db/lifecycle.rs:3,17,33–34,42,47,65,70,76,80,86,88,92,103,106,120,132,147–148,158,173,178,192–193,206–207,218,224,226,230,244,247,255,257,266,268,276`
- `xaga-core/src/embeddings/db/mod.rs:22,24,39–41,45,54,85,90,96`
- `xaga-core/src/embeddings/db/mutations.rs:3,10,63,72,81,119,130,140,154–155,174,189,197–198,216,220,229`
- `xaga-core/src/embeddings/db/queries.rs:3,32,47,68,72,83,92,97,104,114,123,143,153,158,164,169,179,196,215,234,243,266,274,281,283,311,324,335,379,389,444,453,461,465,485,496,502,512,518,528,533,536,544,550,554,559,566–567,572,579,585,595,597,617,626,716,728,772–773,778,790,795,803,816,819,834,838,842,846,854,884,896,901–902,910,929,938`
- `xaga-core/src/embeddings/db/schema.rs:3,41,49,51,56,59,61,63,131,163,166`
- `xaga-core/src/embeddings/db/similarity.rs:27,44,58,88,145,162,182,193,206,292,305,326,355,371,394,415,442,455,478`
- `xaga-core/src/embeddings/db/tests.rs:1,11,104,115,133,150,179,214,253,258,331,352–353,380,385,411,432,436,469,497,533,548,581,620,632,651,660,686,700,702,710,718,731,736,749,772,790,797,809,873,886,938,983,1016,1039,1048,1076,1091,1113,1148,1168,1188,1190,1233,1236,1238,1246,1250,1259,1279,1283,1290,1301,1313,1315,1319–1320,1324,1366,1369,1371,1376,1384,1389,1396,1400,1414,1417,1419,1430,1441–1442,1466`
- `xaga-core/src/embeddings/mod.rs:2,14,35,39–42,44–48,55–57,60–61,64,69,71,75,77,83–85,87`
- `xaga-core/src/embeddings/model.rs:4,14,82,87,96,114,121,123,136,138,147,178,180,205,211,214,225,230,237,239,244,482,498,532,535,540,542–543,546,548–549,552–553,556,558,560,563–564,575–576,584–586,591–592,594`
- `xaga-core/src/embeddings/pipeline.rs:6–7,9,12,19,38,41–43,46,62–63,68,70,75–76,111,113,123,125,131,134,147,149,202,215,229,253–254,256–258,261,271–272,282,293,295,298,302,318,325,358,361–362,395–396,399,412,416,424,486,490,538–539,541,561,565–567,569–574,579,581–584,587,591,596,599,605,608,610,618,624,628–630,638,649–650,652–654,657,662,667,669,672,713,716,724,728,776,780,782,809,812,821,845,852,895,897,913,916,932,935,949,951–955,960,962–964,967,971,983,985,995,997,1001–1002,1013,1028,1037,1047,1049,1058,1060,1074,1079,1089,1141,1194,1252,1357,1407,1438,1440,1449–1450,1467,1469,1476–1477,1488,1490,1494,1503,1516,1527,1539,1544,1548,1566,1571,1575`
- `xaga-core/src/embeddings/row.rs:1,3,14,16–19,23,27–28,36–37,41–42,45,63,67,79,103,121,141,162,165,173,203,213,237,263,277`
- `xaga-core/src/embeddings/service/add_feed_scaling.rs:9,21,40,52,78,84–85,87,102,174,178`
- `xaga-core/src/embeddings/service/batch_tests.rs:7,19,54,82,128,154,157,172,212,214`
- `xaga-core/src/embeddings/service/interactive_burst.rs:4,10,77,113,121,145,152,156,163,166–167,169,175,177,183,192,198,202,211–212,214,231,257,259,262,280,334`
- `xaga-core/src/embeddings/service/mark_all_read_scaling.rs:9,57,71,120,149,166,172–173,175,190`
- `xaga-core/src/embeddings/service.rs:16,18,21,51,54,80,91,96,99,119,123,142,144,148,152,203–204,206,208,247,249,256,266,268,274–275,284–286,293–294,296,298,333,338,341,353,359,375,383,445–447,450,490,526–527,583–585,589,599–600,608,628,632,640–641,662,695,713,741,778,817,821,842,845,861,864,873,876,951,996,1040–1041,1052,1055,1068,1074–1075,1213,1264–1266,1305,1307,1309,1311,1319,1323,1326–1328,1331–1333,1480,1521,1626,1679,1728,1734,1786,1824,1911,1931`
- `xaga-core/src/embeddings/status.rs:5,28–29,37–38`
- `xaga-core/src/recovery/README.md:12,17–18,46`
- `xaga-core/src/recovery/dispatch.rs:2–3,8–9,11–12,16,44–45,47,95–97,101,105–106,125,128,140,143,147–150,164,213–214,231,233,243,251,254,262,271,275–277,318,328–329,412–413`
- `xaga-core/src/recovery/embeddings.rs:2,9–11,13,24–25,27,30–31,34,36,39–40,43,45,49,64–65,75,101,114,244,262,298,301,332,355,362,371,390–391,446,448,459,467,498–499,505,508–509,513,516,521,596,598,602–603,666–667,693,697,701,718,739,756,772,774,790,795,799,821–822,826,832,836,843,886,889,898,911,937–938,979,987,1005,1012,1038,1040,1046,1050,1058,1064,1099–1100,1121,1141,1176,1180,1186,1195,1200,1222,1247,1249`
- `xaga-core/src/recovery/inline.rs:2,7–8,10,13,18,23,47,49–50,53–54,58,65–66,69,81–82,97,105–107,112,141–142,146,150–153`
- `xaga-core/src/recovery/mod.rs:1,3,5–7,10,15,17,30,33–34`
- `xaga-cli/src/cmd/embeddings.rs:6,13–14,26,28,32–33,35,39,41,43–45,71,73–74,77,79–80,84,87–88,97,99,111,114–115,126,133,138,141,146,149,153–154,162,164,166–167,172,175,177,182,185,189–190,198–199,208,274,279,299,302`

## Requirements

- Decide which candidate names to adopt and how to handle operations with no
  defined verb. Preserve the distinct contracts for vector computation,
  cached row writes, membership updates, and whole-index recovery.
- For each approved rename, update Rust definitions, calls, job variants and
  producers, test names and fixtures, log messages, and durable documentation
  that refers to the operation. Check log consumers before changing labels.
- Decide how to handle scripts using the current CLI command names before
  changing names or help. Verify approved command names, compatibility aliases
  if selected, and diagnostic output with the CLI.
- Check any additional scoped uses before treating the audit as complete.

## References

- [Shared naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md)
- [Xaga conventional vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/conventional_vocabulary.md)
- [Xaga domain vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
