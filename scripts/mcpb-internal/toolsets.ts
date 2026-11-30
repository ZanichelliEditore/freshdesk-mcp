// The toolsets an internal bundle's team config may enable (RFC
// 2026-11-27-mcpb-bundle decision 8, OD-40: owner, 2026-11-27, all three).
// Narrowing or widening it is a reviewed commit, not a build option.
export const TRACKED_TOOLSETS: readonly string[] = ["core", "write", "send"];
