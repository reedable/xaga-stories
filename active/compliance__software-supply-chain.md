# Assess Xaga release supply-chain controls

## Summary

Assess how malicious code could enter a Xaga release through frontend or Rust
dependencies, first-party source changes, build tooling, CI, or release
infrastructure. Bundled frontend code already has the app origin's trust and
can attempt permitted native commands. Bundled Rust code runs with the app
process's OS permissions. The browser CSP cannot establish the integrity of
either component. Trace one published macOS release and use two tabletop
scenarios to identify gaps and scope follow-up work.

## Requirements

- Cover prevention, detection, and response from source and dependency changes
  through building, signing, and distribution.
- Trace one published artifact to its source revision, resolved inputs, and
  build run using available records. Identify which records can link other
  releases to a suspect input and what evidence is missing. Distinguish
  artifact integrity and provenance from evidence that the inputs were safe.
- Define who can pause distribution and publish a replacement, how users learn
  whether their version is affected, and how to recover when the normal
  release workflow or its credentials may be compromised.

## Remaining work

- Map the current npm and Cargo inputs, including direct and transitive
  dependencies, release tarballs, and code that runs during installation or
  build. Map GitHub Actions, release credentials, signing, and distribution.
  Record current controls and where an attacker could introduce a change.
- Compare preventive controls proportionate to those paths. Evaluate dependency
  review and automated alerts, verification of pinned inputs and CI actions,
  least-privilege build and release jobs, credential separation, and release
  provenance. Record options and trade-offs for release-blocking checks,
  exception approval, and evidence retention.
- Draft an incident runbook for a suspect dependency and for a compromised
  build or release system. Cover triage, evidence preservation, affected
  versions and platforms, pausing or withdrawing distribution, credential
  revocation and rotation, and rebuilding from independently verified inputs.
  Define how to publish an advisory and how users with an installed copy can
  verify and move to a clean release. Include how to assess possible exposure
  of local library data and credentials.
- Walk through both scenarios using the selected release and its published
  `release.json`. Record which steps existing controls support, where either
  scenario stalls, and what follow-up work would close each gap. Finish with
  the release trace, both walkthroughs, and a draft runbook with open decisions
  marked. Make production control changes in follow-up work.

## References

- [Development, build, and release cycle](../../xaga/docs/development/release_cycle.md)
- [Shared release pipeline](../../xaga/.github/workflows/release-pipeline.yml)
- [Tauri command boundary](../../xaga/docs/architecture/security/command_surface.md)
- [Release artifact sealing](../../xaga/scripts/prepare-release.mjs)
- [Release artifact verification and publication](../../xaga/scripts/publish-release.mjs)
