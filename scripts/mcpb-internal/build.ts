// T-103: `make mcpb-internal TAG=v<x.y.z> TEAM_CONFIG=<path> OUT=<file.mcpb>`
// (RFC 2026-11-27-mcpb-bundle decision 6). In order, each step a refusal:
//   1. TAG's form, before any URL, path or command is built from it.
//   2. OUT ends in .mcpb and does not exist yet.
//   3. TEAM_CONFIG: T-095's refusals (guards.ts), on the source path.
//   4. OUT and a new staging directory under `stagingRoot` outside any git
//      working tree, each through its nearest existing ancestor.
//   5. The release's bundle hashed against its notes' SHA-256 (release.ts),
//      before any unpacking.
//   6. Its entries read from the zip and refused (zip.ts); unpacked by
//      mcpb's `unpackExtension`; what landed compared with the entries.
//   7. The manifest: FRESHDESK_MCP_CONFIG set to
//      `${__dirname}/team-config.json` (T-102 found Desktop expands it) and
//      the `team_config` field removed, so the form asks domain and key
//      only (and the export directory, which is personal).
//   8. TEAM_CONFIG's bytes written as `team-config.json`, and T-095's schema
//      and toolsets refusals run again on that staged copy: the file
//      validated is the file packed.
//   9. Repacked with mcpb's `packExtension`, OUT made 0600; the result's
//      entries must be the public ones plus `team-config.json`, or OUT is
//      removed.
// The staging directory holds the team config and is removed at the end,
// refused or not. Returns OUT's real path and its SHA-256.

import {
  chmodSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { packExtension, unpackExtension } from "@anthropic-ai/mcpb";
import {
  checkOutsideGit,
  checkPathOutsideGit,
  checkSchemaAndToolsets,
  type Git,
  RefusalError,
} from "./guards.js";
import { checkBundleSha256, checkTag, type Release, sha256 } from "./release.js";
import { checkedEntryNames, checkUnpacked } from "./zip.js";

export const STAGED_CONFIG = "team-config.json";
/** What the public manifest maps the team file to, and what the internal one sets instead. */
const PUBLIC_CONFIG_ENV = "${user_config.team_config}";
export const INTERNAL_CONFIG_ENV = "${__dirname}/team-config.json";

export interface BuildInput {
  tag: string | undefined;
  teamConfig: string | undefined;
  out: string | undefined;
  env: NodeJS.ProcessEnv;
}

export interface BuildDeps {
  git: Git;
  release: Release;
  stagingRoot: string;
  allowed: readonly string[];
}

export async function buildInternal(
  input: BuildInput,
  deps: BuildDeps,
): Promise<{ out: string; sha256: string }> {
  const tag = checkTag(input.tag);
  if (!(input.out ?? "").endsWith(".mcpb")) {
    throw new RefusalError("Refused: OUT must name the bundle to write, ending in .mcpb.");
  }
  // Resolved once, as mcpb's packExtension resolves it (`..` taken as text),
  // so the path checked, written and read back is one path.
  const out = resolve(input.out ?? "");
  if (lstatSync(out, { throwIfNoEntry: false }) !== undefined) {
    throw new RefusalError(`Refused: OUT ${out} already exists; choose a new path.`);
  }
  if (input.teamConfig === undefined || input.teamConfig === "") {
    throw new RefusalError(
      "Refused: TEAM_CONFIG is not set (make mcpb-internal TEAM_CONFIG=<path>).",
    );
  }
  const source = checkOutsideGit(input.teamConfig, input.env, deps.git);
  checkSchemaAndToolsets(source, deps.allowed);
  checkPathOutsideGit("OUT", out, input.env, deps.git);
  checkPathOutsideGit("the staging root", deps.stagingRoot, input.env, deps.git);

  const staging = mkdtempSync(join(deps.stagingRoot, "freshdesk-mcp-internal-"));
  try {
    checkPathOutsideGit("the staging directory", staging, input.env, deps.git);
    const notes = await deps.release.notes(tag);
    const bundle = await deps.release.bundle(tag);
    checkBundleSha256(bundle, notes);
    const names = checkedEntryNames(bundle);
    if (names.includes(STAGED_CONFIG)) {
      throw new RefusalError(`Refused: the public bundle already holds ${STAGED_CONFIG}.`);
    }
    const publicPath = join(staging, "public.mcpb");
    const dir = join(staging, "bundle");
    writeFileSync(publicPath, bundle);
    if (!(await unpackExtension({ mcpbPath: publicPath, outputDir: dir, silent: true }))) {
      throw new RefusalError("Refused: mcpb could not unpack the public bundle.");
    }
    checkUnpacked(dir, names);

    const manifestPath = join(dir, "manifest.json");
    writeFileSync(manifestPath, internalManifest(readFileSync(manifestPath, "utf8")));
    const staged = join(dir, STAGED_CONFIG);
    writeFileSync(staged, readFileSync(source));
    checkSchemaAndToolsets(staged, deps.allowed);

    try {
      // Inside the try: a pack that wrote part of OUT and then failed leaves no OUT.
      if (!(await packExtension({ extensionPath: dir, outputPath: out, silent: true }))) {
        throw new RefusalError("Refused: mcpb could not pack the internal bundle.");
      }
      chmodSync(out, 0o600); // it holds the team config
      const written = readFileSync(out);
      const packed = checkedEntryNames(written).sort();
      const expected = [...names, STAGED_CONFIG].sort();
      if (packed.length !== expected.length || packed.some((name, i) => name !== expected[i])) {
        throw new RefusalError(
          "Refused: the repacked bundle's entries are not the public ones plus the team config.",
        );
      }
      return { out: realpathSync(out), sha256: sha256(written) };
    } catch (err) {
      rmSync(out, { force: true });
      throw err;
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** The public manifest with the team file baked in; refused if it is not the shape T-090 shipped. */
export function internalManifest(text: string): string {
  let manifest: {
    server?: { mcp_config?: { env?: Record<string, unknown> } };
    user_config?: Record<string, unknown>;
  };
  try {
    manifest = JSON.parse(text) as typeof manifest;
  } catch {
    throw new RefusalError("Refused: the public bundle's manifest.json is not JSON.");
  }
  const env = manifest.server?.mcp_config?.env;
  const fields = manifest.user_config;
  if (env?.FRESHDESK_MCP_CONFIG !== PUBLIC_CONFIG_ENV || fields?.team_config === undefined) {
    throw new RefusalError(
      `Refused: the public manifest does not map FRESHDESK_MCP_CONFIG to ${PUBLIC_CONFIG_ENV} with a team_config field.`,
    );
  }
  env.FRESHDESK_MCP_CONFIG = INTERNAL_CONFIG_ENV;
  delete fields.team_config;
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
