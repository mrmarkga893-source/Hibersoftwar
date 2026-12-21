'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Two-step confirm for remove buttons: the first click asks, the second click
 * within 3 seconds runs the action.
 */
export function useConfirm() {
  const [pending, setPending] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const ask = useCallback(
    (key: string, action: () => void) => {
      if (pending === key) {
        setPending(null);
        if (timer.current) window.clearTimeout(timer.current);
        action();
        return;
      }
      setPending(key);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setPending((current) => (current === key ? null : current));
      }, 3000);
    },
    [pending],
  );

  return { pending, ask };
}
