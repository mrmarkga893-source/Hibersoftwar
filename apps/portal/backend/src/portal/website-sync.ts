import type { PortalData } from './portal.types';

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

export interface SiteContent {
  texts: SiteTexts;
  navLinks: { id: string; href: string; label: string }[];
  developed: {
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
  }[];
  partners: {
    id: string;
    name: string;
    category: string;
    description: string;
    icon: string;
    highlights: string[];
  }[];
  whatsNew: {
    id: string;
    title: string;
    category: string;
    summary: string;
    image?: string;
    linkUrl?: string;
    date: string;
  }[];
  jobs: {
    id: string;
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
  }[];
  services: { title: string; description: string }[];
  customers: string[];
  team: {
    name: string;
    title: string;
    photo?: string;
    bio?: string;
    department?: string;
  }[];
  images: { id: string; name: string; src: string }[];
}

/** Build the public website content from the portal data. */
export function buildSiteContent(data: PortalData): SiteContent {
  const text = (title: string) =>
    data.texts.find((block) => block.title === title)?.value ?? '';

  return {
    texts: {
      brandName: text('Brand name'),
      brandTagline: text('Brand tagline'),
      headerCta: text('Header CTA button'),
      heroBadge: text('Hero status pill'),
      heroHeadline: text('Hero headline'),
      heroIntro: text('Hero intro'),
      announcement: text('Announcement banner'),
      developedHeading: text('Developed section heading'),
      developedIntro: text('Developed section body'),
      servicesHeading: text('Services section heading'),
      servicesIntro: text('Services section body'),
      visionHeading: text('Vision section heading'),
      visionIntro: text('Vision section body'),
      partnersHeading: text('Partners section heading'),
      partnersIntro: text('Partners section body'),
      partnersCta: text('Partners CTA button'),
      contactPhone: text('Contact phone'),
      contactEmail: text('Contact email'),
      footerTagline: text('Footer tagline'),
    },
    navLinks: (data.navLinks ?? [])
      .filter((item) => item.website)
      .map((item) => ({ id: item.id, href: item.href, label: item.label })),
    developed: (data.developed ?? [])
      .filter((item) => item.website)
      .map((item) => ({
        id: item.id,
        badge: item.badge,
        title: item.title,
        subtitle: item.subtitle,
        icon: item.icon,
        accent: item.accent,
        image: item.image ?? '',
        demoUrl: item.demoUrl ?? '',
        highlights: item.highlights,
        stack: item.stack,
        categoryFilter: item.categoryFilter,
      })),
    partners: (data.partners ?? [])
      .filter((item) => item.website)
      .map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        description: item.description,
        icon: item.icon,
        highlights: item.highlights,
      })),
    whatsNew: (data.whatsNew ?? [])
      .filter((item) => item.website)
      .map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        summary: item.summary,
        image: item.image ?? '',
        linkUrl: item.linkUrl ?? '',
        date: item.date,
      })),
    jobs: (data.jobs ?? [])
      .filter((job) => job.website)
      .map((job) => ({
        id: job.id,
        title: job.title,
        department: job.department,
        type: job.type,
        location: job.location,
        description: job.description,
      })),
    services: data.features
      .filter((feature) => feature.website)
      .map((feature) => ({
        title: feature.title,
        description: feature.description,
      })),
    customers: data.customers
      .filter((customer) => customer.website)
      .map((customer) => customer.name),
    team: data.team
      .filter((member) => member.website)
      .map((member) => ({
        name: member.name,
        title: member.title,
        photo: member.photo ?? '',
        bio: member.bio ?? '',
        department: member.department ?? '',
      })),
    images: data.media
      .filter((item) => item.live && item.src)
      .map((item) => ({
        id: item.id,
        name: item.name,
        src: item.src as string,
      })),
  };
}
