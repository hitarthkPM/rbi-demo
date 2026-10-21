"use client";

import { useCallback, useState } from "react";

/** A value this browser remembers across reloads (`rbi-demo:` prefix, cleared by Start over). */
export function useSaved<T>(key: string, initial: T): [T, (value: T) => void] {
  const storageKey = `rbi-demo:${key}`;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch { return initial; }
  });
  const save = useCallback((next: T) => {
    setValue(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* best-effort */ }
  }, [storageKey]);
  return [value, save];
}
