// The `.mcpb` manifest (T-092, RFC 2026-11-27-mcpb-bundle decisions 1 and
// 3): every `user_config` field reaches the server by env, `args` carries
// only the entry point, the key is `sensitive`, and the two optional fields
// use the placeholders `src/config.ts` takes as unset (T-093).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

const ROOT = join(import.meta.dirname, "..");
const text = readFileSync(join(ROOT, "manifest.json"), "utf8");

interface Field {
  type: string;
  required?: boolean;
  sensitive?: boolean;
  default?: unknown;
}
const manifest = JSON.parse(text) as {
  version: string;
  compatibility?: { runtimes?: { node?: unknown } };
  server: {
    entry_point: string;
    mcp_config: { command: string; args: string[]; env: Record<string, string> };
  };
  user_config: Record<string, Field>;
};
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  version: string;
  bin: Record<string, string>;
};
const { args, env } = manifest.server.mcp_config;

/** RFC decision 1's table: field key, the env variable it reaches, required. */
const MAPPING: [string, string, boolean][] = [
  ["domain", "FRESHDESK_DOMAIN", true],
  ["api_key", "FRESHDESK_API_KEY", true],
  ["team_config", "FRESHDESK_MCP_CONFIG", false],
  ["export_dir", "FRESHDESK_EXPORT_DIR", false],
];

describe("manifest.json (T-092)", () => {
  it("has package.json's version", () => {
    expect(manifest.version).toBe(pkg.version);
  });

  it("starts the package's bin and passes nothing else in args", () => {
    expect(manifest.server.entry_point).toBe(pkg.bin["freshdesk-mcp"]);
    expect(manifest.server.mcp_config.command).toBe("node");
    expect(args).toEqual([`\${__dirname}/${manifest.server.entry_point}`]);
  });

  it("passes exactly decision 1's fields, each by env, as `${user_config.<key>}`", () => {
    expect(Object.keys(manifest.user_config).sort()).toEqual(MAPPING.map(([k]) => k).sort());
    expect(Object.keys(env).sort()).toEqual(MAPPING.map(([, v]) => v).sort());
    for (const [key, variable, required] of MAPPING) {
      expect(env[variable]).toBe(`\${user_config.${key}}`);
      expect(manifest.user_config[key]?.required ?? false).toBe(required);
    }
  });

  it("marks the API key, and only the key, sensitive", () => {
    const sensitive = Object.entries(manifest.user_config)
      .filter(([, field]) => field.sensitive === true)
      .map(([key]) => key);
    expect(sensitive).toEqual(["api_key"]);
  });

  it("gives the optional fields the placeholders src/config.ts takes as unset", () => {
    // Desktop passes an unset field as its env value verbatim (T-091).
    const config = loadConfig({
      FRESHDESK_DOMAIN: "example.freshdesk.com",
      FRESHDESK_API_KEY: "synthetic-key",
      FRESHDESK_MCP_CONFIG: env.FRESHDESK_MCP_CONFIG,
      FRESHDESK_EXPORT_DIR: env.FRESHDESK_EXPORT_DIR,
    });
    expect(config.exportDir).toBeUndefined();
    expect(config.team).toEqual(
      loadConfig({
        FRESHDESK_DOMAIN: "example.freshdesk.com",
        FRESHDESK_API_KEY: "synthetic-key",
      }).team,
    );
  });

  it("has no FRESHDESK_HOST_OVERRIDE and no compatibility.runtimes.node", () => {
    expect(text).not.toContain("FRESHDESK_HOST_OVERRIDE");
    expect(manifest.compatibility?.runtimes?.node).toBeUndefined();
  });

  it("holds no account value: no defaults, no address, no real host", () => {
    for (const field of Object.values(manifest.user_config)) {
      expect(field.default).toBeUndefined();
    }
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    const hosts = text.match(/[\w<>-]+\.freshdesk\.com/g) ?? [];
    expect(hosts.every((host) => host === "<name>.freshdesk.com")).toBe(true);
  });
});
