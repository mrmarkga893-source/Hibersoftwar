export interface SiteTexts {
  heroHeadline: string;
  heroIntro: string;
  announcement: string;
  contactPhone: string;
}

export interface SiteService {
  title: string;
  description: string;
}

export interface SiteTeamMember {
  name: string;
  title: string;
}

export interface SiteImage {
  id: string;
  name: string;
  src: string;
}

/** Published website content that the portal sends to the website backend. */
export interface SiteContent {
  updatedAt: string | null;
  texts: SiteTexts;
  services: SiteService[];
  customers: string[];
  team: SiteTeamMember[];
  images: SiteImage[];
}

export function emptyContent(): SiteContent {
  return {
    updatedAt: null,
    texts: {
      heroHeadline: '',
      heroIntro: '',
      announcement: '',
      contactPhone: '',
    },
    services: [],
    customers: [],
    team: [],
    images: [],
  };
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function parseContent(raw: unknown): SiteContent {
  const data = record(raw);
  const texts = record(data.texts);

  const services = Array.isArray(data.services)
    ? data.services
        .map((item) => record(item))
        .map((item) => ({
          title: clean(item.title, 160),
          description: clean(item.description, 800),
        }))
        .filter((item) => item.title && item.description)
        .slice(0, 30)
    : [];

  const customers = Array.isArray(data.customers)
    ? data.customers
        .map((item) => clean(item, 160))
        .filter(Boolean)
        .slice(0, 50)
    : [];

  const team = Array.isArray(data.team)
    ? data.team
        .map((item) => record(item))
        .map((item) => ({
          name: clean(item.name, 160),
          title: clean(item.title, 160),
        }))
        .filter((item) => item.name)
        .slice(0, 30)
    : [];

  const images = Array.isArray(data.images)
    ? data.images
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          name: clean(item.name, 160),
          src: clean(item.src, 3000000),
        }))
        .filter((item) => item.id && item.src.startsWith('data:image/'))
        .slice(0, 12)
    : [];

  return {
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
    texts: {
      heroHeadline: clean(texts.heroHeadline, 300),
      heroIntro: clean(texts.heroIntro, 1200),
      announcement: clean(texts.announcement, 300),
      contactPhone: clean(texts.contactPhone, 60),
    },
    services,
    customers,
    team,
    images,
  };
}

/**
 * Server-side read of the published content from the website backend.
 * When the backend is down, the page still renders with its default content.
 */
export async function getSiteContent(): Promise<SiteContent> {
  const base = (process.env.WEBSITE_API_URL ?? 'http://127.0.0.1:4000').replace(
    /\/$/,
    '',
  );

  try {
    const response = await fetch(`${base}/api/content`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return emptyContent();
    return parseContent(await response.json());
  } catch {
    return emptyContent();
  }
}
