import HomePage from '@/features/home/HomePage';
import { getSiteContent } from '@/lib/site-content';

// The page reads fresh content from the website backend on each request.
export const dynamic = 'force-dynamic';

export default async function Page() {
  const content = await getSiteContent();
  return <HomePage content={content} />;
}
