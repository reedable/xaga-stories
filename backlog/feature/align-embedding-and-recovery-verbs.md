# Align embedding and recovery verbs with the naming vocabulary

## Summary

Decide how to name index writes, model inference, and recovery operations
whose current verbs are undefined or used inconsistently. The audit covers
Xaga revision `9ac39ea509cbdd5c816f75f4b51ef4b05570eca9` in
`crates/xaga-core/src/embeddings/`, `crates/xaga-core/src/recovery/`, and
`crates/xaga-cli/src/cmd/embeddings.rs`. The file references below use those
roots.

### Evidence and examples

| Verb                                                          | Locations and operation                                                                                                                                                                                                                                                                                                                                                                                                              | Candidate or vocabulary gap                                                                                                                                                                                                                                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sync`                                                        | Embeddings `pipeline.rs:296,316,410,539`: write derived Entry or Topic metadata rows and invalidate stale vectors. Entry paths can also update annotation rows and publish changes.                                                                                                                                                                                                                                                  | `upsert_topic_row` fits the Topic row write. `upsert_entry_row` and `upsert_entry_rows` fit the row writes, but the orchestration that also changes annotation membership has no single defined verb.                                                                   |
| `sync`, `reconcile`                                           | Embeddings `pipeline.rs:111,121,129,163,393`: delete obsolete annotation rows, upsert changed rows, and update the parent membership. The comment calls the operation reconciliation and the debug message calls it sync.                                                                                                                                                                                                            | No defined verb covers the entire sequence. Use `delete`, `upsert`, and `update` where the text describes individual writes.                                                                                                                                            |
| `sync`, `apply`, `emit`                                       | Embeddings `service.rs:83,88,115,124,815,840,859,1050` and `pipeline.rs:17,485,844,894`: update reading state, bookmark color, or tags from saved state or carried values and send change notifications. Bookmark and tag paths may create a missing Entry row.                                                                                                                                                                      | `update_entry_state` fits the existing-row state write. `upsert_saved_entry_row` fits the fallback row write. No single verb covers the fallback and notification together. `dispatch` is a candidate where the helper sends change events.                             |
| `reconcile`                                                   | Embeddings `pipeline.rs:693–723`: compare persisted Topic membership against the indexed base, then add or remove reverse links and checkpoint the base. `service.rs:94,871`: delete rows when an Article is absent or trashed, otherwise populate rows and restore Topic links.                                                                                                                                                     | `update_topic_membership_index` fits the update of the existing index records. No single defined verb covers both branches of the trash operation.                                                                                                                      |
| `repair`, `recover`, `reconcile`                              | Recovery `embeddings.rs:1–5,22–43,70–104` streams changes for differences discovered between the files and the index. Embeddings `service.rs:433` runs queued recovery and reports completeness. CLI `embeddings.rs:37–38,112–132` describes recovery as reconciling LanceDB and runs the inline path. Recovery `README.md:15–19,42–46` calls the same scan repair and reconciliation.                                               | No defined verb covers the scan plus its downstream inserts, updates, deletes, and optional inference. Keep scan and execution distinct in any proposal.                                                                                                                |
| `embed`, `compute`, `store`                                   | Embeddings `model.rs:585` returns a computed vector. `pipeline.rs:254,567,579,625,650` completes pending vectors with database writes. The Entry path also completes Annotation vectors; the Topic path builds and upserts a row when inference is needed. `pipeline.rs:949,960` can reuse a vector and upserts the whole Feed row when metadata differs. CLI `embeddings.rs:43–46,85–110` computes a vector and prints diagnostics. | No defined verb covers inference. `upsert_feed_row` describes the Feed write at the caller's layer. Verify the vector helpers' missing-row behavior before choosing between `update` and `upsert`.                                                                      |
| `upsert`                                                      | Embeddings `service.rs:102,109,120,1221–1309`: Entry and Topic jobs write rows and enqueue vector work. The Topic job also updates Topic membership. The job name and the underlying database operation share `upsert`.                                                                                                                                                                                                              | Retain `upsert` for database row writes. No defined verb captures the whole job if the name must include the membership and queue effects.                                                                                                                              |
| `reset`, `reindex`, `destroy`                                 | Embeddings `db/lifecycle.rs:148,161` replaces the documents table or deletes the index directory respectively. CLI `embeddings.rs:39–42,138–167` deletes and recreates an empty index, or deletes it and then populates a new index through recovery. Embeddings `service.rs:451` queues reset.                                                                                                                                      | `replace_documents_table` fits the table operation and `delete_index_directory` fits directory deletion. No single defined verb covers rebuilding the populated index.                                                                                                  |
| `calibrate`, `sample`, `count`                                | CLI `embeddings.rs:48–54,169–215` samples similarity scores and prints a histogram. Embeddings `db/queries.rs:444,482,496,567` returns counts of filtered records or of all documents.                                                                                                                                                                                                                                               | No defined verb covers sampling or counting. Calibration describes the user's purpose, while the command reads scores and prints their distribution.                                                                                                                    |
| `get`, `list`                                                 | Embeddings `db/queries.rs:215,775,800`: find one optional row by ID, read matching rows as a map keyed by ID, or read matching rows as a list.                                                                                                                                                                                                                                                                                       | `find_entry_by_id` fits the optional lookup. `filter_entries_by_ids` is a candidate for narrowing a list to the supplied IDs. Preserve the map contract of `get_entries` when considering a name.                                                                       |
| `verify`, `accept`                                            | Embeddings `model.rs:82,136,174,186,202`: check model file size and checksum, stage a checked file, or read verified files.                                                                                                                                                                                                                                                                                                          | `validate_model_download` and `validate_checksum` fit the error-returning checks. Keep reading, checking, and staging distinct. No single defined verb covers accepting the staged file.                                                                                |
| `ensure`, `compact`, `maintain`, `guard`                      | Embeddings `db/lifecycle.rs:6,10,17,173,234,244`: store writer ownership, check current ownership, run maintenance, create missing indexes, or optimize table fragments.                                                                                                                                                                                                                                                             | `set_mutation_ownership`, `validate_ownership`, and `create_missing_indexes` fit those operations. No documented verb covers compaction or its maintenance orchestration.                                                                                               |
| `trigger`, `request`, `confirm`, `start`                      | Embeddings `service.rs:167–177,420,433,458`: queue recovery, signal restart, or reply with the recovery result.                                                                                                                                                                                                                                                                                                                      | Use `enqueue` for the caller-facing queue operation. Recovery is a bounded operation, while the vocabulary defines `start` for a long-lived service. No documented verb describes the completion barrier that sends the result back.                                    |
| `insert`, `flush`, `process`, `run`, `dispatch`               | Recovery `dispatch.rs:47,210,230,241,269` drains accumulated work, writes rows in batches, and queues follow-up jobs. `inline.rs:46–77,106–149` computes and applies corrections inline. Its errors use “sync” for row writes and “embed” for vector or Feed-row work.                                                                                                                                                               | `enqueue` describes queue operations, while `upsert` describes batch writes that can create or replace rows. No single defined verb covers draining and applying all corrections. `dispatch` is defined for events, so its role name needs review where it queues jobs. |
| `embed`, `compute`, `refresh`                                 | Embeddings `service.rs:143–155,1311–1335`: scheduled Entry, Topic, and Feed work. Variant comments say “Compute/refresh” even when the Feed path can reuse the vector and write only changed metadata.                                                                                                                                                                                                                               | Describe Feed as an upsert in help or comments when referring to the whole operation. There is no defined verb for inference or for the complete Entry follow-up.                                                                                                       |
| `prepare`, `project`, `refresh`, `resolve`, `retain`, `patch` | Embeddings `service.rs:693,711,763,776,949`, `db/queries.rs:69,80`, and `db/mutations.rs:5`: project tag assignments, obtain current IDs, re-read an Article after a tag change, prepare the values for a row write, or update tag columns in place.                                                                                                                                                                                 | `read` fits the Article file read and `update` fits existing-row tag changes. No single verb describes preparation that can both read files and resolve tag identities.                                                                                                 |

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

### Additional operation names and locations

The location lists cover declarations and prose. Defined terms are included
where they help compare operations. E is `crates/xaga-core/src/embeddings/`, R is
`crates/xaga-core/src/recovery/`, and CLI is `crates/xaga-cli/src/cmd/`.

#### Model installation and vector inference

In model installation, distinguish opening a staging directory, validating bytes, copying a checked file, and replacing the installed directory. `validate_download` fits the checks in `model.rs:82`; `commit` at :147 validates and conditionally replaces the installed set. `load_default_embedder` conforms to Xaga's documented persistence use. Reserve `fetch` for a network read, not the local functions that describe the download manifest. No defined verb specifically means computing a checksum or producing an inference vector. Consider defining `embed` as producing a vector by model inference. Keep row writes under `update` or `upsert` according to their behavior.

- **accept** — `E/db/queries.rs:319`; `E/model.rs:136,406,418`; `R/README.md:65`
- **acquire** — `E/model.rs:152,166`; `E/service.rs:255`; `CLI/embeddings.rs:59`
- **build** — `E/db/queries.rs:195`; `E/db/schema.rs:55,206`; `E/db/tests.rs:1274`; `E/pipeline.rs:62,820`; `E/row.rs:4,17,93,116`; `E/service.rs:163,338`; `R/dispatch.rs:200,240,268`; `R/embeddings.rs:328`
- **checksum** — `E/db/queries.rs:711`; `E/model.rs:174,186,406`; `E/pipeline.rs:52`; `E/row.rs:19`; `R/embeddings.rs:847`
- **clean** — `E/db/mutations.rs:162`; `E/model.rs:281,383`; `E/service.rs:1770`
- **commit** — `E/model.rs:147`; `E/service.rs:182,546`; `R/README.md:27,31`
- **construct** — `E/model.rs:56`
- **copy** — `E/service/batch_tests.rs:77,123`; `E/service.rs:112`
- **download** — `E/mod.rs:56`; `E/model.rs:63,74,81–82,536`; `E/status.rs:11,14–15`; `CLI/embeddings.rs:18`
- **encode** — `E/service.rs:1307`
- **generate** — `R/README.md:73`
- **hash** — `E/model.rs:502`
- **initialize** — `E/db/lifecycle.rs:38`; `E/status.rs:16`
- **install** — `E/mod.rs:21`; `E/model.rs:152,180,200,224,267,281,290,294,301–302,314,338,349,373,377,389,393,501–502`; `E/service/add_feed_scaling.rs:52`; `E/service/interactive_burst.rs:183`; `E/service/mark_all_read_scaling.rs:149`; `E/service.rs:1911`; `E/status.rs:13`; `CLI/embeddings.rs:294`
- **load** — `E/mod.rs:21`; `E/model.rs:418,439,447,452,462,466,530,532,553,556`; `E/service.rs:275,289`; `E/status.rs:7`; `R/embeddings.rs:75`; `R/README.md:70`; `CLI/embeddings.rs:116`
- **make** — `E/db/lifecycle.rs:224,272`; `E/db/schema.rs:5`; `E/pipeline.rs:151`; `E/row.rs:42`; `E/service/add_feed_scaling.rs:2`; `E/service/mark_all_read_scaling.rs:2`; `R/embeddings.rs:457`; `R/README.md:58`; `CLI/embeddings.rs:13`
- **measure** — `E/model.rs:502`
- **open** — `E/db/lifecycle.rs:33–34,65,67,76,80,83,88,140,225`; `E/db/tests.rs:328`; `E/model.rs:536`; `E/service.rs:275`; `R/README.md:43`; `CLI/embeddings.rs:18`
- **refuse** — `E/db/lifecycle.rs:4`; `E/mod.rs:21`; `E/model.rs:172,180,406,408,447,452,462,466`
- **reject** — `E/model.rs:357,398`
- **remove** — `E/db/mutations.rs:4,125`; `E/db/tests.rs:528,531,618,979,1074,1134,1139`; `E/model.rs:106,225,233,471`; `E/pipeline.rs:115,173,694,771,931`; `E/service.rs:46,133,137,690,1770`; `E/status.rs:17`; `R/README.md:54`; `CLI/embeddings.rs:37`
- **replace** — `E/db/mutations.rs:58,154`; `E/model.rs:153,343`; `E/pipeline.rs:409,841,893`; `E/service/batch_tests.rs:77`; `E/service.rs:1128`; `E/status.rs:20`
- **revalidate** — `E/model.rs:148`
- **reverify** — `E/model.rs:224`
- **stage** — `E/model.rs:105–106,281,383`
- **supply** — `E/db/queries.rs:213`; `E/model.rs:269`; `E/service.rs:278`
- **tokenize** — `E/mod.rs:44`
- **validate** — `E/status.rs:12`; `R/embeddings.rs:175`
- **verify** — `E/model.rs:12,82,174,186,199,406`; `E/service.rs:289,1600`

#### Row changes and persisted state

Distinguish creating rows, updating existing columns, upserting an optional row, deleting rows, and appending to an in-memory buffer. `db/mutations.rs:59–150` updates persisted columns, so propose `update` for the row methods named `set` and `patch`. The mutations at :155–229 upsert, append database rows, or delete by ID; propose `create` for the append-only database operation named `add_batch`. Preserve database duplicate handling and existing row requirements. In `model.rs:225–251`, the conditional removal deletes a local file; `delete_invalid_model_file` is a candidate.

- **add** — `E/db/lifecycle.rs:106`; `E/db/mutations.rs:192,195`; `E/db/schema.rs:28`; `E/db/tests.rs:528,531,615,618,1074,1090,1412`; `E/model.rs:499`; `E/pipeline.rs:97,112,694,704,771,912`; `E/service/add_feed_scaling.rs:1,53,69,97`; `E/service.rs:129`; `R/README.md:41`; `CLI/embeddings.rs:37`
- **append** — `R/dispatch.rs:209`
- **apply** — `E/db/similarity.rs:14`; `E/db/tests.rs:729,1070`; `E/pipeline.rs:117,485,839,844,893–894`; `E/service/batch_tests.rs:95`; `E/service.rs:82,739,947`; `R/dispatch.rs:188`; `R/inline.rs:47`; `R/mod.rs:16`
- **assign** — `E/db/tests.rs:977`
- **batch** — `E/db/mutations.rs:5,115,126,195`; `E/db/queries.rs:374,384,880`; `E/db/schema.rs:48,58,224,317,329`; `E/db/tests.rs:1412,1463`; `E/pipeline.rs:448`; `E/service/add_feed_scaling.rs:40`; `E/service/batch_tests.rs:77,123,154`; `E/service/mark_all_read_scaling.rs:70`; `E/service.rs:109,115,158`; `R/dispatch.rs:296,371`
- **bookmark** — `E/db/queries.rs:157–158,517–518`; `E/service.rs:88,410,815,1594,1600`
- **change** — `E/db/tests.rs:727,768–769,1070`; `E/model.rs:13,148,309,452`; `E/pipeline.rs:17,116,213,294,316,355–356,407,1514`; `E/service/add_feed_scaling.rs:2`; `E/service/batch_tests.rs:67,154`; `E/service/interactive_burst.rs:265`; `E/service/mark_all_read_scaling.rs:2,119`; `E/service.rs:99,405,410,415,739`; `R/embeddings.rs:64,763,811,918`; `R/inline.rs:92`; `R/README.md:18`
- **clear** — `E/db/lifecycle.rs:86`; `E/pipeline.rs:929`; `E/service.rs:538,555`; `CLI/embeddings.rs:39,167`
- **clobber** — `E/pipeline.rs:65,217`
- **create** — `E/db/lifecycle.rs:33,37,80,102,128,168,193,207,218`; `E/db/schema.rs:160,207`; `E/db/tests.rs:328,934`; `E/pipeline.rs:239,710`; `E/row.rs:190,228,254`; `E/service.rs:87,98,119,249,275,1128`
- **delete** — `E/db/lifecycle.rs:158`; `E/db/mutations.rs:219–220,227,229`; `E/model.rs:172`; `E/pipeline.rs:146,214,253,703,1438,1441,1450,1455,1538`; `E/service.rs:77,138,157–158,690,800,1770`; `R/dispatch.rs:140`; `R/embeddings.rs:330,648,709,750,759,1024,1072,1075,1081`; `R/inline.rs:2`; `CLI/embeddings.rs:153,189`
- **destroy** — `E/db/lifecycle.rs:85,141,161`
- **discard** — `E/pipeline.rs:408,516`
- **drop** — `E/db/tests.rs:529,580,605,1111`; `E/model.rs:106`; `E/pipeline.rs:930`; `E/service.rs:254,270`; `R/embeddings.rs:102`; `CLI/embeddings.rs:62`
- **erase** — `E/db/lifecycle.rs:146`
- **flush** — `E/service/interactive_burst.rs:27`; `R/dispatch.rs:47,230,296`; `R/embeddings.rs:542`
- **insert** — `E/db/mod.rs:41,85`; `E/db/queries.rs:595`; `E/db/tests.rs:1412`; `E/pipeline.rs:63`; `R/dispatch.rs:44,187,210,241,269`
- **invalidate** — `E/db/mutations.rs:57`; `E/pipeline.rs:1090,1139,1192`
- **mark** — `E/db/mod.rs:66`; `E/db/queries.rs:90`; `E/db/schema.rs:56`; `E/db/tests.rs:791,799,811,821,870,1003`; `E/service/interactive_burst.rs:54`; `E/service/mark_all_read_scaling.rs:40,150`
- **overwrite** — `E/db/lifecycle.rs:85`; `E/pipeline.rs:253,1467`
- **patch** — `E/db/mutations.rs:5`
- **pin** — `E/db/lifecycle.rs:225`; `E/db/queries.rs:97,141,143`; `E/db/tests.rs:1437,1455,1458`; `E/model.rs:13,554`; `E/pipeline.rs:840`; `E/row.rs:8`; `R/embeddings.rs:918`
- **populate** — `E/db/lifecycle.rs:171`; `E/db/queries.rs:772`; `E/service.rs:163`
- **preserve** — `E/db/mutations.rs:4,114`; `E/db/tests.rs:375,727,766–767,788`; `E/model.rs:299,383`; `E/pipeline.rs:117,202,282,293,703,842,1242,1347,1405,1488`; `E/row.rs:182,248`; `R/embeddings.rs:413,527,1160,1168`
- **project** — `E/db/tests.rs:430,1309`; `E/service.rs:693`
- **rekey** — `E/pipeline.rs:1542`
- **retain** — `E/db/queries.rs:80,395`; `E/model.rs:349`; `E/pipeline.rs:441,1139,1192`; `E/service.rs:279,1069`; `E/status.rs:19`; `R/embeddings.rs:322`
- **save** — `E/db/tests.rs:1008`; `E/pipeline.rs:485`; `E/service/add_feed_scaling.rs:69`; `E/service/batch_tests.rs:39,77,94`; `E/service/interactive_burst.rs:30,265,267`; `E/service/mark_all_read_scaling.rs:18,118`; `E/service.rs:112–113,840,1050,1594`
- **set** — `E/db/lifecycle.rs:168`; `E/db/mod.rs:95`; `E/db/mutations.rs:59,67,76,115,124,126,135`; `E/db/queries.rs:213`; `E/db/similarity.rs:31`; `E/db/tests.rs:1256,1309`; `E/model.rs:281,299`; `E/pipeline.rs:808`; `E/service/interactive_burst.rs:189`; `E/service.rs:53,56–57`; `R/embeddings.rs:73`
- **store** — `E/db/mod.rs:56`; `E/db/schema.rs:56`; `E/model.rs:40`; `E/pipeline.rs:51,625`; `E/service.rs:839`; `R/embeddings.rs:74,842,844`; `R/README.md:7`
- **tag** — `E/db/mutations.rs:5,59,67,76`; `E/db/queries.rs:69,80,263,270,307,320,330,374,384,444,450,457,482,496`; `E/db/tests.rs:8,146,204–205,684,1103,1143–1144,1177,1463`; `E/pipeline.rs:129,316,894,1242,1347`; `E/service.rs:56–57,60,65,73,77,693,711,739,776,859,1442,1712,1770`; `R/embeddings.rs:1160,1236`
- **update** — `E/db/mutations.rs:161`; `E/db/tests.rs:614,1035`; `E/pipeline.rs:119,1058`; `E/row.rs:229,241,248`; `R/embeddings.rs:486,570,659`; `R/README.md:28`
- **upsert** — `E/db/mutations.rs:155`; `E/service/add_feed_scaling.rs:12`; `E/service/batch_tests.rs:59,154`; `E/service.rs:102,109,120,949,992`
- **wipe** — `E/db/lifecycle.rs:85`
- **write** — `E/db/lifecycle.rs:4,16,223`; `E/db/mod.rs:77`; `E/db/tests.rs:726,729,1153`; `E/mod.rs:55`; `E/pipeline.rs:65,150,217,236,355,407,409,448,687,698,775,839,843`; `E/row.rs:248`; `E/service/mark_all_read_scaling.rs:13`; `E/service.rs:41,58–59,81,107,114,182,432,647,948,1049`; `R/dispatch.rs:46,296,371`; `R/embeddings.rs:421,1236`; `R/README.md:20,26,31,42,44,58`; `CLI/embeddings.rs:63`

#### Reads, projections, and comparisons

Separate optional point lookups, multi-row filtering, aggregate counts, and ranked search. `db/queries.rs:158,536,713` returns bookmark IDs, status aggregates, and annotation metadata respectively. Use `filter` for narrowing a row list and `find` for a unique optional match. Neither names an aggregation; consider defining `count` as returning cardinality without changing records. Retain dependency API spellings such as LanceDB's `query()` as documented exceptions if the human developer approves. Prefer the documented typed-conversion form in `row.rs:64–152` and `db/schema.rs:224–335`; consider retaining conventional `From` trait method spellings where required. Use `list_model_download_files` for the manifest enumeration if approved. No documented verb covers a filesystem traversal that also compares and stages corrections.

- **calibrate** — `CLI/embeddings.rs:49,208,295`
- **collect** — `E/db/similarity.rs:185`; `R/dispatch.rs:19,24`; `R/inline.rs:24`; `R/mod.rs:6,17`
- **compare** — `E/db/tests.rs:166`; `E/model.rs:171`; `E/pipeline.rs:15,51`; `R/embeddings.rs:1,22,338`; `R/README.md:72`; `CLI/embeddings.rs:50`
- **count** — `E/db/mod.rs:39`; `E/db/queries.rs:444,482,495–496,567,577,579`; `E/db/tests.rs:8,467,1366,1369`; `E/service.rs:58`
- **decode** — `E/db/tests.rs:430`
- **derive** — `E/pipeline.rs:840`; `E/row.rs:8`; `E/service.rs:561`; `R/README.md:5,15`
- **determine** — `E/db/queries.rs:597`; `E/service.rs:564`; `R/embeddings.rs:250`
- **diff** — `E/pipeline.rs:752`; `R/embeddings.rs:75`
- **discover** — `E/service.rs:279,1530,1688`; `R/embeddings.rs:1160`
- **exclude** — `E/db/similarity.rs:280,328,407`; `E/db/tests.rs:1227,1231,1253,1270,1307,1410`
- **extract** — `E/db/schema.rs:206`
- **filter** — `E/db/queries.rs:143,240,518`; `E/db/similarity.rs:33`; `E/db/tests.rs:1186,1311`; `E/service.rs:800`
- **find** — `E/db/queries.rs:834–835,842–843,850,880`; `E/db/similarity.rs:30,326`; `E/model.rs:536`; `R/dispatch.rs:2`; `R/README.md:46,52`; `CLI/embeddings.rs:220`
- **flatten** — `E/row.rs:5`
- **from** — `E/db/schema.rs:224,317,329`; `E/db/tests.rs:1146,1231`; `E/mod.rs:70,76`; `E/pipeline.rs:821,1242`; `E/row.rs:64,94,117,137`; `E/status.rs:38`
- **get** — `E/db/queries.rs:158,536,713,775,800`; `E/db/tests.rs:1034,1066`; `E/model.rs:195`; `E/pipeline.rs:1571`; `R/embeddings.rs:1131`
- **identify** — `E/db/similarity.rs:279`
- **include** — `E/db/lifecycle.rs:270`; `E/db/tests.rs:788`; `E/model.rs:166`; `E/pipeline.rs:617`; `E/row.rs:17`; `E/service.rs:640`; `E/status.rs:25`; `R/embeddings.rs:338`; `CLI/embeddings.rs:53`
- **intersect** — `E/db/tests.rs:8,1463`; `E/service.rs:710`
- **list** — `E/db/queries.rs:215,307,320,330,502,601,850,902,929`; `E/db/schema.rs:329`; `E/db/tests.rs:430,528`; `E/pipeline.rs:98`; `E/service/interactive_burst.rs:111`; `R/mod.rs:33`; `R/README.md:34,62`; `CLI/embeddings.rs:36`
- **map** — `E/row.rs:41`
- **match** — `E/db/mutations.rs:159,219`; `E/db/queries.rs:162,169,306`; `E/db/tests.rs:1250`; `E/model.rs:406,554`; `E/pipeline.rs:146,238,251,390,616,1050`; `E/row.rs:50`; `E/service/mark_all_read_scaling.rs:13`; `E/service.rs:430`; `R/embeddings.rs:844`
- **materialize** — `E/db/queries.rs:578`; `E/db/tests.rs:430`; `E/model.rs:498`; `R/mod.rs:16`
- **omit** — `E/db/queries.rs:535`; `E/db/tests.rs:1367`
- **parse** — `R/embeddings.rs:527`
- **predicate** — `E/db/mod.rs:34`; `E/db/queries.rs:263,270,450,457,826`
- **print** — `CLI/embeddings.rs:48`
- **probe** — `E/service/interactive_burst.rs:73`; `E/service.rs:25`
- **query** — `E/db/queries.rs:329`; `E/db/tests.rs:1275`
- **read** — `E/db/lifecycle.rs:38,169,223,271,276`; `E/db/mod.rs:81`; `E/db/mutations.rs:113`; `E/db/queries.rs:90,141,157,196,533,834,842`; `E/db/schema.rs:29,316`; `E/db/tests.rs:20,418,430,472,493,524,748,1307,1309,1311,1439`; `E/mod.rs:55`; `E/model.rs:13,199,202,398,497`; `E/pipeline.rs:16,841`; `E/row.rs:6,8`; `E/service/interactive_burst.rs:54,101,299,324`; `E/service/mark_all_read_scaling.rs:1,118,150`; `E/service.rs:82,101,112–113,301,381–383,431,617,710,1049,1127,1265`; `R/dispatch.rs:96`; `R/embeddings.rs:4,322,327,333,457,811,1070–1071`; `R/inline.rs:97`; `R/mod.rs:2–3,37`; `R/README.md:13,52`
- **report** — `E/db/lifecycle.rs:233–234`; `E/model.rs:439`; `E/service/mark_all_read_scaling.rs:132`; `E/service.rs:1912`; `R/inline.rs:2`
- **resolve** — `E/db/queries.rs:69,79`; `E/pipeline.rs:407`; `E/row.rs:93`; `E/service.rs:941`; `R/embeddings.rs:209,233`; `R/inline.rs:137`
- **restrict** — `E/db/queries.rs:329`
- **sample** — `E/db/similarity.rs:178`; `E/db/tests.rs:352`; `E/model.rs:8`; `E/service/interactive_burst.rs:111`; `CLI/embeddings.rs:50,212,257`
- **scan** — `E/pipeline.rs:701`; `R/embeddings.rs:1024`; `R/inline.rs:46`; `R/README.md:70`
- **search** — `E/db/similarity.rs:28,36,137,285,313,408`; `E/db/tests.rs:1186`
- **select** — `E/db/queries.rs:91,162,306`
- **serialize** — `E/service.rs:278,692`
- **show** — `E/db/queries.rs:577`; `CLI/embeddings.rs:33`
- **sort** — `E/db/queries.rs:901,928`; `E/db/similarity.rs:35`
- **to** — `E/db/schema.rs:48,58`; `E/pipeline.rs:1542`; `E/service.rs:395,400,405,410,415`
- **walk** — `R/dispatch.rs:1,19,95`; `R/embeddings.rs:1,100,331,533`; `R/inline.rs:23`; `R/mod.rs:5,15,31,33`

#### Service, notifications, and recovery

Distinguish enqueueing a job, consuming it, waiting for its result, and dispatching a change event. `subscribe_to_*` in `service.rs:395–416` returns receivers and conforms. `service.rs:458–459` sets an in-memory restart flag, so propose `set_restart_requested`. `StartRecovery` starts a bounded job; `start` in `service.rs:281–381` starts the long-lived service. The reset at :486 clears a counter and differs from the service reset at :451, which queues rebuilding the index. No single defined verb covers running the queue loop, compacting and pruning fragments, or applying a recovery plan. Verify whether affected diagnostics are consumed by tooling.

- **advance** — `E/db/lifecycle.rs:270`; `E/pipeline.rs:910`
- **begin** — `E/service.rs:65,648`
- **call** — `E/db/lifecycle.rs:242`; `E/db/tests.rs:1274`; `E/pipeline.rs:721`; `E/service.rs:254,456`; `R/inline.rs:49`
- **checkpoint** — `E/pipeline.rs:699`
- **compact** — `E/db/lifecycle.rs:234,241,244,247,271,276`; `E/service.rs:162,500,539,619,653`; `R/dispatch.rs:111`
- **confirm** — `E/service.rs:167`
- **connect** — `E/db/lifecycle.rs:37`
- **continue** — `E/service.rs:73,76`
- **defer** — `E/pipeline.rs:112`; `E/service.rs:98,119,204,1068,1264`
- **dequeue** — `E/service.rs:1068`
- **disconnect** — `E/service.rs:595,624,635,674`
- **dispatch** — `E/service.rs:585,639,1305`; `R/dispatch.rs:102–103`
- **drain** — `E/service.rs:192,394–395,399–400,646,653`
- **emit** — `E/db/tests.rs:727,729`; `E/pipeline.rs:17,840`; `E/service.rs:82`
- **enqueue** — `E/service/interactive_burst.rs:152`; `E/service.rs:52,192,228,388,390`; `R/dispatch.rs:25,45,100,371`
- **execute** — `E/service.rs:1066`; `R/inline.rs:46`
- **exit** — `E/service.rs:359`; `CLI/embeddings.rs:59`
- **finish** — `E/db/lifecycle.rs:5`; `E/service/add_feed_scaling.rs:174,178`; `E/service/interactive_burst.rs:175`; `E/service.rs:462`
- **guard** — `E/db/lifecycle.rs:6`; `E/db/tests.rs:375,493`
- **handle** — `E/db/tests.rs:1037,1439`; `E/service/interactive_burst.rs:299`; `E/service.rs:25,300,381,383,1067,1071,1127,1418`; `CLI/embeddings.rs:71`
- **initiate** — `E/service.rs:598–599,628`; `R/dispatch.rs:100`
- **invoke** — `E/service/mark_all_read_scaling.rs:56`
- **keep** — `E/db/lifecycle.rs:242`; `E/db/mod.rs:33`; `E/db/queries.rs:373`; `E/db/tests.rs:1111,1139`; `E/service/batch_tests.rs:154`; `E/service/interactive_burst.rs:217`; `E/service/mark_all_read_scaling.rs:13`; `E/service.rs:533`; `R/dispatch.rs:296,371`; `R/README.md:19`; `CLI/embeddings.rs:61`
- **log** — `E/service/interactive_burst.rs:21`; `R/embeddings.rs:536`
- **maintain** — `E/db/lifecycle.rs:17`; `E/pipeline.rs:280`
- **observe** — `E/service/interactive_burst.rs:163,299`; `R/embeddings.rs:329,1108`
- **optimize** — `E/db/similarity.rs:31`; `E/db/tests.rs:166`
- **prepare** — `E/service.rs:711,776,949`
- **preview** — `E/service.rs:60`
- **process** — `E/db/mutations.rs:165`; `E/mod.rs:60,64`; `E/pipeline.rs:688`; `E/service.rs:530,533,538`; `R/inline.rs:1,75,77`
- **prune** — `E/db/lifecycle.rs:15,257`; `E/service.rs:648`
- **publish** — `E/row.rs:191,206`; `E/service.rs:87,839,1442`
- **queue** — `E/db/queries.rs:79`; `E/pipeline.rs:252,391,624,1438,1467,1488`; `E/service/interactive_burst.rs:175`; `E/service.rs:114,166,431,462,546,709,1712,1770`; `R/dispatch.rs:44,111,187–188,296`; `R/README.md:18`
- **record** — `E/db/mod.rs:76`; `E/db/queries.rs:599,834,842`; `E/pipeline.rs:235,694`; `E/service.rs:490`; `R/embeddings.rs:72,100,527,887`
- **refresh** — `E/db/lifecycle.rs:223`; `E/pipeline.rs:97,213`; `E/service.rs:143,147,151,763,1442,1516,1588,1665`; `R/README.md:24`
- **register** — `R/README.md:71`
- **reload** — `E/db/lifecycle.rs:226,272,276`; `E/db/tests.rs:1437,1458`; `E/service.rs:301,382`
- **reply** — `E/service.rs:87`
- **request** — `E/service.rs:458`
- **reserve** — `E/service.rs:58`; `R/README.md:71`
- **restart** — `E/db/lifecycle.rs:159`; `E/service.rs:7,458`
- **restore** — `E/db/tests.rs:870`; `E/pipeline.rs:392`; `E/service/batch_tests.rs:95`; `E/service/mark_all_read_scaling.rs:269`; `R/embeddings.rs:282`
- **resume** — `E/db/tests.rs:1146`; `E/pipeline.rs:700,721,750`; `R/embeddings.rs:3`
- **retire** — `E/db/queries.rs:79`; `E/service.rs:59`
- **return** — `E/db/lifecycle.rs:66,83`; `E/db/queries.rs:566,593,711,772,901,927`; `E/db/similarity.rs:28,35,172,282`; `E/db/tests.rs:1307`; `E/model.rs:40,49,199,579,584,594`; `E/pipeline.rs:843`; `E/service.rs:381,394,399,404,409,414,445,457,463`; `R/embeddings.rs:3,24`; `R/mod.rs:5,31`; `CLI/embeddings.rs:61`
- **run** — `E/db/lifecycle.rs:171,233`; `E/db/mod.rs:95`; `E/db/queries.rs:773`; `E/pipeline.rs:111,293,566,709,750`; `E/service/batch_tests.rs:94`; `E/service.rs:108,247,280,430,516,539,617`; `R/dispatch.rs:147`; `R/inline.rs:1,23,51,92`; `CLI/embeddings.rs:65–66`
- **schedule** — `E/db/lifecycle.rs:233`; `R/dispatch.rs:276`
- **send** — `E/pipeline.rs:15`
- **shutdown** — `E/service.rs:465`
- **start** — `E/pipeline.rs:750`; `E/service.rs:173,275,281,289–290,341,555,583,1410`
- **stop** — `CLI/embeddings.rs:66`
- **stream** — `R/dispatch.rs:1,95,136`; `R/embeddings.rs:2,4,22,100,843–844,847,903`; `R/mod.rs:30`
- **submit** — `E/db/lifecycle.rs:5`
- **subscribe** — `E/service.rs:395,400,405,410,415`
- **trigger** — `E/service.rs:420`
- **wait** — `E/service/mark_all_read_scaling.rs:47`; `E/service.rs:430,462`
- **warn** — `R/embeddings.rs:527`
- **withhold** — `R/embeddings.rs:330,648,1024,1072,1075`; `R/mod.rs:37`

#### Tag changes and test operations

The tag jobs at `service.rs:55–81` preview or initiate a merge, persist conversion progress, and continue committed deletion. Review `PreviewTagMerge`, `BeginTagMerge`, and `ContinueTagConversion` against their handlers separately. No defined verb covers reserving merge state or executing a bounded conversion batch. Test helpers that assert a contract, inject data, measure scaling, or implement logging callbacks have distinct purposes. Consider a narrow exception for framework-mandated names and narrative test names, with the human developer deciding its scope.

- **assert** — `E/row.rs:161`; `R/embeddings.rs:1114,1125`
- **detect** — `E/db/queries.rs:96`; `R/embeddings.rs:763,811`
- **ensure** — `E/db/lifecycle.rs:10,173`; `E/db/tests.rs:1277`; `E/service.rs:164`
- **exercise** — `E/pipeline.rs:720`
- **merge** — `E/service.rs:60,65,100,647,680,709,1127,1712`
- **remember** — `E/service.rs:680`
- **simulate** — `E/db/tests.rs:1142`
- **test** — `E/model.rs:266`

## Requirements

- Decide which candidate names to adopt. Prefer an existing verb that fits the
  operation, propose a vocabulary definition when a useful term is missing, and
  record the rationale and scope for any approved exception. Preserve the
  distinct contracts for vector computation, cached row writes, membership
  updates, and whole-index recovery.
- For each approved rename, update Rust definitions, calls, job variants and
  producers, test names and fixtures, log messages, and durable documentation
  that refers to the operation. Check log consumers before changing labels.
- Decide how to handle scripts using the current CLI command names before
  changing names or help. Verify approved command names, compatibility aliases
  if selected, and diagnostic output with the CLI.

## References

- [Shared naming vocabulary](https://github.com/reedable/reedable/blob/main/docs/code/naming-vocabulary.md)
- [Xaga conventional vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/conventional_vocabulary.md)
- [Xaga domain vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
