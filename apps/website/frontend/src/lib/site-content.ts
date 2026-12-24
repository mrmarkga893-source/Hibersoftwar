export interface SiteTexts {
  brandName: string;
  brandTagline: string;
  headerCta: string;
  heroBadge: string;
  heroHeadline: string;
  heroIntro: string;
  announcement: string;
  developedHeading: string;
  developedIntro: string;
  servicesHeading: string;
  servicesIntro: string;
  visionHeading: string;
  visionIntro: string;
  partnersHeading: string;
  partnersIntro: string;
  partnersCta: string;
  contactPhone: string;
  contactEmail: string;
  footerTagline: string;
}

export interface SiteNavLink {
  id: string;
  href: string;
  label: string;
}

export interface SiteDevelopedSystem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  image?: string;
  demoUrl?: string;
  highlights: string[];
  stack: string[];
  categoryFilter: string;
}

export interface SitePartner {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  highlights: string[];
}

export interface SiteNewsItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  linkUrl?: string;
  date: string;
}

export interface SiteJob {
  id: string;
  title: string;
  department: string;
  type: string;
  location: string;
  description: string;
}

export interface SiteService {
  title: string;
  description: string;
}

export interface SiteTeamMember {
  name: string;
  title: string;
  photo?: string;
  bio?: string;
  department?: string;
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
  navLinks: SiteNavLink[];
  developed: SiteDevelopedSystem[];
  partners: SitePartner[];
  whatsNew: SiteNewsItem[];
  jobs: SiteJob[];
  services: SiteService[];
  customers: string[];
  team: SiteTeamMember[];
  images: SiteImage[];
}

export function emptyContent(): SiteContent {
  return {
    updatedAt: null,
    texts: {
      brandName: '',
      brandTagline: '',
      headerCta: '',
      heroBadge: '',
      heroHeadline: '',
      heroIntro: '',
      announcement: '',
      developedHeading: '',
      developedIntro: '',
      servicesHeading: '',
      servicesIntro: '',
      visionHeading: '',
      visionIntro: '',
      partnersHeading: '',
      partnersIntro: '',
      partnersCta: '',
      contactPhone: '',
      contactEmail: '',
      footerTagline: '',
    },
    navLinks: [],
    developed: [],
    partners: [],
    whatsNew: [],
    jobs: [],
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

function stringList(value: unknown, maxLen: number): string[] {
  return Array.isArray(value)
    ? value.map((item) => clean(item, maxLen)).filter(Boolean)
    : [];
}

export function parseContent(raw: unknown): SiteContent {
  const data = record(raw);
  const texts = record(data.texts);

  const navLinks = Array.isArray(data.navLinks)
    ? data.navLinks
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          href: clean(item.href, 160),
          label: clean(item.label, 80),
        }))
        .filter((item) => item.href && item.label)
        .slice(0, 20)
    : [];

  const developed = Array.isArray(data.developed)
    ? data.developed
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          badge: clean(item.badge, 80),
          title: clean(item.title, 160),
          subtitle: clean(item.subtitle, 600),
          icon: clean(item.icon, 60) || 'Package',
          accent: clean(item.accent, 30) || '#2f5bff',
          image: clean(item.image, 3000000),
          demoUrl: clean(item.demoUrl, 500),
          highlights: stringList(item.highlights, 240).slice(0, 10),
          stack: stringList(item.stack, 60).slice(0, 10),
          categoryFilter: clean(item.categoryFilter, 80) || 'All',
        }))
        .filter((item) => item.title && item.subtitle)
        .slice(0, 20)
    : [];

  const partners = Array.isArray(data.partners)
    ? data.partners
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          name: clean(item.name, 160),
          category: clean(item.category, 80),
          description: clean(item.description, 600),
          icon: clean(item.icon, 60) || 'Building2',
          highlights: stringList(item.highlights, 200).slice(0, 8),
        }))
        .filter((item) => item.name && item.description)
        .slice(0, 30)
    : [];

  const whatsNew = Array.isArray(data.whatsNew)
    ? data.whatsNew
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          title: clean(item.title, 160),
          category: clean(item.category, 60),
          summary: clean(item.summary, 1200),
          image: clean(item.image, 3000000),
          linkUrl: clean(item.linkUrl, 500),
          date: clean(item.date, 60),
        }))
        .filter((item) => item.title && item.summary)
        .slice(0, 30)
    : [];

  const jobs = Array.isArray(data.jobs)
    ? data.jobs
        .map((item) => record(item))
        .map((item) => ({
          id: clean(item.id, 80),
          title: clean(item.title, 160),
          department: clean(item.department, 80),
          type: clean(item.type, 60),
          location: clean(item.location, 100),
          description: clean(item.description, 1000),
        }))
        .filter((item) => item.title && item.description)
        .slice(0, 30)
    : [];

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

  const customers = stringList(data.customers, 160).slice(0, 50);

  const team = Array.isArray(data.team)
    ? data.team
        .map((item) => record(item))
        .map((item) => ({
          name: clean(item.name, 160),
          title: clean(item.title, 160),
          photo: clean(item.photo, 3000000),
          bio: clean(item.bio, 800),
          department: clean(item.department, 120),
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
      brandName: clean(texts.brandName, 120),
      brandTagline: clean(texts.brandTagline, 160),
      headerCta: clean(texts.headerCta, 80),
      heroBadge: clean(texts.heroBadge, 120),
      heroHeadline: clean(texts.heroHeadline, 300),
      heroIntro: clean(texts.heroIntro, 1200),
      announcement: clean(texts.announcement, 300),
      developedHeading: clean(texts.developedHeading, 200),
      developedIntro: clean(texts.developedIntro, 800),
      servicesHeading: clean(texts.servicesHeading, 200),
      servicesIntro: clean(texts.servicesIntro, 800),
      visionHeading: clean(texts.visionHeading, 200),
      visionIntro: clean(texts.visionIntro, 800),
      partnersHeading: clean(texts.partnersHeading, 200),
      partnersIntro: clean(texts.partnersIntro, 800),
      partnersCta: clean(texts.partnersCta, 120),
      contactPhone: clean(texts.contactPhone, 60),
      contactEmail: clean(texts.contactEmail, 160),
      footerTagline: clean(texts.footerTagline, 300),
    },
    navLinks,
    developed,
    partners,
    whatsNew,
    jobs,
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
