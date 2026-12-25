import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import type {
  ApprovePartnerAccountDto,
  CreateProposalDto,
  CreateReferralDto,
  PartnerSignInDto,
  PartnerSignUpDto,
  UpdateReferralDto,
} from './partners.dto';

export type ReferralStatus =
  | 'Submitted'
  | 'Contacted'
  | 'Active Deal'
  | 'Paid Out'
  | 'Declined';

export interface PartnerReferral {
  id: string;
  partnerId: string;
  partnerEmail: string;
  organizationName: string;
  referralCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  systemInterest: string;
  notes: string;
  dealAmount: number;
  commissionPercent: number;
  commissionAmount: number;
  status: ReferralStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerProfile {
  id: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  partnerType: string;
  approved?: boolean;
  commissionPercent?: number;
  referralCode?: string;
  createdAt: string;
}

interface StoredPartner extends PartnerProfile {
  passwordHash: string;
}

export interface PartnerProposalAttachment {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export type ProposalStatus = 'Under Review' | 'Approved' | 'Changes Requested';

export interface ProposalMessage {
  id: string;
  sender: 'partner' | 'staff';
  senderName: string;
  text: string;
  attachments?: PartnerProposalAttachment[];
  createdAt: string;
}

export interface PartnerProposal {
  id: string;
  partnerId: string;
  organizationName: string;
  contactName: string;
  email: string;
  title: string;
  category: string;
  summary: string;
  timeline: string;
  attachments: PartnerProposalAttachment[];
  status: ProposalStatus;
  reviewNote: string;
  approvedAt: string | null;
  messages: ProposalMessage[];
  createdAt: string;
}

const CREATE_PARTNER_TABLE = `
  create table if not exists public.partner_state (
    id integer primary key,
    data jsonb not null,
    updated_at timestamptz not null default now()
  )
`;

interface StoredPartnerState {
  partners: StoredPartner[];
  proposals: PartnerProposal[];
  referrals: PartnerReferral[];
}

@Injectable()
export class PartnersService implements OnModuleInit {
  private readonly logger = new Logger(PartnersService.name);
  private readonly partners = new Map<string, StoredPartner>();
  private readonly proposals: PartnerProposal[] = [];
  private readonly referrals: PartnerReferral[] = [];
  private saveChain: Promise<void> = Promise.resolve();
  private readonly tokenSecret =
    process.env.PARTNER_AUTH_SECRET ??
    process.env.INTERNAL_API_KEY ??
    'hibret-partner-dev-secret';

  constructor(private readonly db: DatabaseService) {
    this.seedExamplePromoters();
  }

  async onModuleInit(): Promise<void> {
    if (!this.db.connected) return;
    try {
      await this.db.query(CREATE_PARTNER_TABLE);
      const rows = await this.db.query<{ data: StoredPartnerState }>(
        'select data from public.partner_state where id = 1',
      );
      if (rows[0]?.data) {
        const saved = rows[0].data;
        if (Array.isArray(saved.partners) && saved.partners.length > 0) {
          this.partners.clear();
          for (const p of saved.partners) {
            if (
              p.email.toLowerCase() === 'promoter1@hibret.demo' &&
              this.verifyPassword('demo123', p.passwordHash)
            ) {
              p.passwordHash = this.hashPassword('Hibret@Partner1!');
            }
            if (
              p.email.toLowerCase() === 'promoter2@hibret.demo' &&
              this.verifyPassword('demo123', p.passwordHash)
            ) {
              p.passwordHash = this.hashPassword('Hibret@Partner2!');
            }
            this.partners.set(p.email.toLowerCase(), p);
          }
        }
        if (Array.isArray(saved.proposals)) {
          this.proposals.splice(0, this.proposals.length, ...saved.proposals);
        }
        if (Array.isArray(saved.referrals)) {
          this.referrals.splice(0, this.referrals.length, ...saved.referrals);
        }
      } else {
        await this.writeState(this.snapshot());
      }
    } catch (error) {
      this.logger.error(
        `Could not load partner state from Postgres: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private snapshot(): StoredPartnerState {
    return {
      partners: Array.from(this.partners.values()),
      proposals: structuredClone(this.proposals),
      referrals: structuredClone(this.referrals),
    };
  }

  private async writeState(state: StoredPartnerState): Promise<void> {
    if (!this.db.connected) return;
    await this.db.query(
      `insert into public.partner_state (id, data, updated_at)
       values (1, $1::jsonb, now())
       on conflict (id) do update set data = excluded.data, updated_at = now()`,
      [JSON.stringify(state)],
    );
  }

  private save(): Promise<void> {
    if (!this.db.connected) return Promise.resolve();
    const snap = this.snapshot();
    this.saveChain = this.saveChain
      .then(() => this.writeState(snap))
      .catch((error: unknown) => {
        this.logger.error(
          `Could not save partner state: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      });
    return this.saveChain;
  }

