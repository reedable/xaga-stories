# Build embedding vectors from all tokens

## Summary

Xaga builds each embedding vector from the first token of the model's output. The model,
`all-MiniLM-L6-v2`, is meant to average the output of all tokens. Unrelated texts therefore
look similar to Xaga. This probably affects Topics, related items and semantic search. The
effect on those features has not been measured.

### Evidence and examples

- The model's publisher sets `pooling_mode_mean_tokens` to `true` and `pooling_mode_cls_token`
  to `false` in its
  [pooling configuration](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/raw/main/1_Pooling/config.json).
- `Embedder::load` in `crates/xaga-core/src/embeddings/model.rs` loads the model with
  `try_new_from_user_defined` from `fastembed` 3.14.1. That version always takes the first
  token (`src/text_embedding.rs`, line 293) and offers no other choice.
- The current `fastembed` source has `with_pooling` for this kind of model. It still uses the
  first token when nothing is set, so an upgrade alone would not correct the vectors.

Cosine similarity measured on 2026-12-30 with the installed model files and `fastembed` 3.14.1,
outside Xaga. The average came from a patched copy of the library:

| Compared with "The council approved new cycling lanes." | First token | Average of all tokens |
| ------------------------------------------------------- | ----------- | --------------------- |
| "The city will build bike paths."                       | 0.80        | 0.52                  |
| "Simmer the lentils for twenty minutes."                | 0.53        | 0.04                  |

Existing limits were chosen for the present scores:

- `DEFAULT_TOPIC_THRESHOLD` is 0.8, in `embeddings/db/topic_scores.rs`.
- `inspector_topic_similarity_threshold` defaults to 0.8.
- `DEFAULT_MAX_COSINE_DISTANCE` is 0.5, in `embeddings/db/similarity.rs`.
- A Topic can have a threshold that the user saved.

With averaged vectors, the two sentences about cycling would no longer reach 0.8.

## Development style

**Rapid iteration.** Tests can show that the vectors are correct. Only the user can judge
whether Topics and search give useful results at a given threshold.

Points to judge:

- **Do Topics contain the right articles?** First build averaged vectors with a lower default
  threshold in a copy of a library. Open several Topics and compare them with the current ones.
- **Does semantic search return useful results?** Use the same copy and repeat familiar searches.

## Requirements

- Each vector uses the average of all tokens, leaving out padding, as the model's publisher
  specifies.
- Vectors built the old way and the new way are never compared with each other.

## Open decisions

- How should Xaga get averaged vectors: upgrade `fastembed` and select averaging, or average
  the output itself?
- What should the default thresholds be?
- What should happen to thresholds that users saved? They were chosen for the old scores, and
  they belong to the user.
- How and when should existing libraries rebuild their vectors?

## Remaining work

- Reproduce the scores through Xaga's own `Embedder`.
- Measure the effect on Topics, related items and semantic search.
- Script the story's tests.
