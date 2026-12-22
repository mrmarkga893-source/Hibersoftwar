import { Injectable } from '@nestjs/common';
import type { PortalData } from './portal.types';
import { buildSiteContent } from './website-sync';

/**
 * Sends the published website content to the website backend.
 * A failed sync never blocks the portal action. The portal stays usable
 * while the website API is down, and the next change sends a full snapshot.
 */
@Injectable()
export class WebsiteSyncService {
  private syncing = false;
  private queued: PortalData | null = null;

  private websiteUrl(): string {
    return (process.env.WEBSITE_API_URL ?? 'http://127.0.0.1:4000').replace(
      /\/$/,
      '',
    );
  }

  private internalKey(): string {
    return process.env.INTERNAL_API_KEY?.trim() || 'hibret-internal-dev-key';
  }

  async sync(data: PortalData): Promise<void> {
    if (this.syncing) {
      this.queued = data;
      return;
    }
    this.syncing = true;

    try {
      await this.send(data);
      while (this.queued) {
        const next = this.queued;
        this.queued = null;
        await this.send(next);
      }
    } finally {
      this.syncing = false;
    }
  }

  private async send(data: PortalData): Promise<void> {
    try {
      const response = await fetch(
        `${this.websiteUrl()}/api/internal/content/sync`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Internal-Key': this.internalKey(),
          },
          body: JSON.stringify(buildSiteContent(data)),
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) {
        console.warn(
          `Website content sync failed with status ${response.status}.`,
        );
      }
    } catch (error) {
      console.warn(
        'Website content sync failed. The website API may be down.',
        error instanceof Error ? error.message : error,
      );
    }
  }
}
