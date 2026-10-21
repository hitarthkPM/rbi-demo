"use client";

import { useState } from "react";

import { CircularRun, overall, type RowReport } from "@/components/per-circular";
import { Badge, RunNotice } from "@/components/run-notice";
import { OutputLabel, RunButton, StepCard } from "@/components/step-card";
import type { Circular, Obligation } from "@/lib/types";

const PRIORITY_TONE: Record<string, "fail" | "wait" | "plain"> = { High: "fail", Medium: "wait", Low: "plain" };

/** The card the Analyser filled, as Compliance would read it. */
function Card({ returns }: { returns: Record<string, unknown> }) {
  const r = returns as Record<string, string | string[] | Obligation[] | null>;
  const departments = (r.departments as string[] | null) ?? [];
  const obligations = (r.obligations as Obligation[] | null) ?? [];
  const priority = String(r.priority ?? "");
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[13px] text-muted">{String(r.ref_no ?? "—")}</span>
        <Badge tone="brand">{String(r.circular_type ?? "—")}</Badge>
        <Badge tone="plain">{String(r.box ?? "—")}</Badge>
        {priority && <Badge tone={PRIORITY_TONE[priority] ?? "plain"}>{priority} priority</Badge>}
      </div>
      {r.priority_reason && <p className="text-muted">{String(r.priority_reason)}</p>}
      <p className="leading-relaxed">{String(r.summary ?? "")}</p>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted">Departments</dt><dd>{departments.join(", ") || "—"}</dd>
        <dt className="text-muted">Takes effect</dt><dd>{String(r.effective_date || "—")}</dd>
        <dt className="text-muted">Earliest deadline</dt><dd>{String(r.earliest_deadline || "None stated")}</dd>
      </dl>
      {obligations.length > 0 && (
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line text-left text-xs text-faint">
              <th className="py-1.5 pr-3 font-medium">¶</th>
              <th className="py-1.5 pr-3 font-medium">What the bank must do</th>
              <th className="py-1.5 pr-3 font-medium">Department</th>
              <th className="py-1.5 font-medium">By</th>
            </tr>
          </thead>
          <tbody>
            {obligations.map((o, i) => (
              <tr key={i} className="border-b border-line/60 align-top last:border-0">
                <td className="py-1.5 pr-3 whitespace-nowrap text-muted">{o.paragraph ?? "—"}</td>
                <td className="py-1.5 pr-3">{o.obligation}</td>
                <td className="py-1.5 pr-3 whitespace-nowrap">{o.department}</td>
                <td className="py-1.5 whitespace-nowrap text-muted">{o.deadline || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/** Step 4 — the Analyser fills a card for each circular that applies. */
export function AnalyserStep({ circulars, reports, onReport }: {
  circulars: Circular[]; reports: Record<string, RowReport>; onReport: (url: string, r: RowReport) => void;
}) {
  const [go, setGo] = useState(0);
  const phase = overall(circulars.map((c) => reports[c.page_url]).filter(Boolean) as RowReport[]);
  const busy = phase === "running" || phase === "waiting";
  return (
    <StepCard number={4} title="Analyse what it asks of the bank" agent="rbi-analyser" phase={phase}
              description="For each circular that applies: its reference, type and topic, the departments that must act, its dates, every obligation with the paragraph that says so, and a priority with its reason."
              action={<RunButton label={`Run on ${circulars.length} circular${circulars.length === 1 ? "" : "s"}`}
                                 onClick={() => setGo((g) => g + 1)} disabled={circulars.length === 0 || busy} />}>
      {circulars.length === 0 && <p className="text-sm text-muted">Only circulars that apply to the bank come here.</p>}
      {circulars.map((c) => (
        <CircularRun key={c.page_url} agent="rbi-analyser" url={c.page_url} title={c.listed_title} go={go} onReport={onReport}
                     inputs={{ circular_url: c.page_url, circular_title: c.listed_title }}>
          {(state) => (
            <>
              <RunNotice state={state} />
              {state.phase === "done" && state.run?.returns && (
                <div><OutputLabel>Output — the circular&apos;s card</OutputLabel><Card returns={state.run.returns} /></div>
              )}
            </>
          )}
        </CircularRun>
      ))}
    </StepCard>
  );
}
