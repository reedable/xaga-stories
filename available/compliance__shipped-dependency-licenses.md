# Distribute licenses for all shipped dependencies

## Summary

Generate and verify license notices and source-availability instructions for
all dependencies shipped in each release artifact, including direct and
transitive Rust and frontend dependencies.

### Evidence and examples

The image-validation dependency chain includes MPL-2.0 `avif-parse` 2.1.0,
its MIT OR Apache-2.0 dependencies `bitreader` 0.3.11,
`fallible_collections` 0.5.2, and `leb128` 0.2.7, and MIT `quick-xml`
0.37.5. Use these as verification cases and inspect the artifact for notices,
source instructions, and the BSD-2-Clause AVIF test fixture.

## Requirements

- Generate notices from the exact resolved graph and license texts of all
  shipped dependencies for each binary artifact produced by the release
  pipeline. Include bundled third-party components outside the Cargo and npm
  graphs. Apply the license requirements of every included component.
- Package the notices and any required instructions for recipients to obtain
  the matching source with every release binary. Use version-specific source
  references and supply required source with the package when a matching
  copy is unavailable at those references. Record the applicable license
  choice for dependencies offered under multiple licenses. Fail the check if a
  shipped component's license or required distribution material is unresolved.
- Tell recipients how to obtain the matching MPL-covered source and preserve MPL notices and rights.
- Include modifications to MPL-covered files in the offered source.
- Preserve the selected MIT, Apache-2.0, and BSD-2-Clause notices where their terms require them.
- Include the fixture's BSD-2-Clause attribution if any distributed artifact contains it.
- Verify compliance against the packaged artifact, not only repository files.

## Remaining work

- Configure a reproducible process to generate and package compliance
  material for the complete shipped dependency inventory.
- Inspect each packaged target for included dependencies, notices, source instructions, and test fixtures.
- Add a scripted release completion check. Use the most recent published
  release with a passing record for the same target and channel (release
  candidate or final), across release branches. Retain the inventory and
  compliance file manifest with the published release, covering both the app
  archive and DMG. Only successful publication can advance the baseline.
  Run the full check automatically if no verified baseline exists or if a
  shipped dependency changes. Compare resolved versions and source or content
  identities so patched or replaced inputs trigger the check at the same
  version. Provide a manual entry point to run the full check on the final
  packages, including to verify intentional notice changes on an unchanged
  dependency inventory before publishing.
- On every release, check the final packages for the expected notice files
  and source instructions before publication, including when the dependency
  inventory has not changed. Block release draft creation or asset upload if
  an expected file is absent or differs from the verified compliance file
  manifest. Bind automatic and manual check results to the exact asset hashes
  used by the release workflow. Preserve the existing manual publication of
  the verified draft. Verify the gate by removing a notice from a package with
  an unchanged inventory.
- When the check runs, inspect the final package and fail the release gate if
  required notices, source instructions, or fixture attributions are missing.
  Verify that a missing baseline or a dependency version upgrade triggers the
  check, an unchanged inventory skips the automatic run, a failed check
  leaves the baseline intact, and a manual run works in all cases.
- Obtain legal review before external distribution if the intended notice or source-offer mechanism remains uncertain.

## References

- `src-tauri/Cargo.toml`
- `Cargo.lock`
- `src-tauri/tauri.conf.json`
- `.github/workflows/release-pipeline.yml`
- `src-tauri/tests/fixtures/README.md`
- [Mozilla Public License 2.0](https://www.mozilla.org/en-US/MPL/2.0/)
- [Mozilla MPL FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/)
- [AVIF fixture source](https://github.com/link-u/avif-sample-images/blob/master/README.md)
