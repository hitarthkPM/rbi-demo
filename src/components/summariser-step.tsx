"use client";

import { Mail } from "lucide-react";
import { useState } from "react";

import { CircularRun, overall, type RowReport } from "@/components/per-circular";
import { Badge, RunNotice } from "@/components/run-notice";
import { OutputLabel, RunButton, StepCard } from "@/components/step-card";
import type { Circular, Note } from "@/lib/types";

/** What Compliance approved and what each department was sent. */
function Notes({ returns }: { returns: Record<string, unknown> }) {
  const notes = (returns.notes as Note[] | null) ?? [];
  const sent = Number(returns.emails_sent ?? 0);
  return (
    <div className="space-y-3 text-sm">
      <div className="rounded-md border-l-4 border-done bg-done-soft px-3 py-2">
        <p className="mb-1 text-xs font-semibold text-done">Approved by Compliance</p>
        <p className="whitespace-pre-line leading-relaxed">{String(returns.compliance_summary ?? "")}</p>
      </div>
      {notes.map((n, i) => (
        <article key={i} className="rounded-md border border-line">
          <header className="border-b border-line px-3 py-2 text-[13px]">
            <p><span className="text-muted">To</span> <span className="font-medium">{n.department}</span> <span className="text-faint">&lt;{n.email}&gt;</span></p>
            <p><span className="text-muted">Subject</span> {n.subject}</p>
          </header>
          <p className="px-3 py-2 leading-relaxed whitespace-pre-line">{n.body}</p>
        </article>
      ))}
      <p className="flex items-center gap-1.5 text-done"><Mail size={14} /> {sent} email{sent === 1 ? "" : "s"} sent from the bank&apos;s Gmail.</p>
    </div>
  );
}

/** Step 5 — the Summariser writes a note per department, waits for Compliance, then emails them. */
export function SummariserStep({ circulars, reports, onReport }: {
  circulars: Circular[]; reports: Record<string, RowReport>; onReport: (url: string, r: RowReport) => void;
}) {
  const [go, setGo] = useState(0);
  const phase = overall(circulars.map((c) => reports[c.page_url]).filter(Boolean) as RowReport[]);
  const busy = phase === "running" || phase === "waiting";
  return (
    <StepCard number={5} title="Notes to the departments, approved and sent" agent="rbi-summariser" phase={phase} last
              description="Writes a plain-language note for each department that must act. Compliance approves the notes in Meridian; the agent then emails each department."
              action={<RunButton label={`Run on ${circulars.length} circular${circulars.length === 1 ? "" : "s"}`}
                                 onClick={() => setGo((g) => g + 1)} disabled={circulars.length === 0 || busy} />}>
      {circulars.length === 0 && <p className="text-sm text-muted">Analyse a circular first.</p>}
      {circulars.map((c) => (
        <CircularRun key={c.page_url} agent="rbi-summariser" url={c.page_url} title={c.listed_title} go={go} onReport={onReport}
                     inputs={{ circular_url: c.page_url }}>
          {(state) => (
            <>
              <RunNotice state={state} rejected="Compliance rejected these notes — nothing was sent." />
              {state.phase === "waiting" && <p className="text-sm text-muted">The notes are written. Approve them in Meridian to send them.</p>}
              {state.phase === "done" && state.run?.returns && (
                <div><OutputLabel>Output</OutputLabel><Notes returns={state.run.returns} /></div>
              )}
              {state.phase === "done" && !state.run?.returns && <Badge tone="plain">Done</Badge>}
            </>
          )}
        </CircularRun>
      ))}
    </StepCard>
  );
}
