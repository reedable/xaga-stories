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

- Establish the license and distribution permission for the shipped
  `@reedable/lliwio-css` 0.0.5 package. Its installed package has neither a
  license declaration nor a license text; the upstream license API returned
  HTTP 404. Do not infer its terms from other Reedable software.
- Supply matching copyright and license material for these installed Rust
  package versions, with content-pinned supplements and immutable upstream
  provenance. The local source packages omit their full license text, and
  upstream retrieval is currently unavailable:

  - `alloc-stdlib@0.3.0`
  - `block2@0.6.2`
  - `convert_case@0.4.0`
  - `jieba-macros@0.10.4`
  - `jieba-rs@0.10.4`
  - `kanaria@0.2.0`
  - `lindera@3.0.7`
  - `lindera-dictionary@3.0.7`
  - `never@0.1.0`
  - `number_prefix@0.4.0`
  - `objc2@0.6.4`
  - `objc2-encode@4.1.0`
  - `phf@0.8.0`
  - `phf@0.10.1`
  - `phf_generator@0.10.0`
  - `phf_macros@0.10.0`
  - `phf_shared@0.8.0`
  - `phf_shared@0.10.0`
  - `seahash@4.1.0`

- Complete the native distribution inventory and review all bundled native
  components and data against the generated inventory. In particular,
  `ort-sys` 2.0.0-rc.4 downloads ONNX Runtime 1.18.1 outside Cargo. The
  `aarch64-apple-darwin` archive in its `dist.txt` has SHA-256
  `B42BE76AFB9495983A6D5D498D56D5E685B018F1011EF4C5B8C56124B192FD37`.
  Obtain its exact upstream license, third-party notices, source identities,
  and any required matching covered source. Review the actual Pyke-distributed
  archive rather than assuming that the nominal upstream version completely
  identifies its contents. Record reviewed input and source content identities
  in `compliance/supplements.json`. Upstream ONNX Runtime license retrieval
  currently returns HTTP 404 from this environment.
- Review the selected license terms against the actual preserved texts and
  attributions for the complete inventory. Generation must finish without
  unresolved inputs before packaging or external distribution. Obtain legal
  review if the intended mechanism remains uncertain.
- Verify the final Xaga app archive and DMG, including notice coverage,
  matching source, fixture attribution, automatic baseline behavior, and the
  unchanged-inventory missing-notice gate, using the handoff below. Keep the
  story active until this passes.

### Verification handoff

Use Xaga commit `52071fd266d205ea2b0f37368fb8d2118e3521d7` on published branch
`compliance__shipped-dependency-licenses` as the implementation starting point.
Resolve the remaining licensing inputs in follow-up commits and record the
exact final commit verified. The checks below require macOS Apple Silicon,
Node.js 24, the supported Rust toolchain and target, Protocol Buffers, installed
JavaScript dependencies, disk-image mounting, and access to the matching source
and license material. Release baseline lookup additionally requires authenticated
GitHub read access to `reedable/xaga`.

1. Run `npm ci`,
   `cargo fetch --locked --target aarch64-apple-darwin`,
   `npm run ui:build`, and `npm run licenses:generate`. Require zero
   unresolved inputs; inspect `target/compliance/unresolved.json` when it
   fails. Retain the resulting inventory and verify the specific AVIF-chain
   cases in this story against the chosen terms, preserved notices, and
   matching source.
2. Build with `npm run tauri -- build --target aarch64-apple-darwin`.
   Inspect the generated `Xaga.app` and DMG under
   `target/aarch64-apple-darwin/release/bundle/`. Both must contain the
   generated inventory, complete notice manifest, source instructions, and
   matching covered source. Inspect every included native component and
   determine whether test fixture bytes are present; preserve the bundled
   fixture attribution in either case. Record component counts, relevant
   paths, source identities, and package hashes.
3. After integrating the resolved implementation, use the documented RC or
   final release workflow to seal the exact final assets and create their
   verified draft. Confirm that both final asset hashes and the prepared
   commit match `compliance.json`, that the record is uploaded with
   `release.json`, and that publication remains manual. No verified RC or
   final baseline currently exists, so the first run in each channel must
   report a full check.
4. With the workflow's retained directory supplied as `RELEASE_PACKAGE`,
   run `npm run licenses:verify` to force inspection of both exact final
   packages. Check that an unchanged inventory can reuse a published passing
   manifest, a version or same-version content replacement requires a full
   check, and intentional notice changes require a manual full check.
   Removing a notice from a package with an unchanged dependency inventory
   must fail before draft creation or asset upload; use an isolated copy of
   the retained package for destructive verification. Preserve the previous
   published baseline and record the failure evidence. Do not publish a
   verification-only or damaged package.
5. Retain the passing inventory, compliance manifest, exact final asset hashes,
   selected baseline identity, and automatic/manual results with the release.
   Keep the story open if any real-artifact or licensing requirement remains
   unverified.

## References

- `src-tauri/Cargo.toml`
- `Cargo.lock`
- `src-tauri/tauri.conf.json`
- `.github/workflows/release-pipeline.yml`
- `src-tauri/tests/fixtures/README.md`
- [Mozilla Public License 2.0](https://www.mozilla.org/en-US/MPL/2.0/)
- [Mozilla MPL FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/)
- [AVIF fixture source](https://github.com/link-u/avif-sample-images/blob/master/README.md)
