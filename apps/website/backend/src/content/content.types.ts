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

/**
 * Public website content pushed by the staff portal.
 * Empty values mean "use the default text in the website frontend".
 */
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
