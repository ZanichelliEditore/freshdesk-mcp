# T-106 — `created` in ticket rows and ticket detail

- **Type:** build
- **Phase:** M4 (raised at `/handoff` T-098; not part of M4's Done-when)
- **Status:** done (2026-11-30)
- **Depends on:** none
- **Created:** 2026-11-30

## Goal
Every tool that returns ticket rows or ticket detail through
`src/tools/rows.ts` also returns the ticket's creation date as `created`,
a UTC ISO 8601 instant formatted like `updated`. Today `list_tickets`
filters on it (`created_between`) but no row shows it.

## In scope
- `src/tools/rows.ts`: `TicketRow` and `TicketDetail` gain
  `created: string | null`, placed just before `updated` (cosmetic: no
  test checks key order);
  `ticketRow` (:135) and `ticketDetail` (:162) set
  `created: isoUpdated(ticket.created_at)`; the header comment (:4-31)
  names `created`. Reuse `isoUpdated` as it is (no rename).
- Tests: `test/tools/rows.test.ts` (the `ticket()` helper gains
  `created_at`; the `toEqual` at :71 updated, an `expect(detail.created)` beside :242; `null` cases for an absent and a
  zoneless `created_at`, mirroring :225-235);
  `test/tools/core/get-ticket.test.ts:814-824` (`recent_tickets[0]`).
- Tool descriptions name the creation date: `list-tickets.ts:124`,
  `search-tickets.ts:52`, `find-similar-tickets.ts:222`,
  `get-ticket.ts:229`; `triage-queue.ts:196` reworded so `created` is
  stated once. Each tool's test asserts its listed description names
  `created`.
- Prose that pins the row's fields: SPEC.md §8.4 (:318-319),
  `docs/architecture/overview.md:47` and `:66` (the triage row is no
  longer "`ticketRow` plus `created`"), `docs/tool-catalogue.md:28`
  (`list_tickets`) and `:30` (`get_ticket`), the two rows that describe
  output.

## Out of scope
- `export_tickets`: builds its own rows (`export-tickets.ts:361-414`),
  already writes `created_at`; its CSV column order is pinned by tests.
  Its raw, non-normalised dates are an improvement idea, not this task.
- `triage_queue`'s `signals().created` (:125, :130): kept, `age` and the
  reply signals use it; the row's value is identical.
- Renaming `isoUpdated`.
- Any RFC: the field is additive (`/decompose T-106`, 2026-11-30).

## Spec sections to read
- SPEC.md §8.4
- SPEC.md §14.1

## Files expected to change
- `src/tools/rows.ts`
- `src/tools/toolsets/core/list-tickets.ts`, `search-tickets.ts`,
  `find-similar-tickets.ts`, `get-ticket.ts`, `triage-queue.ts`
  (descriptions only)
- `test/tools/rows.test.ts`, and the five tools' tests under
  `test/tools/core/` (description assertions; `get-ticket.test.ts` also
  the `recent_tickets` row)
- `SPEC.md`, `docs/architecture/overview.md`, `docs/tool-catalogue.md`

## Wireframes
`none`

## Acceptance
`test/tools/rows.test.ts`: `ticketRow` and `ticketDetail` give
`created: "2026-01-02T09:00:00.000Z"` for
`created_at: "2026-01-02T10:00:00+01:00"`, and `null` for a `created_at`
absent or without a zone; `get-ticket.test.ts`'s `recent_tickets[0]`
holds `created`; each of the five tools' tests asserts its listed
description names `created` (`triage_queue`'s once); SPEC §8.4, the
overview and `docs/tool-catalogue.md:28` and `:30` name it; `export_tickets` unchanged; `make quality` green.

Split point (only if the session runs long): T-106a `rows.ts`, its tests,
SPEC and overview; T-106b descriptions and catalogue.

Note: the ticket view (`GET /tickets/{id}`) carrying `created_at` is
assumed from Freshdesk's documentation, not measured; no code reads it
from a view today. A view without it gives `created: null`, not an error.

---
*Filled at `/handoff`:*

## Done
- `bef1a60`: `created` in `ticketRow` and `ticketDetail` (`src/tools/rows.ts`);
  tests `test/tools/rows.test.ts::ticketRow > gives id, status and priority
  names, category labels, agent, group and an ISO date with zone`,
  `::ticketRow > gives created null for %s`, `::ticketDetail > gives every
  field by label, customer text wrapped and names plain`,
  `::ticketDetail > gives created null for %s`;
  `test/tools/core/get-ticket.test.ts::adds the requester's recent tickets
  as compact rows, this ticket left out`; the five tools' description
  tests (`triage_queue`'s counts `created` once). With `src` stashed, 12
  of these fail. SPEC §8.4, overview, catalogue `:28` and `:30` amended.
  The owner's go at `/pickup` (2026-11-30) confirmed the three defaults.
- `make quality` exit 0: Vitest 4965 passed (62 files), `tools/checks`
  159 OK, gitleaks Passed.

## Dead ends
none

## Open doubts
- The ticket view (`GET /tickets/{id}`) carrying `created_at` is still
  assumed from Freshdesk's documentation, not measured; without it
  `get_ticket` shows `created: null` (fails safe). A `make smoke` run
  would settle it.

## Context pressure
low

## Next action
none (done).
