'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getApiUrl } from '@/lib/api';
import {
  emptyContent,
  parseContent,
  type SiteContent,
} from '@/lib/site-content';

const SiteContentContext = createContext<SiteContent>(emptyContent());

export function SiteContentProvider({
  content,
  children,
}: {
  content: SiteContent;
  children: ReactNode;
}) {
  const [liveContent, setLiveContent] = useState<SiteContent>(content);

  useEffect(() => {
    setLiveContent(content);
  }, [content]);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch(`${getApiUrl()}/api/content`, {
          cache: 'no-store',
        });
        if (!res.ok || !active) return;
        const parsed = parseContent(await res.json());
        if (active) setLiveContent(parsed);
      } catch {
        // Keep current content on transient network error.
      }
    };

    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, []);

  return (
    <SiteContentContext.Provider value={liveContent}>
      {children}
    </SiteContentContext.Provider>
  );
}

/** Published content from the portal. Empty fields fall back to site.ts. */
export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}
