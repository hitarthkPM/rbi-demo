"use client";

import { RotateCcw } from "lucide-react";

/** Forget every run this browser is watching and begin the walkthrough again. Meridian keeps them. */
export function StartOver() {
  const reset = () => {
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith("rbi-demo:")) localStorage.removeItem(key);
    } catch { /* best-effort */ }
    window.location.reload();
  };
  return (
    <button type="button" onClick={reset}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-sm text-muted hover:bg-page hover:text-ink">
      <RotateCcw size={13} /> Start over
    </button>
  );
}