  private seedExamplePromoters(): void {
    const now = new Date().toISOString();
    const p1: StoredPartner = {
      id: 'prt-abay-101',
      organizationName: 'Abay Tech Solutions',
      contactName: 'Dawit Bekele',
      email: 'promoter1@hibret.demo',
      phone: '+251 911 456 789',
      partnerType: 'Technology & Cloud',
      approved: true,
      commissionPercent: 10,
      passwordHash: this.hashPassword('Hibret@Partner1!'),
      createdAt: now,
    };
    const p2: StoredPartner = {
      id: 'prt-ethio-202',
      organizationName: 'Ethio Digital Promoters',
      contactName: 'Hanna Tadesse',
      email: 'promoter2@hibret.demo',
      phone: '+251 914 789 012',
      partnerType: 'E-commerce & Marketing',
      approved: true,
      commissionPercent: 15,
      passwordHash: this.hashPassword('Hibret@Partner2!'),
      createdAt: now,
    };

    this.partners.set(p1.email, p1);
    this.partners.set(p2.email, p2);

    this.referrals.push(
      {
        id: 'ref-example-1',
        partnerId: p1.id,
        partnerEmail: p1.email,
        organizationName: p1.organizationName,
        referralCode: this.referralCodeFor(p1),
        customerName: 'Selam Supermarket',
        customerPhone: '+251 912 111 222',
        customerEmail: 'selam.market@example.com',
        systemInterest: 'Different Inventory Systems',
        notes: '3-branch retail POS & stock control',
        dealAmount: 180000,
        commissionPercent: 10,
        commissionAmount: 18000,
        status: 'Paid Out',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ref-example-2',
        partnerId: p1.id,
        partnerEmail: p1.email,
        organizationName: p1.organizationName,
        referralCode: this.referralCodeFor(p1),
        customerName: 'Merkato Cargo Express',
        customerPhone: '+251 913 333 444',
        customerEmail: 'dispatch@merkatocargo.example',
        systemInterest: 'Cargo Management System',
        notes: 'Waybill tracking and branch dispatch portal',
        dealAmount: 250000,
        commissionPercent: 12,
        commissionAmount: 30000,
        status: 'Active Deal',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ref-example-3',
        partnerId: p2.id,
        partnerEmail: p2.email,
        organizationName: p2.organizationName,
        referralCode: this.referralCodeFor(p2),
        customerName: 'Bole Fashion Hub',
        customerPhone: '+251 915 555 666',
        customerEmail: 'orders@bolefashion.example',
        systemInterest: 'E-commerce Application',
        notes: 'Online store with Telebirr payment integration',
        dealAmount: 200000,
        commissionPercent: 15,
        commissionAmount: 30000,
        status: 'Active Deal',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'ref-example-4',
        partnerId: p2.id,
        partnerEmail: p2.email,
        organizationName: p2.organizationName,
        referralCode: this.referralCodeFor(p2),
        customerName: 'Addis Fresh Pharmacy',
        customerPhone: '+251 916 777 888',
        customerEmail: 'info@addispharmacy.example',
        systemInterest: 'Different Inventory Systems',
        notes: 'Batch expiry alerts and POS inventory',
        dealAmount: 120000,
        commissionPercent: 10,
        commissionAmount: 12000,
        status: 'Contacted',
        createdAt: now,
        updatedAt: now,
      },
    );
  }

