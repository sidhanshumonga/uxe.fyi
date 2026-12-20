'use client';

import { useEffect, useState } from 'react';

const KEY = 'uxe-skills-reduce';

/** Preview-only reduced-motion switch. Starts from the OS setting, remembers the visitor's choice. */
export function useReducePreference(): [boolean, (v: boolean) => void] {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(KEY); } catch {}
    setReduce(stored ? stored === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  const set = (v: boolean) => {
    setReduce(v);
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {}
  };
  return [reduce, set];
}
