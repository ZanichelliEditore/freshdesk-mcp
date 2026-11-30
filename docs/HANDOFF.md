# HANDOFF

*Rewritten from scratch at every `/handoff`. One page. Point at artifacts
(commits, `path::test`, run URLs); don't narrate. An empty section says
"none".*

- **Written:** `2026-11-30T11:37:35+01:00`
- **Describes commit:** `d646b19` (T-102 handoff), pushed to
  `ZanichelliEditore/freshdesk-mcp`. **CI:** green,
  https://github.com/ZanichelliEditore/freshdesk-mcp/actions/runs/46401913926
  (workflow `quality`, success).

- **Current task:** T-102 (real-bundle Desktop check, `sensitive`
  recheck), done (2026-11-30). Started from `e118ab2`. Results
  `edce32f`, review fixes `4493570`, handoff commit above. Task file
  "Done" holds every dated line; SPEC.md §10's key line updated.

- **Next action:** `/pickup` takes T-094 (first `todo` in row order,
  depends on T-092 `done`): `docs/tasks/T-094-release-mcpb-jobs.md`.

- **Read before anything else:** T-102 task file "Done" and "Open
  doubts"; `docs/journal.md` 2026-11-30, the two T-102 entries.

- **Reviews:** R1 = `edce32f`. Full round `e118ab2..edce32f`; scoped
  round `edce32f..4493570`. All four quotes matched in both rounds,
  except the first full-round `code-reviewer`, which misquoted the
  `--stat` line (stale diff file, red gate): redispatched on the same
  file, quotes matched.
  - `code-reviewer`, full: 6. SPEC overclaim and keychain wording:
    fixed. `make quality` line, key B counts, Electron source, `.ldb`
    split: fixed. Scoped: no blocking finding, 4 parked.
  - `security-reviewer`, full: 4. Server not shown running with the
    dummy keys: fixed (log timestamps). `__encrypted__:` label only:
    fixed (`v10` + 32 bytes decoded). SPEC caveats: fixed. Stop-rule
    clause: see scoped. Scoped: 1 fail-open, raw-only `.ldb`/`.zst`
    renamed "accepted"; fixed after the round by decoding all 9 `.ldb`
    tables (0) and `.zst` mtimes before key A. **This last fix is
    unreviewed** (rule 9, no third round); owner judges. 3 parked.
  - `compliance-reviewer`: wireframes `none`, both rounds.
  - Parked items: `docs/improvements.md` entry `4493570`.

- **Proposed plan changes:** none new. Pending: proposed T-101
  (2026-11-27). Owner asked 2026-11-30 whether npm gets `write`/`send`
  before 1.0.0: answer given (only via T-098's tag); no row raised.

- **Open doubts:**
  - The post-scoped-round decode fix (above), unreviewed.
  - `.ldb` tables searched at 11:18 and 11:22 compacted away; their
    live content decoded in today's tables. Hex and URL-encoded forms
    not searched outside the settings field.
  - Node/Electron probed in the variant only; real bundle by Desktop's
    log lines.
  - Desktop UI paths (Customize → Connectors; installs Disabled) are as
    of `7.37095.0`, for T-097.
  - Carried: `.claude/commands/handoff.md` hash differs from
    `.faigo.json` (keep skip-CI suffix and full SHA on a faigo
    `update`); `fwd_emails` before T-098 (T-100); send RFC's stale
    A-lines (T-087, T-100); public note to ticket CCs (T-087); mcpb
    2.1.2 on zod 4 now installed and run once on Desktop (T-102).

- **Dead ends:** the real server logs nothing on start; the version
  came from a probe entry in a scratchpad variant (task file).

- **Known red:** none.

- **Checkpoint:** `make quality` exit 0 on the handoff tree: Vitest
  "Test Files 59 passed (59)", "Tests 4844 passed (4844)";
  `tools/checks` "Ran 150 tests", OK; gitleaks Passed.
