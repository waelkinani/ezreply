import { NextResponse } from "next/server";
import { loadEnv, missingSettings } from "@/lib/env";
import { loadConfig } from "@/lib/runtime";

export const dynamic = "force-dynamic";

/** Setup check. Shows names of missing settings, never any values. */
export async function GET() {
  const env = loadEnv();
  let rules = 0;
  let configError: string | undefined;
  try {
    rules = loadConfig(env).rules.length;
  } catch (e) {
    configError = e instanceof Error ? e.message : "Config problem";
  }
  const missing = missingSettings(env);
  return NextResponse.json({
    ok: missing.length === 0 && !configError,
    dryRun: env.dryRun,
    rules,
    missing,
    warnings: env.warnings,
    configError,
  });
}
