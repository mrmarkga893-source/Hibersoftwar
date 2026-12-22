import type { PortalData } from './portal.types';

export interface SiteTexts {
  heroHeadline: string;
  heroIntro: string;
  announcement: string;
  contactPhone: string;
}

export interface SiteContent {
  texts: SiteTexts;
  services: { title: string; description: string }[];
  customers: string[];
  team: { name: string; title: string }[];
  images: { id: string; name: string; src: string }[];
}

/** Build the public website content from the portal data. */
export function buildSiteContent(data: PortalData): SiteContent {
  const text = (title: string) =>
    data.texts.find((block) => block.title === title)?.value ?? '';

  return {
    texts: {
      heroHeadline: text('Hero headline'),
      heroIntro: text('Hero intro'),
      announcement: text('Announcement banner'),
      contactPhone: text('Contact phone'),
    },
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
      .map((member) => ({ name: member.name, title: member.title })),
    images: data.media
      .filter((item) => item.live && item.src)
      .map((item) => ({
        id: item.id,
        name: item.name,
        src: item.src as string,
      })),
  };
}
