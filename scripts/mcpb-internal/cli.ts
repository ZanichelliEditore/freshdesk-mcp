// Entry point of `make mcpb-internal` (T-095): the refusals of guards.ts on
// TEAM_CONFIG, with the real git (./git.ts) and the tracked toolsets list
// (./toolsets.ts). The download, hash check and repack come with T-103.
// Prints the refusal on stderr with exit 1 (a schema refusal lists one line
// per problem), or "TEAM_CONFIG passes" with exit 0. No test imports this
// file (the lint ban on `**/cli.ts` in test/** covers it).

import { runGit } from "./git.js";
import { checkTeamConfig, RefusalError } from "./guards.js";
import { TRACKED_TOOLSETS } from "./toolsets.js";

const path = process.env.TEAM_CONFIG;

try {
  if (path === undefined || path === "") {
    throw new RefusalError(
      "Refused: TEAM_CONFIG is not set (make mcpb-internal TEAM_CONFIG=<path>).",
    );
  }
  checkTeamConfig(path, process.env, runGit, TRACKED_TOOLSETS);
  console.log("TEAM_CONFIG passes");
} catch (err) {
  console.error(err instanceof RefusalError ? err.message : "Refused: unexpected error.");
  process.exitCode = 1;
}
