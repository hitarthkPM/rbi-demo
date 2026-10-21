import { ExternalLink } from "lucide-react";

import type { RunState } from "@/components/use-run";

/**
 * What a run is waiting on — a person in Meridian, with the link to that approval — or why it
 * stopped. Approvals are made in Meridian, never in this demo.
 */
export function RunNotice({ state, rejected }: { state: RunState; rejected?: string }) {
  const { phase, run, error, stale } = state;
  return (
    <>
      {phase === "waiting" && run?.waiting.map((w) => (
        <p key={w.activity_id} className="flex flex-wrap items-center gap-2 rounded-md bg-wait-soft px-3 py-2 text-sm text-wait">
          Waiting for “{w.title}” in Meridian.
          {w.approvals_url && (
            <a href={w.approvals_url} target="_blank" rel="noreferrer"
               className="ml-auto inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline">
              Open in Meridian Approvals <ExternalLink size={13} />
            </a>
          )}
        </p>
      ))}
      {stale && (phase === "running" || phase === "waiting") && (
        <p className="text-sm text-muted">Meridian did not answer just now — checking again.</p>
      )}
      {phase === "failed" && (run?.status === "hitl_rejected" && rejected ? (
        <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">{rejected}</p>
      ) : (
        <p className="rounded-md bg-fail-soft px-3 py-2 text-sm text-fail">{error ?? "The agent stopped."}</p>
      ))}
    </>
  );
}

export function Badge({ tone, children }: { tone: "done" | "wait" | "fail" | "brand" | "plain"; children: React.ReactNode }) {
  const look = { done: "bg-done-soft text-done", wait: "bg-wait-soft text-wait", fail: "bg-fail-soft text-fail",
                 brand: "bg-brand-soft text-brand", plain: "bg-page text-muted" }[tone];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${look}`}>{children}</span>;
}
