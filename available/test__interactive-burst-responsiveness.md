# Test responsiveness during sustained Interactive work

## Summary

Reproduce the conditions of the earlier Interactive queue slowdown using
today’s code and report the result to the user.

### Question

Does sustained Interactive work still delay read-state updates, slow list
reads, or stall embedding progress?

In the original incident, sustained Interactive work coincided with delayed
read-state changes, stalled embeddings, and slow list reads. Xaga now compacts
during Interactive work. The user has not seen the slowdown for months, so
test whether a similar condition still occurs before pursuing batching.

### Outcome

Report the tested commit, environment, fixture size and workload, and elapsed
time. State whether the symptoms reproduced and under what conditions.
Include Interactive queue depth or drain time, read-state visibility latency,
list latency, commit and compaction timings, and embedding progress. Include
reproduction steps and any limits of a negative result.

### Implications

If the slowdown reproduces, the measurements can identify the bottleneck
and inform a follow-up. If it does not reproduce, the report establishes
which workloads were tested and what remains unverified.

## Requirements

- Use an isolated, disposable library and synthetic input. Exercise sustained
  Interactive ingestion or state updates while reading lists and marking
  individual entries read. Include a baseline without the burst and test at
  Xaga’s declared design scale or report the largest scale reached.
- Exercise the current compaction schedule and production queue behavior.
  Limit changes to fixtures, test coverage, and measurement.

- Run a finite workload that keeps the Interactive queue nonempty across
  several compaction cycles, then observe it draining. Report the duration,
  peak queue depth, read latency and timeouts, and embedding progress. Compare
  early and late intervals and the post-burst baseline to distinguish
  temporary contention from worsening latency or failure to recover.

## Remaining work

- Run the baseline and burst scenarios. Verify committed read state reaches
  the UI and check whether list reads or embedding progress degrade as work
  accumulates.
- Deliver the report to the user.

## References

- [Original incident](https://github.com/reedable/xaga/blob/a72c7a4/docs/backlog/interactive_batch_command.md)
- [Current Interactive service loop](../../xaga/crates/xaga-core/src/embeddings/service.rs)
- [Design scale](../../xaga/docs/architecture/design_scale.md)
- [Batching proposal](../deferred/enhancement__interactive-batch-command.md)
