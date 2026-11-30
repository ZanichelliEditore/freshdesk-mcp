# T-094 — `release.yml` builds and attaches the `.mcpb` to the GitHub release

- **Type:** build
- **Phase:** M4
- **Status:** doing (2026-11-30)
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
Commits and tests, not narration.

## Dead ends
none

## Open doubts
none

## Context pressure
low | ok | tight | overflowed — and, if tight or overflowed, how it should
have been split.

## Next action
Only if the status is still `doing`: the exact first step for the next
session.
