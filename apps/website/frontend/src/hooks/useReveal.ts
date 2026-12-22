'use client';

import { useEffect } from 'react';

/**
 * Removes the .rv class when an element enters the viewport.
 * A MutationObserver also catches cards that are rendered after a filter change.
 */
export function useReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const all = () =>
      Array.from(document.querySelectorAll<HTMLElement>('.rv'));

    if (reduceMotion || !('IntersectionObserver' in window)) {
      all().forEach((element) => element.classList.remove('rv'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          element.classList.remove('rv');
          observer.unobserve(element);
        });
      },
      { threshold: 0.15 },
    );

    const seen = new WeakSet<Element>();
    const observeAll = () => {
      all().forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
    };

    observeAll();

    const mutationObserver = new MutationObserver(observeAll);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
}
