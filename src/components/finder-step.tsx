"use client";

import { useState } from "react";

import { CircularRun, overall, type RowReport } from "@/components/per-circular";
import { Badge, RunNotice } from "@/components/run-notice";
import { OutputLabel, RunButton, StepCard } from "@/components/step-card";
import type { Circular } from "@/lib/types";

/** Whether a circular goes on to the Analyser: the Finder said it applies, or Compliance overruled a set-aside. */
export function applies(report?: RowReport): boolean {
  if (!report) return false;
  if (report.status === "hitl_rejected") return true;
  return report.phase === "done" && report.returns?.applies === true;
}

/** Step 3 — the Finder decides, with a reason, whether each circular applies to the bank. */
export function FinderStep({ circulars, reports, onReport }: {
  circulars: Circular[]; reports: Record<string, RowReport>; onReport: (url: string, r: RowReport) => void;
}) {
  const [go, setGo] = useState(0);
  const phase = overall(circulars.map((c) => reports[c.page_url]).filter(Boolean) as RowReport[]);
  const busy = phase === "running" || phase === "waiting";
  return (
    <StepCard number={3} title="Does it apply to the bank?" agent="rbi-finder" phase={phase}
              description="For each circular the model reads it against the bank's applicability policy and says why. A circular it sets aside goes to Compliance to confirm."
              action={<RunButton label={`Run on ${circulars.length} circular${circulars.length === 1 ? "" : "s"}`}
                                 onClick={() => setGo((g) => g + 1)} disabled={circulars.length === 0 || busy} />}>
      {circulars.length === 0 && <p className="text-sm text-muted">Collect the circulars first.</p>}
      {circulars.map((c) => (
        <CircularRun key={c.page_url} agent="rbi-finder" url={c.page_url} title={c.listed_title} go={go} onReport={onReport} overruledIsDone
                     inputs={{ circular_url: c.page_url, circular_title: c.listed_title }}>
          {(state) => (
            <>
              <RunNotice state={state} rejected="Compliance said it applies to the bank — it goes on to the Analyser." />
              {state.phase === "done" && (
                <div>
                  <OutputLabel />
                  <div className="flex items-start gap-3">
                    {state.run?.returns?.applies === true ? <Badge tone="done">Applies to the bank</Badge>
                      : <Badge tone="plain">Not for us — set aside</Badge>}
                    <p className="text-sm">{String(state.run?.returns?.reason ?? "")}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </CircularRun>
      ))}
    </StepCard>
  );
}
