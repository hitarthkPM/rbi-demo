import { AGENTS, MeridianError, startRun } from "@/lib/meridian";

/**
 * `POST /api/runs/{agent}` `{inputs, run_id}` — start one RBI agent in Meridian. A route, not a server
 * action: a start is held until the run ends or first waits, and server actions run one at a time.
 */
export const maxDuration = 300;

export async function POST(request: Request, { params }: { params: Promise<{ agent: string }> }) {
  const { agent } = await params;
  if (!AGENTS.has(agent)) return Response.json({ message: `${agent} is not one of this demo's agents.` }, { status: 404 });
  const body = await request.json().catch(() => null);
  const inputs = body && typeof body.inputs === "object" && body.inputs ? body.inputs : {};
  const runId = typeof body?.run_id === "string" ? body.run_id : "";
  if (!runId) return Response.json({ message: "Send a run_id." }, { status: 400 });
  try {
    return Response.json(await startRun(agent, inputs, runId));
  } catch (error) {
    const status = error instanceof MeridianError && error.status ? error.status : 502;
    return Response.json({ message: error instanceof MeridianError ? error.message : "Meridian could not be reached." },
                         { status });
  }
}
