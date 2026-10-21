"use client";

import { useCallback, useState } from "react";

import { AnalyserStep } from "@/components/analyser-step";
import { applies, FinderStep } from "@/components/finder-step";
import { IngestionStep } from "@/components/ingestion-step";
import type { RowReport } from "@/components/per-circular";
import { SourceStep } from "@/components/source-step";
import { SummariserStep } from "@/components/summariser-step";
import type { Circular } from "@/lib/types";

type Reports = Record<string, RowReport>;

/**
 * The walkthrough: the RBI site, then each agent in turn on what the one before produced. Each step's
 * runs are watched from the browser; Meridian holds every run, and approvals are made there.
 */
export function Demo() {
  const [circulars, setCirculars] = useState<Circular[]>([]);
  const [finder, setFinder] = useState<Reports>({});
  const [analyser, setAnalyser] = useState<Reports>({});
  const [summariser, setSummariser] = useState<Reports>({});
  const onFinder = useCallback((url: string, r: RowReport) => setFinder((all) => ({ ...all, [url]: r })), []);
  const onAnalyser = useCallback((url: string, r: RowReport) => setAnalyser((all) => ({ ...all, [url]: r })), []);
  const onSummariser = useCallback((url: string, r: RowReport) => setSummariser((all) => ({ ...all, [url]: r })), []);

  const toAnalyse = circulars.filter((c) => applies(finder[c.page_url]));
  const toSummarise = toAnalyse.filter((c) => analyser[c.page_url]?.phase === "done");

  return (
    <>
      <h1 className="text-xl font-semibold">From an RBI circular to the departments&apos; inbox</h1>
      <p className="mt-1 mb-6 max-w-3xl text-sm text-muted">
        Four Meridian agents, one after another. Each step shows exactly what the agent was given and what it handed back.
        Where a person must decide, the step waits for Compliance in Meridian.
      </p>
      <ol>
        <SourceStep />
        <IngestionStep onCirculars={setCirculars} />
        <FinderStep circulars={circulars} reports={finder} onReport={onFinder} />
        <AnalyserStep circulars={toAnalyse} reports={analyser} onReport={onAnalyser} />
        <SummariserStep circulars={toSummarise} reports={summariser} onReport={onSummariser} />
      </ol>
    </>
  );
}
