"use client";

import { useEffect } from "react";

import { Badge, RunNotice } from "@/components/run-notice";
import { Inputs, OutputLabel, RunButton, StepCard } from "@/components/step-card";
import { useRun } from "@/components/use-run";
import { useSaved } from "@/components/use-saved";
import type { Circular } from "@/lib/types";

/** `DEMO-20261021-1432` — the run name the Ingestion agent stamps on every circular it records. */
function demoRunId(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `DEMO-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

/** Step 2 — the Ingestion agent reads the RBI listings and records up to three circulars. */
export function IngestionStep({ onCirculars }: { onCirculars: (circulars: Circular[]) => void }) {
  const [days, setDays] = useSaved("ingestion:days", "7");
  const [inputs, setInputs] = useSaved<Record<string, string> | null>("ingestion:inputs", null);
  const state = useRun("ingestion", "rbi-ingestion");
  const listed = state.phase === "done" ? ((state.run?.returns?.each_listed as Circular[] | undefined) ?? []) : [];
  const key = JSON.stringify(listed.map((c) => c.page_url));

  useEffect(() => { onCirculars(listed); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = () => {
    const given = { lookback_days: days, run_id: demoRunId() };
    setInputs(given);
    void state.start(given);
  };
  const busy = state.phase === "running" || state.phase === "waiting";

  return (
    <StepCard number={2} title="Collect the new circulars" agent="rbi-ingestion" phase={state.phase}
              description="Reads both RBI pages and records the first three circulars dated inside the look-back window."
              action={<RunButton label={state.phase === "idle" ? "Run" : "Run again"} onClick={run} disabled={busy} />}
              input={
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm text-muted">
                    Look back
                    <input type="number" min={1} max={60} value={days} onChange={(e) => setDays(e.target.value)}
                           disabled={busy} className="w-16 rounded-md border border-line px-2 py-1 text-ink" />
                    days
                  </label>
                  {inputs && state.phase !== "idle" && <Inputs values={inputs} />}
                </div>
              }>
      <RunNotice state={state} />
      {state.phase === "done" && (
        <div>
          <OutputLabel>Output — {listed.length} circular{listed.length === 1 ? "" : "s"}</OutputLabel>
          {listed.length === 0 ? (
            <p className="text-sm text-muted">No circular is dated inside the look-back window. Try more days.</p>
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-faint">
                  <th className="py-1.5 pr-3 font-medium">Dated</th>
                  <th className="py-1.5 pr-3 font-medium">Circular</th>
                  <th className="py-1.5 font-medium">In the circular store</th>
                </tr>
              </thead>
              <tbody>
                {listed.map((c) => (
                  <tr key={c.page_url} className="border-b border-line/60 last:border-0 align-top">
                    <td className="py-2 pr-3 whitespace-nowrap text-muted">{c.listed_on ?? "—"}</td>
                    <td className="py-2 pr-3">
                      <a href={c.page_url} target="_blank" rel="noreferrer" className="hover:underline">{c.listed_title}</a>
                    </td>
                    <td className="py-2">{c.is_known ? <Badge tone="plain">Already recorded</Badge> : <Badge tone="done">Recorded now</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </StepCard>
  );
}
