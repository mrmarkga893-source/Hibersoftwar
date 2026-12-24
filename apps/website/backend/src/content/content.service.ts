import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { SyncContentDto } from './content.dto';
import { emptyContent, type SiteContent } from './content.types';

const CREATE_TABLE = `
  create table if not exists public.site_content (
    id integer primary key,
    data jsonb not null,
    updated_at timestamptz not null default now()
  )
`;

@Injectable()
export class ContentService implements OnModuleInit {
  private readonly logger = new Logger(ContentService.name);
  private content: SiteContent = emptyContent();

  constructor(private readonly db: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    if (!this.db.connected) return;
    try {
      await this.db.query(CREATE_TABLE);
      const rows = await this.db.query<{ data: SiteContent }>(
        'select data from public.site_content where id = 1',
      );
      if (rows[0]?.data) {
        this.content = this.clean(rows[0].data);
      }
    } catch (error) {
      this.logger.error(
        `Could not load website content. Using empty content. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  get(): SiteContent {
    return structuredClone(this.content);
  }

  /**
   * Replaces the published website content. The portal sends the full
   * published snapshot after each change on its side.
   */
  async sync(dto: SyncContentDto): Promise<SiteContent> {
    const next = this.clean(dto);
    next.updatedAt = new Date().toISOString();
    this.content = next;

    if (this.db.connected) {
      try {
        await this.db.query(
          `insert into public.site_content (id, data, updated_at)
           values (1, $1::jsonb, now())
           on conflict (id) do update set data = excluded.data, updated_at = now()`,
          [JSON.stringify(next)],
        );
      } catch (error) {
        this.logger.error(
          `Could not save website content to Postgres. ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    return structuredClone(next);
  }

  private clean(source: SyncContentDto): SiteContent {
    const next = emptyContent();
    next.texts = {
      brandName: source.texts?.brandName ?? '',
      brandTagline: source.texts?.brandTagline ?? '',
      headerCta: source.texts?.headerCta ?? '',
      heroBadge: source.texts?.heroBadge ?? '',
      heroHeadline: source.texts?.heroHeadline ?? '',
      heroIntro: source.texts?.heroIntro ?? '',
      announcement: source.texts?.announcement ?? '',
      developedHeading: source.texts?.developedHeading ?? '',
      developedIntro: source.texts?.developedIntro ?? '',
      servicesHeading: source.texts?.servicesHeading ?? '',
      servicesIntro: source.texts?.servicesIntro ?? '',
      visionHeading: source.texts?.visionHeading ?? '',
      visionIntro: source.texts?.visionIntro ?? '',
      partnersHeading: source.texts?.partnersHeading ?? '',
      partnersIntro: source.texts?.partnersIntro ?? '',
      partnersCta: source.texts?.partnersCta ?? '',
      contactPhone: source.texts?.contactPhone ?? '',
      contactEmail: source.texts?.contactEmail ?? '',
      footerTagline: source.texts?.footerTagline ?? '',
    };
    next.navLinks = (source.navLinks ?? []).map((link) => ({
      id: link.id,
      href: link.href,
      label: link.label,
    }));
    next.developed = (source.developed ?? []).map((item) => ({
      id: item.id,
      badge: item.badge,
      title: item.title,
      subtitle: item.subtitle,
      icon: item.icon,
      accent: item.accent,
      image: item.image ?? '',
      demoUrl: item.demoUrl ?? '',
      highlights: [...(item.highlights ?? [])],
      stack: [...(item.stack ?? [])],
      categoryFilter: item.categoryFilter,
    }));
    next.partners = (source.partners ?? []).map((partner) => ({
      id: partner.id,
      name: partner.name,
      category: partner.category,
      description: partner.description,
      icon: partner.icon,
      highlights: [...(partner.highlights ?? [])],
    }));
    next.whatsNew = (source.whatsNew ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      summary: item.summary,
      image: item.image ?? '',
      linkUrl: item.linkUrl ?? '',
      date: item.date,
    }));
    next.jobs = (source.jobs ?? []).map((job) => ({
      id: job.id,
      title: job.title,
      department: job.department,
      type: job.type,
      location: job.location,
      description: job.description,
    }));
    next.services = (source.services ?? []).map((service) => ({
      title: service.title,
      description: service.description,
    }));
    next.customers = [...(source.customers ?? [])];
    next.team = (source.team ?? []).map((member) => ({
      name: member.name,
      title: member.title,
      photo: member.photo ?? '',
      bio: member.bio ?? '',
      department: member.department ?? '',
    }));
    next.images = (source.images ?? []).map((image) => ({
      id: image.id,
      name: image.name,
      src: image.src,
    }));
    return next;
  }
}
