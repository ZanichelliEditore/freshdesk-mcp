// Entry point of `make mcpb-internal`. Without TAG (T-095): the refusals of
// guards.ts on TEAM_CONFIG, with the real git (./git.ts) and the tracked
// toolsets list (./toolsets.ts), then "TEAM_CONFIG passes". With TAG
// (T-103): build.ts's download, checks and repack into OUT, staging under
// os.tmpdir(), from the public GitHub release below; prints OUT's real path
// and SHA-256. A refusal goes to stderr with exit 1 (a schema refusal lists
// one line per problem). The one place the build reaches the network: no
// test imports this file (the lint ban on `**/cli.ts` in test/** covers it).

import { tmpdir } from "node:os";
import { buildInternal } from "./build.js";
import { runGit } from "./git.js";
import { checkTeamConfig, RefusalError } from "./guards.js";
import { BUNDLE_ASSET, type Release } from "./release.js";
import { TRACKED_TOOLSETS } from "./toolsets.js";

const REPO = "ZanichelliEditore/freshdesk-mcp";

async function get(url: string, accept: string): Promise<Response> {
  const response = await fetch(url, { headers: { accept }, redirect: "follow" });
  if (!response.ok) throw new RefusalError(`Refused: GET ${url} answered ${response.status}.`);
  return response;
}

/** The public release on GitHub; `tag` has passed checkTag before either call. */
const github: Release = {
  async notes(tag) {
    const url = `https://api.github.com/repos/${REPO}/releases/tags/${tag}`;
    const body = (
      (await (await get(url, "application/vnd.github+json")).json()) as { body?: unknown }
    ).body;
    return typeof body === "string" ? body : "";
  },
  async bundle(tag) {
    const url = `https://github.com/${REPO}/releases/download/${tag}/${BUNDLE_ASSET}`;
    return new Uint8Array(await (await get(url, "application/octet-stream")).arrayBuffer());
  },
};

async function main(): Promise<void> {
  const { TAG, TEAM_CONFIG, OUT } = process.env;
  if (TAG === undefined || TAG === "") {
    if (TEAM_CONFIG === undefined || TEAM_CONFIG === "") {
      throw new RefusalError(
        "Refused: TEAM_CONFIG is not set (make mcpb-internal TEAM_CONFIG=<path>).",
      );
    }
    checkTeamConfig(TEAM_CONFIG, process.env, runGit, TRACKED_TOOLSETS);
    console.log("TEAM_CONFIG passes");
    return;
  }
  const built = await buildInternal(
    { tag: TAG, teamConfig: TEAM_CONFIG, out: OUT, env: process.env },
    { git: runGit, release: github, stagingRoot: tmpdir(), allowed: TRACKED_TOOLSETS },
  );
  console.log(`Internal bundle written: ${built.out}`);
  console.log(`SHA-256: ${built.sha256}`);
}

try {
  await main();
} catch (err) {
  console.error(err instanceof RefusalError ? err.message : "Refused: unexpected error.");
  process.exitCode = 1;
}
