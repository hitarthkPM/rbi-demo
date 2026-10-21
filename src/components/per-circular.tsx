"use client";

import { useEffect, useRef } from "react";

import type { Phase } from "@/components/status-chip";
import { StatusChip } from "@/components/status-chip";
import { Inputs } from "@/components/step-card";
import { useRun, type RunState } from "@/components/use-run";

/** What one circular's run reports up to its step: how it is going, and what it returned. */
export interface RowReport { phase: Phase; status?: string; returns: Record<string, unknown> | null }

/**
 * One circular's run of one agent — started when its step's Run is pressed (`go` changes), shown as
 * its input, its state, and its output. Its own run id is kept per agent and circular, so a reload
 * keeps watching it.
 */
export function CircularRun({ agent, url, title, inputs, go, onReport, children, overruledIsDone = false }: {
  agent: string; url: string; title: string; inputs: Record<string, string>; go: number;
  /** A rejection in Meridian is an answer here, not a failure (the Finder's "Not for us?"). */
  overruledIsDone?: boolean;
  onReport: (url: string, report: RowReport) => void;
  children: (state: RunState) => React.ReactNode;
}) {
  const state = useRun(`${agent}:${url}`, agent);
  const started = useRef(go);
  useEffect(() => {
    if (go !== started.current && go > 0) { started.current = go; void state.start(inputs); }
  }, [go]); // eslint-disable-line react-hooks/exhaustive-deps
  const returnsKey = JSON.stringify(state.run?.returns ?? null);
  useEffect(() => {
    onReport(url, { phase: state.phase, status: state.run?.status, returns: state.run?.returns ?? null });
  }, [state.phase, returnsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <article className="rounded-md border border-line">
      <header className="flex items-start gap-2 border-b border-line bg-page/60 px-3 py-2">
        <a href={url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 text-sm font-medium hover:underline">{title}</a>
        <StatusChip phase={overruledIsDone && state.run?.status === "hitl_rejected" ? "done" : state.phase} />
      </header>
      <div className="space-y-3 px-3 py-3">
        <Inputs values={inputs} />
        {children(state)}
      </div>
    </article>
  );
}

/** A step's overall state from its circulars' runs: any waiting first, then running, then all done. */
export function overall(reports: RowReport[]): Phase {
  if (reports.length === 0) return "idle";
  if (reports.some((r) => r.phase === "waiting")) return "waiting";
  if (reports.some((r) => r.phase === "running")) return "running";
  if (reports.every((r) => r.phase === "idle")) return "idle";
  if (reports.some((r) => r.phase === "failed" && r.status !== "hitl_rejected")) return "failed";
  return "done";
}
