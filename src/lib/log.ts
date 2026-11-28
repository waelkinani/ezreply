import type { LogEntry } from "./types";

/**
 * Logs one JSON line. Callers must only pass IDs, rule names and outcomes.
 * Never pass names, usernames, comment text or tokens.
 */
export function log(entry: LogEntry): void {
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(entry)) {
    if (v !== undefined) clean[k] = v;
  }
  console.log(JSON.stringify({ app: "ezreply", ...clean }));
}
