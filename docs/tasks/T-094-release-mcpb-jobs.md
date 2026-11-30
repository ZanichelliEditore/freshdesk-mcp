# T-094 — `release.yml` builds and attaches the `.mcpb` to the GitHub release

- **Type:** build
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-092
- **Created:** 2026-11-26 (sized 2026-11-30, `/decompose M4` amendment)

## Goal
On a `v*` tag, CI packs the public bundle in a read-only job and a
separate attach job creates the GitHub release with the bundle and its
SHA-256 (RFC `2026-11-27-mcpb-bundle` decision 5).

## In scope
- Pack job: `contents: read`, runs `make mcpb`, uploads the bundle as an
  artifact, gives its SHA-256 as a job output.
- `build` gives the npm tarball's SHA-256 as a job output; `publish`
  recomputes it on download and refuses a mismatch.
- Attach job: the only job with `contents: write`;
  `needs: [quality, gitleaks, build, <pack>]`; `publish`'s exact `if:`;
  both tag checks (`release_version.py "$GITHUB_REF_NAME"`, tagged
  commit an ancestor of `origin/main`); recomputes the bundle's SHA-256
  and refuses a mismatch; runs only `gh release create
  "$GITHUB_REF_NAME" --verify-tag` with the SHA-256 in the notes; no
  `npm`, no `npx`, no kept checkout credentials.
- Every `uses:` pinned by SHA.
- After `make quality` is green and pushed: start one `workflow_dispatch`
  run with `gh workflow run` (owner allowed, 2026-11-30) and watch it
  (`gh run watch`).

## Build guard: none (owner, 2026-11-30)
The hash checks give transit integrity only. Guarding the build itself
against a compromised dependency (`--ignore-scripts`, packing from
`build`'s tarball, comparing server files) is not done: the owner
accepts the risk. Do not add them.

## Out of scope
- The internal bundle (T-095, T-103). Signing (unsigned, decision 4).

## Split point
Pack job and the `build`-to-`publish` hash first; attach job second.

## Spec sections to read
- SPEC.md §11

## Files expected to change
- `.github/workflows/release.yml`
- `tools/checks/test_release_workflow.py`

## Wireframes
`none`

## Acceptance
`tools/checks/test_release_workflow.py` asserts: the pack job's
`contents: read` and hash output; `permissions(attach)` exactly
`contents: write`, no `id-token`, and `id-token: write` still appears
once (in `publish`); `needs(attach)` = `quality`, `gitleaks`, `build`
and the pack job; `publish`'s `if:`; both tag checks; only
`gh release create --verify-tag`; no `npm`/`npx`; `persist-credentials:
false` on attach's checkout; no job references a token or secret except
attach, whose one reference is `github.token` as `GH_TOKEN` on the
`gh release create` step (the existing token and permission tests
narrowed to exactly this, not loosened for the file); the hash
recomputed by `publish` and attach; every `uses:` by SHA; `make quality` green; one
`workflow_dispatch` run green with the bundle artifact, its URL in
"Done".

*Amended by the owner, 2026-11-30:* the dispatch run
https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46403091149
(on `3af8483`) is accepted as the run: `pack` green with the `mcpb`
artifact; `dry-run` red for a reason outside this task (`npm publish
--dry-run` refuses 0.3.1, already on npm).

---
*Filled at `/handoff`:*

## Done
- `3af8483`: `.github/workflows/release.yml` jobs `pack` (`contents: read`,
  `make mcpb`, artifact `mcpb`, output `sha256`) and `attach` (`contents:
  write`, publish's `if:`, both tag checks, recheck, one `gh release
  create "$GITHUB_REF_NAME" --verify-tag`); `build` output `sha256`,
  rechecked by `publish`. Tests in `tools/checks/test_release_workflow.py`
  (`BundleAndHashes::*`, `ReleaseWorkflow::test_only_attach_references_a_token_and_only_to_create`,
  `ReleaseWorkflow::test_version_script_runs_on_the_tag_before_publish_and_attach`,
  `ReleaseWorkflow::test_tagged_commit_must_be_on_main_before_publish_and_attach`).
  Red first: 9 failures, 3 errors before the workflow edit.
- `bd4f764` (review fixes): hashes assigned first and refused unless 64
  hex digits, `EXPECTED` included; tests run the scripts under `bash -e`
  with unreadable-file cases;
  `BundleAndHashes::test_attach_runs_on_a_tag_push_after_every_check`
  pins attach's actions to checkout and download-artifact;
  `test_every_checkout_drops_its_credentials`,
  `test_no_run_script_interpolates_an_expression`;
  `docs/architecture/overview.md` CI line.
- Mutation check (main session, 2026-11-30): 17 hand mutations of
  `release.yml` (no `--verify-tag`, wrong `needs`, `pack` with write,
  recheck removed, credentials kept, extra `gh`, extra secret, token in
  `dry-run`, extra action in attach, `${{` in `run:`, format checks
  removed, and more): each one turned the suite red.
- Dispatch run on `3af8483`:
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46403091149.
  `quality` (22.19, 24), `gitleaks`, `build` and `pack` green, artifact
  `mcpb` 2953023 bytes; `dry-run` red (`npm error You cannot publish over
  the previously published versions: 0.3.1.`); accepted by the owner,
  2026-11-30 (amendment above, `122a3d4`).
- `make quality` on `bd4f764`: Vitest 59 files, 4844 tests passed;
  `tools/checks` "Ran 159 tests", OK; gitleaks Passed.

## Dead ends
- A first mutation of "an extra `gh` command" hit the comment line naming
  `gh release create`, not the step, and passed; re-anchored on the step,
  it failed as it should. Not a test gap.

## Open doubts
- `attach` and `publish`'s recheck have not run in CI: only a `v*` tag
  reaches them (T-098). Watch that first run, including
  `download-artifact` in a job holding only `contents: write`.
- `dry-run` is red on every `workflow_dispatch` until `package.json` holds
  an unpublished version; no row raised (owner chose option 1 alone,
  2026-11-30); parked in `docs/improvements.md` entry `bd4f764`.
- `code-reviewer` made one no-op Bash call (`echo skip`) in the full
  round, against rule 8.

## Context pressure
ok

## Next action
none (done).
