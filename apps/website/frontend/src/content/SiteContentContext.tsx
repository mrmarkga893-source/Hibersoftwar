'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { emptyContent, type SiteContent } from '@/lib/site-content';

const SiteContentContext = createContext<SiteContent>(emptyContent());

export function SiteContentProvider({
  content,
  children,
}: {
  content: SiteContent;
  children: ReactNode;
}) {
  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

/** Published content from the portal. Empty fields fall back to site.ts. */
export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}
