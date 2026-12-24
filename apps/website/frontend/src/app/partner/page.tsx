import { PartnerDashboardApp } from '@/features/partner/PartnerDashboardApp';

export default async function PartnerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const initialMode = params.mode === 'signup' ? 'signup' : 'signin';
  return <PartnerDashboardApp initialMode={initialMode} />;
}
