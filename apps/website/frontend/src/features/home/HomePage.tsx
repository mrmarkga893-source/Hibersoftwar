'use client';

import { useState } from 'react';
import { Chrome } from '@/components/layout/Chrome';
import { Footer } from '@/components/layout/Footer';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteContentProvider } from '@/content/SiteContentContext';
import { Academy } from '@/features/academy/Academy';
import { Builds } from '@/features/builds/Builds';
import { BusinessCollaboration } from '@/features/collaboration/BusinessCollaboration';
import { Contact } from '@/features/contact/Contact';
import { DevelopedSystems } from '@/features/developed/DevelopedSystems';
import { Gallery } from '@/features/gallery/Gallery';
import { Hero } from '@/features/hero/Hero';
import { Hope } from '@/features/industries/Hope';
import { Partners } from '@/features/industries/Partners';
import { Join, type JoinPreset } from '@/features/join/Join';
import { WhatsNew } from '@/features/news/WhatsNew';
import { Planner } from '@/features/planner/Planner';
import { Process } from '@/features/process/Process';
import { Services } from '@/features/services/Services';
import { Stats } from '@/features/stats/Stats';
import { Team } from '@/features/team/Team';
import { Vision } from '@/features/vision/Vision';
import { WorkFinder } from '@/features/work/WorkFinder';
import { useReveal } from '@/hooks/useReveal';
import type { SiteContent } from '@/lib/site-content';

export default function HomePage({ content }: { content: SiteContent }) {
  useReveal();
  const [joinPreset, setJoinPreset] = useState<JoinPreset | null>(null);

  const registerCourse = (course: string) => {
    setJoinPreset({ tab: 2, programme: course, nonce: Date.now() });
  };

  return (
    <SiteContentProvider content={content}>
      <SiteHeader />
      <main id="top">
        <Hero />
        <DevelopedSystems />
        <BusinessCollaboration />
        <WhatsNew />
        <Vision />
        <Planner />
        <Builds />
        <WorkFinder />
        <Services />
        <Partners />
        <Hope />
        <Stats />
        <Team />
        <Gallery />
        <Process />
        <Academy onRegisterCourse={registerCourse} />
        <Join preset={joinPreset} />
        <Contact />
      </main>
      <Footer />
      <Chrome />
    </SiteContentProvider>
  );
}
