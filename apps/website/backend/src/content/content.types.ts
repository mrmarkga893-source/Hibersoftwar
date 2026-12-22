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

/**
 * Public website content pushed by the staff portal.
 * Empty values mean "use the default text in the website frontend".
 */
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
