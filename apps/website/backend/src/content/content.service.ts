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
      heroHeadline: source.texts?.heroHeadline ?? '',
      heroIntro: source.texts?.heroIntro ?? '',
      announcement: source.texts?.announcement ?? '',
      contactPhone: source.texts?.contactPhone ?? '',
    };
    next.services = (source.services ?? []).map((service) => ({
      title: service.title,
      description: service.description,
    }));
    next.customers = [...(source.customers ?? [])];
    next.team = (source.team ?? []).map((member) => ({
      name: member.name,
      title: member.title,
    }));
    next.images = (source.images ?? []).map((image) => ({
      id: image.id,
      name: image.name,
      src: image.src,
    }));
    return next;
  }
}
