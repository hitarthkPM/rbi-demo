import "server-only";

import type { Run } from "@/lib/types";

/**
 * The ONLY code that talks to Meridian — server-side, on this app's own calling-system key
 * (`MERIDIAN_KEY`, made on an agent's Invoke page), so every run reads "RBI demo" in Meridian and the
 * key never reaches the browser. Approvals are made in Meridian by a person, never here.
 */

/** The four RBI agents this demo walks through, in order. */
export const AGENTS = new Set(["rbi-ingestion", "rbi-finder", "rbi-analyser", "rbi-summariser"]);

export class MeridianError extends Error {
  constructor(message: string, readonly status = 0) { super(message); }
}

function setting(name: string): string {
  const value = process.env[name];
  if (!value) throw new MeridianError(`${name} is not set — see .env.example`);
  return value;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${setting("MERIDIAN_URL").replace(/\/+$/, "")}${path}`, {
      method, cache: "no-store",
      headers: { authorization: `Bearer ${setting("MERIDIAN_KEY")}`, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new MeridianError("Meridian could not be reached.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new MeridianError(data.message ?? `Meridian answered ${response.status}`, response.status);
  return data as T;
}

/**
 * Start an agent. Meridian answers only when the run finishes or first waits for an approval, which
 * can take minutes — so the page chooses `runId` (the run is `<agent>-<runId>`) and watches it with
 * `readRun` while this request is still open.
 */
export async function startRun(agent: string, inputs: Record<string, unknown>, runId: string): Promise<Run> {
  const started = await call<Run>("POST", `/api/agents/${encodeURIComponent(agent)}/runs`, { inputs, run_id: runId });
  return ["completed", "failed", "hitl_rejected"].includes(started.status)
    ? { ...started, waiting: [] }
    : readRun(agent, started.activity_id);
}

export async function readRun(agent: string, activityId: string): Promise<Run> {
  return call<Run>("GET", `/api/agents/${encodeURIComponent(agent)}/runs/${encodeURIComponent(activityId)}`);
}