  signUp(dto: PartnerSignUpDto): { token: string; partner: PartnerProfile } {
    const email = dto.email.trim().toLowerCase();
    if (this.partners.has(email)) {
      throw new ConflictException(
        'A partner account with this email already exists. Please sign in.',
      );
    }

    const stored: StoredPartner = {
      id: randomUUID(),
      organizationName: dto.organizationName.trim(),
      contactName: dto.contactName.trim(),
      email,
      phone: dto.phone.trim(),
      partnerType: dto.partnerType.trim(),
      approved: false,
      commissionPercent: 10,
      passwordHash: this.hashPassword(dto.password),
      createdAt: new Date().toISOString(),
    };

    this.partners.set(email, stored);
    void this.save();
    const partner = this.toProfile(stored);
    return { token: this.issueToken(partner), partner };
  }

  signIn(dto: PartnerSignInDto): { token: string; partner: PartnerProfile } {
    const email = dto.email.trim().toLowerCase();
    const stored = this.partners.get(email);
    if (!stored || !this.verifyPassword(dto.password, stored.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const partner = this.toProfile(stored);
    return { token: this.issueToken(partner), partner };
  }

  authenticate(authHeader?: string): PartnerProfile {
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Please sign in to continue.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const [encoded, signature] = token.split('.');
    if (!encoded || !signature) {
      throw new UnauthorizedException('Invalid session token.');
    }

    const expected = createHmac('sha256', this.tokenSecret)
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as { email?: string; exp?: number };

    if (!payload.email || !payload.exp || Date.now() > payload.exp) {
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }

    const stored = this.partners.get(payload.email);
    if (!stored) {
      throw new UnauthorizedException(
        'Partner session not found. Please sign up or sign in again.',
      );
    }

    return this.toProfile(stored);
  }

  listProposals(partnerId: string): PartnerProposal[] {
    return this.proposals.filter((item) => item.partnerId === partnerId);
  }

  listAllProposals(): PartnerProposal[] {
    return this.proposals;
  }

  reviewProposal(
    id: string,
    status: ProposalStatus,
    reviewNote?: string,
  ): PartnerProposal {
    const proposal = this.proposals.find((item) => item.id === id);
    if (!proposal) {
      throw new NotFoundException('Partner proposal not found.');
    }
    proposal.status = status;
    proposal.reviewNote =
      reviewNote?.trim() ||
      (status === 'Approved'
        ? 'Approved! Your Partner Dashboard is now active.'
        : '');
    proposal.approvedAt =
      status === 'Approved' ? new Date().toISOString() : null;
    void this.save();
    return proposal;
  }

  createProposal(
    partner: PartnerProfile,
    dto: CreateProposalDto,
  ): PartnerProposal {
    const proposal: PartnerProposal = {
      id: randomUUID(),
      partnerId: partner.id,
      organizationName: partner.organizationName,
      contactName: partner.contactName,
      email: partner.email,
      title: dto.title.trim(),
      category: dto.category.trim(),
      summary: dto.summary.trim(),
      timeline: dto.timeline?.trim() || 'Flexible',
      attachments: dto.attachments ?? [],
      status: 'Under Review',
      reviewNote: '',
      approvedAt: null,
      messages: [],
      createdAt: new Date().toISOString(),
    };

    proposal.messages.push({
      id: randomUUID(),
      sender: 'staff',
      senderName: 'Hibret AI Assistant',
      text: this.analyzeProposalDocuments(proposal, proposal.attachments),
      attachments: [],
      createdAt: new Date().toISOString(),
    });

    this.proposals.unshift(proposal);
    void this.save();
    return proposal;
  }

  updateProposal(
    partnerId: string,
    id: string,
    dto: { title: string; category: string; summary: string; timeline?: string },
  ): PartnerProposal {
    const proposal = this.proposals.find(
      (item) => item.id === id && item.partnerId === partnerId,
    );
    if (!proposal) {
      throw new NotFoundException('Partner proposal not found.');
    }
    proposal.title = dto.title.trim();
    proposal.category = dto.category.trim();
    proposal.summary = dto.summary.trim();
    proposal.timeline = dto.timeline?.trim() || 'Flexible';
    void this.save();
    return proposal;
  }

  addPartnerMessage(
    partner: PartnerProfile,
    id: string,
    text: string,
    attachments?: PartnerProposalAttachment[],
  ): PartnerProposal {
    const proposal = this.proposals.find(
      (item) => item.id === id && item.partnerId === partner.id,
    );
    if (!proposal) {
      throw new NotFoundException('Partner proposal not found.');
    }
    proposal.messages.push({
      id: randomUUID(),
      sender: 'partner',
      senderName: partner.contactName,
      text: text.trim(),
      attachments: attachments ?? [],
      createdAt: new Date().toISOString(),
    });

    proposal.messages.push({
      id: randomUUID(),
      sender: 'staff',
      senderName: 'Hibret AI Assistant',
      text: this.replyAsAiAssistant(proposal, text, attachments ?? []),
      attachments: [],
      createdAt: new Date().toISOString(),
    });

    void this.save();
    return proposal;
  }

  addStaffMessage(
    id: string,
    senderName: string,
    text: string,
    attachments?: PartnerProposalAttachment[],
  ): PartnerProposal {
    const proposal = this.proposals.find((item) => item.id === id);
    if (!proposal) {
      throw new NotFoundException('Partner proposal not found.');
    }
    proposal.messages.push({
      id: randomUUID(),
      sender: 'staff',
      senderName: senderName.trim() || 'Hibret Team',
      text: text.trim(),
      attachments: attachments ?? [],
      createdAt: new Date().toISOString(),
    });
    void this.save();
    return proposal;
  }

  private toProfile(stored: StoredPartner): PartnerProfile {
    const { passwordHash: _ignored, ...profile } = stored;
    return {
      ...profile,
      approved: Boolean(stored.approved),
      commissionPercent: stored.commissionPercent ?? 10,
      referralCode: this.referralCodeFor(stored),
    };
  }

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const derived = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  private verifyPassword(password: string, storedHash: string): boolean {
    const [salt, keyHex] = storedHash.split(':');
    if (!salt || !keyHex) return false;
    const derived = scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    return derived.length === keyBuf.length && timingSafeEqual(derived, keyBuf);
  }

  private issueToken(partner: PartnerProfile): string {
    const payload = {
      sub: partner.id,
      email: partner.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
      'base64url',
    );
    const signature = createHmac('sha256', this.tokenSecret)
      .update(encoded)
      .digest('base64url');
    return `${encoded}.${signature}`;
  }

  private extractReadableText(att: PartnerProposalAttachment): string {
    const commaIdx = att.dataUrl.indexOf(',');
    if (commaIdx < 0) return '';
    const base64 = att.dataUrl.slice(commaIdx + 1);
    try {
      const buf = Buffer.from(base64, 'base64');
      if (
        att.mimeType.startsWith('text/') ||
        att.name.endsWith('.txt') ||
        att.name.endsWith('.md') ||
        att.name.endsWith('.csv')
      ) {
        return buf.toString('utf8').replace(/\s+/g, ' ').trim().slice(0, 220);
      }
      if (att.mimeType === 'application/pdf' || att.name.endsWith('.pdf')) {
        const raw = buf.toString('latin1');
        const matches = raw.match(/\(([^()]{4,120})\)/g) ?? [];
        const text = matches
          .map((m) => m.slice(1, -1))
          .filter((s) => /[a-zA-Z]{3,}/.test(s))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        return text.slice(0, 220);
      }
    } catch {
      return '';
    }
    return '';
  }

  private recommendStack(haystack: string): string {
    const lower = haystack.toLowerCase();
    if (/inventory|stock|warehouse|pharmacy|pos/.test(lower)) {
      return 'Multi-Warehouse & POS Inventory (Next.js + NestJS + PostgreSQL with barcode & low-stock alerts)';
    }
    if (/cargo|logistic|shipment|fleet|delivery|freight/.test(lower)) {
      return 'Cargo & Logistics Suite (Waybills, Dispatch Board, Live Shipment Tracking & Branch Manifests)';
    }
    if (/ecommerce|e-commerce|shop|store|cart|payment/.test(lower)) {
      return 'E-commerce Storefront & Local Payment Gateway Integration';
    }
    return 'Custom Web & API Integration (Next.js + NestJS + PostgreSQL)';
  }

  private analyzeProposalDocuments(
    proposal: PartnerProposal,
    files: PartnerProposalAttachment[],
  ): string {
    const pdfCount = files.filter(
      (f) => f.mimeType === 'application/pdf' || f.name.endsWith('.pdf'),
    ).length;
    const imgCount = files.filter((f) => f.mimeType.startsWith('image/')).length;
    const docCount = files.length - pdfCount - imgCount;

    const extracted = files
      .map((f) => ({ name: f.name, excerpt: this.extractReadableText(f) }))
      .filter((item) => item.excerpt.length > 0);

    const fileSummary =
      files.length > 0
        ? `Received ${files.length} file(s) (${pdfCount} PDF, ${imgCount} image, ${docCount} doc): ${files
            .map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`)
            .join(', ')}.`
        : 'No files attached yet — you can attach a PDF proposal or UI mockup anytime.';

    const excerptLine =
      extracted.length > 0
        ? `\nDocument Insight: "${extracted[0].excerpt}..."`
        : '';

    const recommendation = this.recommendStack(
      `${proposal.title} ${proposal.category} ${proposal.summary}`,
    );

    return [
      `AI Document Analysis for "${proposal.title}" (${proposal.organizationName}):`,
      `• Files: ${fileSummary}${excerptLine}`,
      `• Recommended Architecture: ${recommendation}.`,
      `• Timeline & Status: ${proposal.timeline} · Currently ${proposal.status}.`,
      `Ask me any question about integration, timeline, or attach updated PDFs/images here!`,
    ].join('\n');
  }

  private replyAsAiAssistant(
    proposal: PartnerProposal,
    text: string,
    files: PartnerProposalAttachment[],
  ): string {
    if (files.length > 0) {
      return this.analyzeProposalDocuments(proposal, files);
    }

    const q = text.toLowerCase();
    if (/meet|call|phone|contact|office|visit|person/.test(q)) {
      return `Great! Our co-founders Tibebu & Mequannt are available to meet. You can reach us directly at 0920 267 834 or tibe13d2144@gmail.com, and our team will also confirm a slot right here in chat.`;
    }
    if (/status|approv|review|when|timeline/.test(q)) {
      return `Your proposal "${proposal.title}" is currently ${proposal.status} (Target timeline: ${proposal.timeline}). Once approved, all milestones and team collaboration remain active here.`;
    }
    if (/system|built|develop|product|have|service|software/.test(q)) {
      return `Hibret Software Solutions has developed:\n• Different Inventory Systems (Retail POS, Multi-Warehouse, Pharmacy & Expiry Alerts)\n• Cargo & Logistics Management System (Waybills, Dispatch, Live Tracking)\n• E-commerce Applications (Catalog, Cart, Local Payment Gateway)\n• Custom Web Development, ERP & QR Menu Systems.\nWhich one fits "${proposal.title}"?`;
    }
    if (/api|tech|stack|integrat|payment|database/.test(q)) {
      const rec = this.recommendStack(
        `${proposal.title} ${proposal.category} ${proposal.summary} ${text}`,
      );
      return `For "${proposal.title}", Hibret recommends: ${rec}. We provide REST APIs, PostgreSQL schemas, and local payment gateway integrations.`;
    }
    return `Thanks for your message regarding "${proposal.title}" (${proposal.status}). Our AI Assistant logged your note and our engineering team (${proposal.category}) will follow up shortly. Feel free to attach PDFs or images anytime!`;
  }

  // ---------- Promoter / Commission Referrals ----------

  private referralCodeFor(partner: PartnerProfile): string {
    const prefix =
      partner.organizationName
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase()
        .slice(0, 4) || 'PART';
    const suffix = partner.id.slice(0, 4).toUpperCase();
    return `HIB-${prefix}-${suffix}`;
  }

  listPartnerReferrals(partner: PartnerProfile) {
    const items = this.referrals.filter((r) => r.partnerId === partner.id);
    const activeDeals = items.filter(
      (r) => r.status === 'Active Deal' || r.status === 'Paid Out',
    ).length;
    const totalEarnedEtb = items
      .filter((r) => r.status !== 'Declined')
      .reduce((sum, r) => sum + r.commissionAmount, 0);
    const paidOutEtb = items
      .filter((r) => r.status === 'Paid Out')
      .reduce((sum, r) => sum + r.commissionAmount, 0);

    return {
      referralCode: this.referralCodeFor(partner),
      defaultCommissionPercent: partner.commissionPercent ?? 10,
      summary: {
        totalReferred: items.length,
        activeDeals,
        totalEarnedEtb,
        paidOutEtb,
        pendingCommissionEtb: Math.max(0, totalEarnedEtb - paidOutEtb),
      },
      referrals: items,
    };
  }

  createPartnerReferral(partner: PartnerProfile, dto: CreateReferralDto) {
    const now = new Date().toISOString();
    const dealAmount = Number(dto.estimatedDealAmount) || 0;
    const commissionPercent = partner.commissionPercent ?? 10;
    const commissionAmount = Math.round((dealAmount * commissionPercent) / 100);

    const referral: PartnerReferral = {
      id: randomUUID(),
      partnerId: partner.id,
      partnerEmail: partner.email,
      organizationName: partner.organizationName,
      referralCode: this.referralCodeFor(partner),
      customerName: dto.customerName.trim(),
      customerPhone: dto.customerPhone.trim(),
      customerEmail: dto.customerEmail?.trim() ?? '',
      systemInterest: dto.systemInterest.trim(),
      notes: dto.notes?.trim() ?? '',
      dealAmount,
      commissionPercent,
      commissionAmount,
      status: 'Submitted',
      createdAt: now,
      updatedAt: now,
    };

    this.referrals.unshift(referral);
    void this.save();
    return referral;
  }

  listAllReferrals() {
    return this.referrals;
  }

  updateReferral(id: string, dto: UpdateReferralDto) {
    const referral = this.referrals.find((r) => r.id === id);
    if (!referral) {
      throw new NotFoundException('Partner referral not found.');
    }
    if (dto.dealAmount !== undefined) {
      referral.dealAmount = Math.max(0, Number(dto.dealAmount));
    }
    if (dto.commissionPercent !== undefined) {
      referral.commissionPercent = Math.max(
        0,
        Math.min(50, Number(dto.commissionPercent)),
      );
    }
    referral.commissionAmount = Math.round(
      (referral.dealAmount * referral.commissionPercent) / 100,
    );
    if (dto.status !== undefined) {
      referral.status = dto.status;
    }
    referral.updatedAt = new Date().toISOString();
    void this.save();
    return referral;
  }

  listAllPartnerAccounts(): PartnerProfile[] {
    return Array.from(this.partners.values())
      .map((stored) => this.toProfile(stored))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  approvePartnerAccount(id: string, dto: ApprovePartnerAccountDto): PartnerProfile {
    const stored = Array.from(this.partners.values()).find(
      (item) => item.id === id,
    );
    if (!stored) {
      throw new NotFoundException('Partner account not found.');
    }
    if (dto.approved !== undefined) {
      stored.approved = dto.approved;
    }
    if (dto.commissionPercent !== undefined) {
      stored.commissionPercent = Math.max(
        0,
        Math.min(50, Number(dto.commissionPercent)),
      );
    }
    void this.save();
    return this.toProfile(stored);
  }
}
