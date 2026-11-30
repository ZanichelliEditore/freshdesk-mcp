// T-103: what `make mcpb-internal TAG=` trusts from the GitHub release (RFC
// 2026-11-27-mcpb-bundle decision 6). The tag's form is checked before any
// URL, path or command is built from it; the downloaded bundle's SHA-256
// must equal the one line `freshdesk-mcp.mcpb SHA-256: <64 hex>` that the
// release workflow writes into the notes (.github/workflows/release.yml,
// "create the release"). No line, two lines, or a malformed value refuse.
// This proves the file matches the release page, not that CI built it. The
// network side is in cli.ts, which no test imports.

import { createHash } from "node:crypto";
import { RefusalError } from "./guards.js";

/** The asset the release workflow attaches, and the label of its notes line. */
export const BUNDLE_ASSET = "freshdesk-mcp.mcpb";

const TAG = /^v\d+\.\d+\.\d+$/;
const NOTES_LINE = /^freshdesk-mcp\.mcpb SHA-256: (.*)$/;
const SHA256 = /^[0-9a-f]{64}$/;

/** What the build reads from the release: its notes and its public bundle's bytes. */
export interface Release {
  notes(tag: string): Promise<string>;
  bundle(tag: string): Promise<Uint8Array>;
}

/** `tag` when it is `v<x.y.z>`; refused otherwise. */
export function checkTag(tag: string | undefined): string {
  if (tag === undefined || !TAG.test(tag)) {
    throw new RefusalError(
      `Refused: TAG must match ^v\\d+\\.\\d+\\.\\d+$ (got ${JSON.stringify(tag)}).`,
    );
  }
  return tag;
}

/** The SHA-256 the notes state for the bundle. */
export function notesSha256(notes: string): string {
  const values = notes.split(/\r?\n/).flatMap((line) => NOTES_LINE.exec(line)?.slice(1, 2) ?? []);
  if (values.length === 0) {
    throw new RefusalError(`Refused: the release notes have no "${BUNDLE_ASSET} SHA-256:" line.`);
  }
  if (values.length > 1) {
    throw new RefusalError(
      `Refused: the release notes have more than one "${BUNDLE_ASSET} SHA-256:" line.`,
    );
  }
  const value = values[0] ?? "";
  if (!SHA256.test(value)) {
    throw new RefusalError(
      `Refused: the release notes' SHA-256 is not 64 lowercase hex characters (${JSON.stringify(value)}).`,
    );
  }
  return value;
}

export function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** Refused unless `bytes` hash to the notes' SHA-256. */
export function checkBundleSha256(bytes: Uint8Array, notes: string): void {
  const expected = notesSha256(notes);
  const actual = sha256(bytes);
  if (actual !== expected) {
    throw new RefusalError(
      `Refused: the downloaded bundle's SHA-256 ${actual} differs from the release notes' ${expected}.`,
    );
  }
}
