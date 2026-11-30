import "server-only";

import { importPKCS8, SignJWT } from "jose";

import type { Run } from "@/lib/types";

/**
 * The ONLY code that talks to Meridian — server-side, as this app's own calling system, so every run
 * reads "RBI demo" in Meridian and the private key never reaches the browser. ⚠️ Since 21 Nov 2026 a
 * system proves itself with a KEY PAIR (the `usk_` key is gone): every call carries a short token
 * signed with this app's PRIVATE key (`MERIDIAN_PRIVATE_KEY`); Meridian holds only the public half,
 * added under an RBI agent's Invoke → Callers → Add a system, which also gives the Client ID
 * (`MERIDIAN_CLIENT_ID`). Approvals are made in Meridian by a person, never here.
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

const base = () => setting("MERIDIAN_URL").replace(/\/+$/, "");

let privateKey: Promise<CryptoKey> | null = null;

/**
 * This app's token for ONE call, as Meridian's Invoke page → Sign a token shows: `iss` = `sub` = the
 * Client ID, `aud` = the console's own address (its `MERIDIAN_URL`), `iat` and `exp` from one clock
 * reading — Meridian refuses a token that lives longer than 300 s. ES256, the key Meridian's
 * "Generate a key pair" makes. The PEM may be pasted with real line breaks or `\n`.
 */
async function systemToken(): Promise<string> {
  privateKey ??= importPKCS8(setting("MERIDIAN_PRIVATE_KEY").replace(/\\n/g, "\n"), "ES256");
  const id = setting("MERIDIAN_CLIENT_ID");
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256" })
    .setIssuer(id).setSubject(id).setAudience(base())
    .setIssuedAt(now).setExpirationTime(now + 300)
    .sign(await privateKey);
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${base()}${path}`, {
      method, cache: "no-store",
      headers: { authorization: `Bearer ${await systemToken()}`, "content-type": "application/json" },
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
