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

  async fetchPartnerProposals(): Promise<unknown[]> {
    try {
      const response = await fetch(
        `${this.websiteUrl()}/api/internal/partners/proposals`,
        {
          headers: { 'X-Internal-Key': this.internalKey() },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) return [];
      return (await response.json()) as unknown[];
    } catch {
      return [];
    }
  }

  async reviewPartnerProposal(
    id: string,
    status: 'Approved' | 'Changes Requested' | 'Under Review',
    reviewNote?: string,
  ): Promise<unknown> {
    const response = await fetch(
      `${this.websiteUrl()}/api/internal/partners/proposals/${id}/status`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': this.internalKey(),
        },
        body: JSON.stringify({ status, reviewNote }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) {
      throw new Error(`Website API returned HTTP ${response.status}`);
    }
    return response.json();
  }

  async sendPartnerChatMessage(
    id: string,
    senderName: string,
    text: string,
    attachments: { name: string; mimeType: string; size: number; dataUrl: string }[] = [],
  ): Promise<unknown> {
    const response = await fetch(
      `${this.websiteUrl()}/api/internal/partners/proposals/${id}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': this.internalKey(),
        },
        body: JSON.stringify({ senderName, text, attachments }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) {
      throw new Error(`Website API returned HTTP ${response.status}`);
    }
    return response.json();
  }

  async fetchPartnerReferrals(): Promise<unknown[]> {
    try {
      const response = await fetch(
        `${this.websiteUrl()}/api/internal/partners/referrals`,
        {
          headers: { 'X-Internal-Key': this.internalKey() },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) return [];
      return (await response.json()) as unknown[];
    } catch {
      return [];
    }
  }

  async updatePartnerReferral(
    id: string,
    payload: {
      dealAmount?: number;
      commissionPercent?: number;
      status?: 'Submitted' | 'Contacted' | 'Active Deal' | 'Paid Out' | 'Declined';
    },
  ): Promise<unknown> {
    const response = await fetch(
      `${this.websiteUrl()}/api/internal/partners/referrals/${id}/update`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': this.internalKey(),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) {
      throw new Error(`Website API returned HTTP ${response.status}`);
    }
    return response.json();
  }

  async fetchPartnerAccounts(): Promise<unknown[]> {
    try {
      const response = await fetch(
        `${this.websiteUrl()}/api/internal/partners/accounts`,
        {
          headers: { 'X-Internal-Key': this.internalKey() },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) return [];
      return (await response.json()) as unknown[];
    } catch {
      return [];
    }
  }

  async approvePartnerAccount(
    id: string,
    payload: { approved?: boolean; commissionPercent?: number },
  ): Promise<unknown> {
    const response = await fetch(
      `${this.websiteUrl()}/api/internal/partners/accounts/${id}/approve`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Key': this.internalKey(),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) {
      throw new Error(`Website API returned HTTP ${response.status}`);
    }
    return response.json();
  }
}
