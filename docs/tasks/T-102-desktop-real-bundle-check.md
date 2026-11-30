# T-102 — Real-bundle Desktop check and `sensitive` recheck (owner installs)

- **Type:** spike
- **Phase:** M4
- **Status:** done (2026-11-30)
- **Depends on:** T-092
- **Created:** 2026-11-30

## Goal
Facts about the real bundle on Claude Desktop that gate T-097, T-098
and T-099 (RFC `2026-11-27-mcpb-bundle` decisions 3, 4, 6, 11): it
starts on Desktop's Node, the key is not kept in clear, `${__dirname}`
expands, and what an unsigned bundle shows.

## In scope
- The session builds the bundle with `make mcpb` and gives the owner
  exact steps; the owner installs by double-click.
- Desktop and OS version; `process.versions.electron` present and the
  Node version (a start on the machine's own Node must not pass
  unnoticed); one `core` read answered.
- Steps in this order: install with dummy key A; run the recheck;
  reconfigure with dummy key B; run the recheck again (the key-rotation
  path); then reconfigure with the real key; then the `core` read.
- `sensitive` recheck (T-091 "Open doubts"): the dummy key typed in the
  form only, never in the manifest; no `--exclude`; counts over
  Desktop's support and log folders, the installed `manifest.json`
  included, for the ASCII form, the UTF-16LE form and the base64 form at
  all three offsets (base64 of `key`, `x`+`key`, `xx`+`key`, edge
  characters trimmed), with a tool that runs on macOS (BSD `grep` has no
  `-P`: `LC_ALL=C grep -c -a -F` on literal bytes, or `perl`), and
  inside compressed files (`zgrep`) or those files listed as not
  checked; and positive evidence of where the key is kept (e.g. a
  keychain entry listed by service name). Every count comes from a
  command that exited 0 or 1; an error, a file not checked, or zero
  counts with no storage found is "unresolved", not yes.
- Counts recorded per folder as `~/Library/...`, never raw `grep`
  output (it prints home paths: AGENTS.md rule 2).
- `${__dirname}`: a local variant (scratchpad, nothing tracked) whose
  manifest sets `FRESHDESK_MCP_CONFIG` to
  `${__dirname}/team-config.json` with a synthetic team file enabling
  `write`; yes if `write` tools are listed.
- What Desktop shows for an unsigned bundle (text or screenshot, for
  T-097).
- One `core` read on the real account: the call only, no value recorded.

## Out of scope
- Any tracked change except this task file's results and SPEC.md
  §10's key line.
- Fixing a `${__dirname}` failure: a new row before T-103 and T-098,
  which T-103 then depends on (resolve a
  relative `FRESHDESK_MCP_CONFIG` against the entry point).

## Stop rule
If the key is found in clear, or its storage stays unresolved, M4 stops: the owner decides (RFC decision
11). Rows T-097 and T-099 do not start.

## Spec sections to read
- SPEC.md §10
- SPEC.md §13

## Files expected to change
- this task file only; SPEC.md §10's key line once the recheck is done

## Wireframes
`none`

## Acceptance
"Done" holds dated yes/no lines, in the step order above: Desktop and OS
version; Electron present and Node version; for dummy key A at install
and dummy key B at reconfigure, the ASCII, UTF-16LE and three-offset
base64 counts per folder (as `~/Library/...`, no exclusion, compressed
files searched or listed), each from a command that exited 0 or 1; where
the key is kept (found, or "unresolved", which gates T-097 and T-099
like "in clear"); SPEC.md §10's key line updated to what was found; one
`core` read answered with the real key; `${__dirname}` expanded
(yes/no); unsigned-bundle warning text; no account value tracked;
`make quality` green.

---
*Filled at `/handoff`:*

## Done
Measured 2026-11-30 by the owner (installs, form, chat) and the session
(searches and log reads on the same machine), on the bundle from
`make mcpb` at `e118ab2` (manifest 0.3.1, SHA-256 `626da840...cdf3b`)
and a scratchpad variant of it. Nothing of either tracked; two random
dummy keys, typed in the install form only, never in a manifest.

