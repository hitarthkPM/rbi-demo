"use client";

import dynamic from "next/dynamic";

/** The walkthrough renders in the browser only — it restores its runs from this browser's storage. */
export const DemoClient = dynamic(() => import("@/components/demo").then((m) => m.Demo), {
  ssr: false,
  loading: () => <p className="text-sm text-muted">Loading…</p>,
});