- Desktop `7.37095.0` (bc368c), macOS `27.2.1`, arm64: yes.
- Electron present: yes. Node `24.22.3` (meets `>=22.19`): yes. Both
  from the variant's probe on stderr (`main.log`, `[UtilityProcess
  stderr]`: `node=24.22.3 electron=present`). For the real bundle the
  Desktop log says "Using built-in Node.js for MCP server" and "Using
  UtilityProcess ... isUsingBuiltInNodeForMcp is true and compatibility
  matrix is not specified", the same lines as for the variant; that it
  runs the same Node is inferred from that, not probed.
- Install: two dialogs (the unsigned text below, then "Do you want to
  install Freshdesk MCP? ... Cancel / Install"); the server lands
  **Disabled** with a Configure button; edited later from Settings →
  Customize → Connectors, double-click the entry.
- Dummy key A at install, then recheck (scratchpad `recheck.py`, Python,
  exit 0, no file unreadable, no exclusion; ASCII / UTF-16LE / base64 at
  offsets 0, 1, 2, edge characters trimmed; gzip and zlib decoded):
  - `~/Library/Application Support/Claude`: 20653 files, 0 / 0 / 0 / 0 / 0.
  - `~/Library/Logs/Claude`: 12 files, 0 / 0 / 0 / 0 / 0.
  - Also 0 in `~/Library/Preferences/com.anthropic.claudefordesktop.plist`
    and the two `~/Library/Caches/com.anthropic.claudefordesktop*` folders.
  - Compressed and not decoded, searched raw only (listed by the script,
    17): LevelDB `.ldb`, 5 under `Session Storage`, 5 under
    `Local Storage/leveldb`, 3 under `IndexedDB` stores (claude.ai,
    `WebStorage`, one `Partitions` store); and four `vm_bundles/*.zst`.
    Closed after the scoped review round (security-reviewer, 2026-11-30),
    so neither file kind is left "not checked":
    - The four `.zst` were last modified 2026-11-24, before key A was
      typed (the install screenshot is 11:13:41), so cannot hold A or B.
    - Every `.ldb` present at 11:36 (9 tables; the A-time tables
      `000008` to `000017` and `000204` to `000210` had been compacted
      into them) decoded with a scratchpad pure-Python SSTable and
      Snappy reader (`ldbdecode.py`, no dependency), exit 0, no table
      failed; keys A and B in all five forms: 0. Control: decoding grew
      every table (e.g. 16 KB to 60 KB) and raised `https` matches
      (e.g. 11 raw to 122 decoded), so raw search alone would have
      missed content. A value overwritten before a compaction is not
      covered (Open doubts).
  - The installed `manifest.json` searched with the rest: 0.
  - The server was running with key A when searched: Desktop's server
    log shows a start at 11:17:44 (+01:00), the search ran at 11:18:50.
- Dummy key B by reconfigure (server restarted 11:21:55), then recheck
  at 11:22:40, exit 0:
  - `~/Library/Application Support/Claude`: 20800 files, 0 / 0 / 0 / 0 / 0;
    15 compressed files searched raw only.
  - `~/Library/Logs/Claude`: 12 files, 0 / 0 / 0 / 0 / 0.
  - The plist and the two Caches folders: 0 / 0 / 0 / 0 / 0.
  - Key A searched again over the same places: all 0 (no leftover).
- Where the key is kept: found. The extension's settings file under
  `~/Library/Application Support/Claude/Claude Extensions Settings/`
  holds `userConfig.api_key` as `__encrypted__:` + base64 (62
  characters, same with A and B), `domain` in clear. The base64 decodes
  to 35 bytes: `v10` (Electron `safeStorage` on macOS) + 32 bytes, two
  AES blocks, which fits a 20-character key; not hex (that would be 40
  characters). The `v10` decode was done after the real-key reconfigure,
  on that value, also 62 characters. A keychain service
  `Claude Safe Storage` exists (listed by name, exit 0); that it holds
  this ciphertext's encryption key is Electron's design, not measured.
- SPEC.md §10's key line updated to this.
- One `core` read with the real key (`count_tickets`, a new chat): yes,
  a number, no error. No value recorded. Also proves the reconfigure
  took effect.
- `${__dirname}` expanded in `env`: yes. Variant (scratchpad): manifest
  with `FRESHDESK_MCP_CONFIG` = `${__dirname}/team-config.json`, no
  team-file field, a synthetic file with `toolsets` `core` and `write`,
  and a `probe.mjs` entry logging shapes then importing `dist/cli.js`.
  Probe: `config=expanded`; `add_note` and `update_ticket` listed.
  Checked locally first: expanded lists 19 tools, the literal
  placeholder stops the start (`ENOENT`, exit 1). No fallback row needed.
- Unsigned-bundle warning, verbatim: "Installing will grant this
  extension access to everything on your computer. Any developer
  information shown has not been verified by Anthropic. Ensure you trust
  the source of this extension before installation." (red "!" icon;
  beside it "All requirements met", "Made by Zanichelli Editore",
  "License MIT").
- No account value tracked: yes (domain and key named by role only).
- Cleanup: variant uninstalled; the public bundle left installed and
  enabled with the real key (owner's choice).
- Commits: `edce32f` (results), then review fixes and the handoff
  commit. `make quality` exit 0 at `edce32f`'s tree, 2026-11-30: Vitest
  "Test Files 59 passed (59)", "Tests 4844 passed (4844)";
  `tools/checks` "Ran 150 tests", OK; gitleaks Passed.

## Dead ends
- The real server logs nothing on start, so Node and Electron were not
  readable from the real bundle's run; a probe entry in the variant
  (`probe.mjs`, then `import("./dist/cli.js")`) gave them. Its stderr
  lands in `~/Library/Logs/Claude/main.log` as `[UtilityProcess
  stderr]`, not in the server's own `mcp-server-*.log`.

## Open doubts
- The `.ldb` tables searched at 11:18 and 11:22 no longer exist; their
  live content was decoded in the tables that replaced them (11:36). A
  value written and overwritten before a compaction would be missed.
- The fix that closed the compressed files (decode and mtimes) came
  after the scoped review round and was not reviewed (AGENTS.md rule 9:
  no third round); the owner judges it.
- Hex and URL-encoded forms not searched; the `v10` decode rules them
  out for the settings field only.
- Places outside the searched folders not searched: the unified log,
  `/private/var/folders`, `~/Library/Saved Application State`.
- Desktop's own UI paths (Settings → Customize → Connectors; installs
  Disabled) are as of Desktop `7.37095.0`; T-097 should quote them with
  that version.

## Context pressure
ok

## Next action
none (done).
