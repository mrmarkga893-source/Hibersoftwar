import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { createSeedData } from './portal.seed';
import { WebsiteSyncService } from './website-sync.service';
import {
  DEMO_PASSWORD,
  ROLES,
  type PipelineEntry,
  type PipelineKind,
  type PortalData,
  type PortalState,
  type Role,
  type TeamMember,
  type ViewKey,
} from './portal.types';
import {
  AddCustomerDto,
  AddDevelopedDto,
  AddFeatureDto,
  AddInvoiceDto,
  AddJobDto,
  AddMediaDto,
  AddNavLinkDto,
  AddNewsDto,
  AddNoteDto,
  AddPartnerDto,
  AddProjectDto,
  AddTeamDto,
  ApprovePartnerAccountDto,
  LoginDto,
  MoveProjectDto,
  PublishTextDto,
  SavePersonalNoteDto,
  UpdatePartnerReferralDto,
  UpdatePipelineDto,
  UpdateProjectDto,
} from './portal.dto';

const STAGES = ['Planning', 'Building', 'Testing', 'Delivered'];
const STAGE_PROGRESS = [10, 40, 80, 100];
const PIPELINE_KINDS: PipelineKind[] = ['stu', 'app', 'req'];

const CREATE_TABLE = `
  create table if not exists public.portal_state (
    id integer primary key,
    data jsonb not null,
    updated_at timestamptz not null default now()
  )
`;

@Injectable()
export class PortalService implements OnModuleInit {
  private readonly logger = new Logger(PortalService.name);
  private data: PortalData = createSeedData();
  private readonly revokedTokens = new Set<string>();
  private saveChain: Promise<void> = Promise.resolve();

  constructor(
    private readonly db: DatabaseService,
    private readonly websiteSync: WebsiteSyncService,
  ) {}

  // Load the saved portal data from the shared Postgres database.
  // An empty database starts with the demo data and saves it.
  async onModuleInit(): Promise<void> {
    if (!this.db.connected) return;
    try {
      await this.db.query(CREATE_TABLE);
      const rows = await this.db.query<{ data: PortalData }>(
        'select data from public.portal_state where id = 1',
      );
      if (rows[0]?.data) {
        this.data = rows[0].data;
        let patched = false;
        if (!this.data.notebook || this.data.notebook.length === 0) {
          this.data.notebook = createSeedData().notebook ?? [];
          patched = true;
        }
        if (this.data.team.length <= 2) {
          const seededTeam = createSeedData().team;
          for (const member of seededTeam) {
            if (!this.data.team.some((t) => t.id === member.id)) {
              this.data.team.push(member);
              patched = true;
            }
          }
        }
        const mworku = this.data.team.find(
          (t) =>
            t.id === 't3' || t.name.toLowerCase().includes('mequannent worku'),
        );
        if (mworku) {
          if (mworku.reportsTo === 't1') {
            mworku.reportsTo = undefined;
            patched = true;
          }
          if (mworku.role !== 'Co-Founder') {
            mworku.role = 'Co-Founder';
            patched = true;
          }
          if (!mworku.title.toLowerCase().includes('co-founder')) {
            mworku.title = `Co-Founder & ${mworku.title}`;
            patched = true;
          }
        }
        const defaultPasswords: Record<string, string> = {
          'tibebu@hibretcore.demo':
            process.env.TIBEBU_PASSWORD?.trim() || 'Hibret@Tibebu2026!',
          'mequannt@hibretcore.demo':
            process.env.MEQUANNT_PASSWORD?.trim() || 'Hibret@Mequannt2026!',
          'mworku@hibretcore.demo':
            process.env.MWORKU_PASSWORD?.trim() || 'Hibret@Worku2026!',
        };
        for (const member of this.data.team) {
          const pw = defaultPasswords[member.email.toLowerCase()];
          if (pw && (!member.password || member.password === 'demo123')) {
            member.password = pw;
            patched = true;
          }
        }
        if (patched) {
          await this.writeState(this.data);
        }
      } else {
        await this.writeState(this.data);
      }
      // Ensure website backend stays synchronized on startup (with retries in case it boots slightly later)
      void this.websiteSync.sync(this.data);
      setTimeout(() => void this.websiteSync.sync(this.data), 3000).unref();
      setTimeout(() => void this.websiteSync.sync(this.data), 8000).unref();
    } catch (error) {
      this.logger.error(
        `Could not load portal data. Using demo data. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private async writeState(data: PortalData): Promise<void> {
    if (!this.db.connected) return;
    await this.db.query(
      `insert into public.portal_state (id, data, updated_at)
       values (1, $1::jsonb, now())
       on conflict (id) do update set data = excluded.data, updated_at = now()`,
      [JSON.stringify(data)],
    );
  }

  // Save the full portal state. Saves run one after another so the last
  // change always wins. A save error is logged and keeps the server running.
  private save(): Promise<void> {
    if (!this.db.connected) return Promise.resolve();
    const snapshot = structuredClone(this.data);
    this.saveChain = this.saveChain
      .then(() => this.writeState(snapshot))
      .catch((error: unknown) => {
        this.logger.error(
          `Could not save portal data. ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      });
    return this.saveChain;
  }

  private persist(user: TeamMember): PortalState {
    void this.save();
    return this.stateFor(user);
  }

  // ---------- helpers ----------

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private stamp(): string {
    return new Date().toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private addDays(days: number): string {
    return new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
  }

  private log(kind: ViewKey, text: string): void {
    this.data.log.unshift({ kind, text, at: this.stamp() });
    if (this.data.log.length > 200) this.data.log.length = 200;
  }

  private findTeamByEmail(email: string): TeamMember | undefined {
    const wanted = email.trim().toLowerCase();
    return this.data.team.find((member) => member.email === wanted);
  }

  private sessionSecret(): string {
    return (
      process.env.SESSION_SECRET?.trim() ||
      process.env.INTERNAL_API_KEY?.trim() ||
      'hibret-portal-session-secret'
    );
  }

  private signToken(email: string): string {
    const payload = Buffer.from(
      JSON.stringify({
        email: email.toLowerCase(),
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      }),
    ).toString('base64url');
    const sig = createHmac('sha256', this.sessionSecret())
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  private verifyToken(token: string): string | undefined {
    if (!token || this.revokedTokens.has(token)) return undefined;
    const parts = token.split('.');
    if (parts.length !== 2) return undefined;
    const [payload, sig] = parts;
    const expected = createHmac('sha256', this.sessionSecret())
      .update(payload)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return undefined;
    }
    try {
      const parsed = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8'),
      ) as { email?: string; exp?: number };
      if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) {
        return undefined;
      }
      return parsed.email;
    } catch {
      return undefined;
    }
  }

  private requireUser(authorization?: string): TeamMember {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : '';
    const email = token ? this.verifyToken(token) : undefined;
    const user = email ? this.findTeamByEmail(email) : undefined;

    if (!user) {
      throw new UnauthorizedException('Please sign in again.');
    }
    return user;
  }

  private assert(user: TeamMember, area: ViewKey): void {
    if (!ROLES[user.role].includes(area)) {
      throw new ForbiddenException('Your role cannot open this area.');
    }
  }

  /** Push the published website content, then return the fresh state. */
  private publish(user: TeamMember): PortalState {
    const snapshot = structuredClone(this.data);
    void this.save();
    void this.websiteSync.sync(snapshot);
    return this.stateFor(user);
  }

  private stateFor(user: TeamMember): PortalState {
    const cloned = structuredClone(this.data);
    cloned.team = cloned.team.map(({ password: _pw, ...rest }) => rest);
    const me = user.email.toLowerCase();
    cloned.notebook = (this.data.notebook ?? []).filter(
      (entry) =>
        entry.ownerEmail.toLowerCase() === me ||
        entry.visibility === 'team' ||
        (entry.mentions ?? []).some((m) => m.toLowerCase() === me),
    );
    return {
      user: {
        name: user.name,
        title: user.title,
        role: user.role,
        email: user.email,
      },
      permissions: ROLES[user.role],
      data: cloned,
    };
  }

  private pipelineEntry(kind: string, id: number): PipelineEntry {
    if (!PIPELINE_KINDS.includes(kind as PipelineKind)) {
      throw new NotFoundException('Pipeline not found.');
    }
    const pipeline = this.data.pipelines[kind as PipelineKind];
    const entry = pipeline.entries.find((item) => item.id === id);
    if (!entry) throw new NotFoundException('Record not found.');
    return entry;
  }

  private isPipelineKind(kind: string): kind is PipelineKind {
    return PIPELINE_KINDS.includes(kind as PipelineKind);
  }

  // ---------- auth ----------

  login(dto: LoginDto): { token: string; state: PortalState } {
    const identifier = dto.email.trim().toLowerCase();
    const user = this.data.team.find(
      (member) =>
        member.email.toLowerCase() === identifier ||
        (member.username ?? '').toLowerCase() === identifier,
    );
    const expectedPassword = user?.password || DEMO_PASSWORD;
    if (!user || dto.password !== expectedPassword) {
      throw new UnauthorizedException(
        'Username/email or password is not correct.',
      );
    }

    const token = this.signToken(user.email);
    return { token, state: this.stateFor(user) };
  }

  logout(authorization?: string): { ok: true } {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : '';
    if (token) this.revokedTokens.add(token);
    return { ok: true };
  }

  state(authorization?: string): PortalState {
    return this.stateFor(this.requireUser(authorization));
  }

  // ---------- website content ----------

  publishText(authorization: string | undefined, id: string, dto: PublishTextDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const block = this.data.texts.find((item) => item.id === id);
    if (!block) throw new NotFoundException('Text block not found.');
    block.value = dto.value;
    block.published = `Published ${this.stamp()}`;
    this.log('site', `Published: ${block.title}`);
    return this.publish(user);
  }

  addMedia(authorization: string | undefined, dto: AddMediaDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(dto.dataUrl)) {
      throw new BadRequestException('Choose an image file.');
    }
    this.data.media.unshift({
      id: randomUUID(),
      name: dto.name.trim(),
      src: dto.dataUrl,
      live: false,
    });
    this.log('site', `Image added: ${dto.name.trim()}`);
    return this.publish(user);
  }

  toggleMedia(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = this.data.media.find((media) => media.id === id);
    if (!item) throw new NotFoundException('Image not found.');
    item.live = !item.live;
    this.log('site', `${item.name}${item.live ? ' sent to website' : ' taken off website'}`);
    return this.publish(user);
  }

  removeMedia(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const index = this.data.media.findIndex((media) => media.id === id);
    if (index < 0) throw new NotFoundException('Image not found.');
    const [removed] = this.data.media.splice(index, 1);
    this.log('site', `Image removed: ${removed.name}`);
    return this.publish(user);
  }

  addFeature(authorization: string | undefined, dto: AddFeatureDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    this.data.features.push({
      id: randomUUID(),
      title: dto.title.trim(),
      description: dto.description.trim(),
      website: true,
    });
    this.log('site', `Service added: ${dto.title.trim()}`);
    return this.publish(user);
  }

  toggleFeature(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = this.data.features.find((feature) => feature.id === id);
    if (!item) throw new NotFoundException('Service not found.');
    item.website = !item.website;
    this.log('site', `${item.title}${item.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  removeFeature(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const index = this.data.features.findIndex((feature) => feature.id === id);
    if (index < 0) throw new NotFoundException('Service not found.');
    const [removed] = this.data.features.splice(index, 1);
    this.log('site', `${removed.title} removed`);
    return this.publish(user);
  }

  addNavLink(authorization: string | undefined, dto: AddNavLinkDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = (this.data.navLinks ??= []);
    list.push({
      id: randomUUID(),
      label: dto.label.trim(),
      href: dto.href.trim(),
      website: true,
    });
    this.log('site', `Nav link added: ${dto.label.trim()}`);
    return this.publish(user);
  }

  toggleNavLink(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = (this.data.navLinks ?? []).find((link) => link.id === id);
    if (!item) throw new NotFoundException('Navigation link not found.');
    item.website = !item.website;
    this.log('site', `${item.label}${item.website ? ' shown in header' : ' hidden from header'}`);
    return this.publish(user);
  }

  updateNavLink(
    authorization: string | undefined,
    id: string,
    dto: AddNavLinkDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = (this.data.navLinks ?? []).find((link) => link.id === id);
    if (!item) throw new NotFoundException('Navigation link not found.');
    item.label = dto.label.trim();
    item.href = dto.href.trim();
    this.log('site', `Nav link updated: ${item.label}`);
    return this.publish(user);
  }

  removeNavLink(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = this.data.navLinks ?? [];
    const index = list.findIndex((link) => link.id === id);
    if (index < 0) throw new NotFoundException('Navigation link not found.');
    const [removed] = list.splice(index, 1);
    this.log('site', `Nav link removed: ${removed.label}`);
    return this.publish(user);
  }

  addDeveloped(authorization: string | undefined, dto: AddDevelopedDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = (this.data.developed ??= []);
    const highlights = (dto.highlightsText ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const stack = (dto.stackText ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    list.push({
      id: randomUUID(),
      badge: dto.badge.trim(),
      title: dto.title.trim(),
      subtitle: dto.subtitle.trim(),
      icon: dto.icon?.trim() || 'Package',
      accent: dto.accent?.trim() || '#2f5bff',
      image: dto.image?.trim() || '',
      demoUrl: dto.demoUrl?.trim() || '',
      highlights,
      stack,
      categoryFilter: dto.categoryFilter?.trim() || 'All',
      website: true,
    });
    this.log('site', `Developed system added: ${dto.title.trim()}`);
    return this.publish(user);
  }

  toggleDeveloped(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = (this.data.developed ?? []).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('Developed system not found.');
    item.website = !item.website;
    this.log('site', `${item.title}${item.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  removeDeveloped(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = this.data.developed ?? [];
    const index = list.findIndex((entry) => entry.id === id);
    if (index < 0) throw new NotFoundException('Developed system not found.');
    const [removed] = list.splice(index, 1);
    this.log('site', `Developed system removed: ${removed.title}`);
    return this.publish(user);
  }

  addPartner(authorization: string | undefined, dto: AddPartnerDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = (this.data.partners ??= []);
    const highlights = (dto.highlightsText ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    list.push({
      id: randomUUID(),
      name: dto.name.trim(),
      category: dto.category.trim(),
      description: dto.description.trim(),
      icon: dto.icon?.trim() || 'Building2',
      highlights,
      website: true,
    });
    this.log('site', `Partner added: ${dto.name.trim()}`);
    return this.publish(user);
  }

  togglePartner(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const item = (this.data.partners ?? []).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('Partner not found.');
    item.website = !item.website;
    this.log('site', `${item.name}${item.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  updatePartner(
    authorization: string | undefined,
    id: string,
    dto: AddPartnerDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const item = (this.data.partners ?? []).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('Partner not found.');
    item.name = dto.name.trim();
    item.category = dto.category.trim();
    item.description = dto.description.trim();
    item.icon = dto.icon?.trim() || item.icon;
    if (dto.highlightsText !== undefined) {
      item.highlights = dto.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    }
    this.log('site', `Partner updated: ${item.name}`);
    return this.publish(user);
  }

  removePartner(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const list = this.data.partners ?? [];
    const index = list.findIndex((entry) => entry.id === id);
    if (index < 0) throw new NotFoundException('Partner not found.');
    const [removed] = list.splice(index, 1);
    this.log('site', `Partner removed: ${removed.name}`);
    return this.publish(user);
  }

  private async readPartnerStateFromDb(): Promise<{
    partners?: Record<string, unknown>[];
    proposals?: unknown[];
    referrals?: unknown[];
  } | null> {
    if (!this.db.connected) return null;
    try {
      const rows = await this.db.query<{
        data: {
          partners?: Record<string, unknown>[];
          proposals?: unknown[];
          referrals?: unknown[];
        };
      }>('select data from public.partner_state where id = 1');
      return rows[0]?.data ?? null;
    } catch {
      return null;
    }
  }

  async getPartnerProposals(authorization: string | undefined) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const list = await this.websiteSync.fetchPartnerProposals();
    if (list.length > 0) return list;
    const dbState = await this.readPartnerStateFromDb();
    return dbState?.proposals ?? list;
  }

  async getPartnerReferrals(authorization: string | undefined) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const list = await this.websiteSync.fetchPartnerReferrals();
    if (list.length > 0) return list;
    const dbState = await this.readPartnerStateFromDb();
    return dbState?.referrals ?? list;
  }

  async updatePartnerReferral(
    authorization: string | undefined,
    id: string,
    dto: UpdatePartnerReferralDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const updated = await this.websiteSync.updatePartnerReferral(id, dto);
    this.log('prt', `Partner referral commission updated`);
    void this.save();
    return updated;
  }

  async getPartnerAccounts(authorization: string | undefined) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const list = await this.websiteSync.fetchPartnerAccounts();
    if (list.length > 0) return list;
    const dbState = await this.readPartnerStateFromDb();
    return (dbState?.partners ?? []).map((p) => {
      const { passwordHash: _ignored, ...rest } = p;
      return rest;
    });
  }

  async approvePartnerAccount(
    authorization: string | undefined,
    id: string,
    dto: ApprovePartnerAccountDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    const updated = await this.websiteSync.approvePartnerAccount(id, dto);
    this.log(
      'prt',
      `Partner account ${dto.approved ? 'approved' : 'updated'} (${dto.commissionPercent ?? 10}% commission)`,
    );
    void this.save();
    return updated;
  }

  async reviewPartnerProposal(
    authorization: string | undefined,
    id: string,
    status: 'Approved' | 'Changes Requested' | 'Under Review',
    reviewNote?: string,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const updated = await this.websiteSync.reviewPartnerProposal(
      id,
      status,
      reviewNote,
    );
    this.log('site', `Partner proposal ${status.toLowerCase()}`);
    await this.save();
    return updated;
  }

  async sendPartnerChatMessage(
    authorization: string | undefined,
    id: string,
    text: string,
    attachments?: { name: string; mimeType: string; size: number; dataUrl: string }[],
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prt');
    return this.websiteSync.sendPartnerChatMessage(
      id,
      user.name,
      text,
      attachments,
    );
  }

  addNews(authorization: string | undefined, dto: AddNewsDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'news');
    const list = (this.data.whatsNew ??= []);
    list.unshift({
      id: randomUUID(),
      title: dto.title.trim(),
      category: dto.category.trim(),
      summary: dto.summary.trim(),
      image: dto.image?.trim() || '',
      linkUrl: dto.linkUrl?.trim() || '',
      date: this.stamp(),
      website: true,
    });
    this.log('news', `Posted What's New: ${dto.title.trim()}`);
    return this.publish(user);
  }

  toggleNews(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'news');
    const item = (this.data.whatsNew ?? []).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('News item not found.');
    item.website = !item.website;
    this.log('news', `${item.title}${item.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  removeNews(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'news');
    const list = this.data.whatsNew ?? [];
    const index = list.findIndex((entry) => entry.id === id);
    if (index < 0) throw new NotFoundException('News item not found.');
    const [removed] = list.splice(index, 1);
    this.log('news', `Removed What's New: ${removed.title}`);
    return this.publish(user);
  }

  addJob(authorization: string | undefined, dto: AddJobDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'app');
    const list = (this.data.jobs ??= []);
    list.unshift({
      id: randomUUID(),
      title: dto.title.trim(),
      department: dto.department.trim(),
      type: dto.type.trim(),
      location: dto.location.trim(),
      description: dto.description.trim(),
      website: true,
    });
    this.log('app', `Posted job: ${dto.title.trim()}`);
    return this.publish(user);
  }

  toggleJob(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'app');
    const item = (this.data.jobs ?? []).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('Job not found.');
    item.website = !item.website;
    this.log('app', `${item.title}${item.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  removeJob(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'app');
    const list = this.data.jobs ?? [];
    const index = list.findIndex((entry) => entry.id === id);
    if (index < 0) throw new NotFoundException('Job not found.');
    const [removed] = list.splice(index, 1);
    this.log('app', `Removed job: ${removed.title}`);
    return this.publish(user);
  }

  // ---------- team ----------

  addTeam(authorization: string | undefined, dto: AddTeamDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'team');
    const email = dto.email.trim().toLowerCase();
    const username = dto.username?.trim().toLowerCase() || '';
    if (this.findTeamByEmail(email)) {
      throw new ConflictException('That email is already in the team.');
    }
    if (
      username &&
      this.data.team.some(
        (m) => (m.username ?? '').toLowerCase() === username,
      )
    ) {
      throw new ConflictException('That username is already taken.');
    }
    this.data.team.push({
      id: randomUUID(),
      name: dto.name.trim(),
      title: dto.title.trim(),
      role: dto.role as Role,
      email,
      username: username || undefined,
      password: dto.password?.trim() || DEMO_PASSWORD,
      reportsTo: dto.reportsTo?.trim() || undefined,
      phone: dto.phone?.trim() || '',
      department: dto.department?.trim() || '',
      bio: dto.bio?.trim() || '',
      photo: dto.photo?.trim() || '',
      website: true,
    });
    this.log('team', `${dto.name.trim()} added as ${dto.role}`);
    return this.publish(user);
  }

  updateTeam(authorization: string | undefined, id: string, dto: AddTeamDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'team');
    const target = this.data.team.find((member) => member.id === id);
    if (!target) throw new NotFoundException('Team member not found.');

    const email = dto.email.trim().toLowerCase();
    const username = dto.username?.trim().toLowerCase() || '';
    const existing = this.findTeamByEmail(email);
    if (existing && existing.id !== id) {
      throw new ConflictException('That email is already in the team.');
    }
    if (
      username &&
      this.data.team.some(
        (m) => m.id !== id && (m.username ?? '').toLowerCase() === username,
      )
    ) {
      throw new ConflictException('That username is already taken.');
    }

    target.name = dto.name.trim();
    target.title = dto.title.trim();
    target.email = email;
    target.role = dto.role as Role;
    if (dto.username !== undefined) target.username = username || undefined;
    if (dto.password?.trim()) target.password = dto.password.trim();
    if (dto.reportsTo !== undefined) {
      target.reportsTo = dto.reportsTo.trim() || undefined;
    }
    target.phone = dto.phone?.trim() ?? target.phone ?? '';
    target.department = dto.department?.trim() ?? target.department ?? '';
    target.bio = dto.bio?.trim() ?? target.bio ?? '';
    if (dto.photo) {
      target.photo = dto.photo.trim();
    }

    if (user.email === target.email) {
      user.name = target.name;
      user.role = target.role;
    }

    this.log('team', `${target.name} updated`);
    return this.publish(user);
  }

  removeTeam(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'team');
    const target = this.data.team.find((member) => member.id === id);
    if (!target) throw new NotFoundException('Team member not found.');
    if (target.email === user.email) {
      throw new BadRequestException('You cannot remove yourself.');
    }
    this.data.team = this.data.team.filter((member) => member.id !== id);
    if (this.data.team.length === 0) {
      throw new BadRequestException('Keep at least one team member.');
    }
    this.log('team', `${target.name} removed from the team`);
    return this.publish(user);
  }

  toggleTeamWebsite(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'site');
    const member = this.data.team.find((item) => item.id === id);
    if (!member) throw new NotFoundException('Team member not found.');
    member.website = !member.website;
    this.log('site', `${member.name}${member.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  // ---------- pipelines ----------

  updatePipeline(
    authorization: string | undefined,
    kind: string,
    id: number,
    dto: UpdatePipelineDto,
  ) {
    const user = this.requireUser(authorization);
    if (!this.isPipelineKind(kind)) throw new NotFoundException('Pipeline not found.');
    this.assert(user, kind);
    const entry = this.pipelineEntry(kind, id);

    if (dto.status !== undefined) {
      const pipeline = this.data.pipelines[kind];
      if (!pipeline.statuses.includes(dto.status)) {
        throw new BadRequestException('Unknown status.');
      }
      this.log(kind, `${entry.name}: ${entry.status} to ${dto.status}`);
      entry.status = dto.status;
    }

    if (dto.owner !== undefined) {
      const owner = dto.owner.trim();
      if (owner && !this.data.team.some((member) => member.name === owner)) {
        throw new BadRequestException('Owner must be a team member.');
      }
      this.log(kind, `${entry.name} assigned to ${owner || 'nobody'}`);
      entry.owner = owner;
    }

    return this.persist(user);
  }

  addNote(
    authorization: string | undefined,
    kind: string,
    id: number,
    dto: AddNoteDto,
  ) {
    const user = this.requireUser(authorization);
    if (!this.isPipelineKind(kind)) throw new NotFoundException('Pipeline not found.');
    this.assert(user, kind);
    const entry = this.pipelineEntry(kind, id);
    entry.notes.push({ text: dto.text.trim(), by: user.name, at: this.stamp() });
    this.log(kind, `Note added for ${entry.name}`);
    return this.persist(user);
  }

  convertRequest(authorization: string | undefined, id: number) {
    const user = this.requireUser(authorization);
    this.assert(user, 'req');
    const entry = this.pipelineEntry('req', id);
    if (entry.status !== 'Won') {
      throw new BadRequestException('Only a won request can become a project.');
    }
    if (entry.converted) {
      throw new ConflictException('Customer and project already exist.');
    }

    if (!this.data.customers.some((customer) => customer.name === entry.name)) {
      this.data.customers.push({
        id: randomUUID(),
        name: entry.name,
        sector: 'To confirm',
        contact: (entry.fields.Contact ?? '').replace('Contact: ', ''),
        status: 'Active',
        website: false,
      });
    }

    this.data.counters.project += 1;
    this.data.projects.push({
      id: this.data.counters.project,
      name: entry.fields.Need || `Project for ${entry.name}`,
      customer: entry.name,
      stage: 'Planning',
      progress: 10,
      due: this.addDays(60),
      owner: entry.owner,
      budget: 0,
    });
    entry.converted = true;
    this.log('prj', `Project started for ${entry.name}`);
    return this.persist(user);
  }

  // ---------- customers ----------

  addCustomer(authorization: string | undefined, dto: AddCustomerDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'cus');
    this.data.customers.push({
      id: randomUUID(),
      name: dto.name.trim(),
      sector: dto.sector.trim(),
      contact: dto.contact.trim(),
      status: 'Prospect',
      website: false,
    });
    this.log('cus', `${dto.name.trim()} added as a customer`);
    return this.publish(user);
  }

  toggleCustomerWebsite(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'cus');
    const customer = this.data.customers.find((item) => item.id === id);
    if (!customer) throw new NotFoundException('Customer not found.');
    customer.website = !customer.website;
    this.log('site', `${customer.name}${customer.website ? ' shown on website' : ' hidden from website'}`);
    return this.publish(user);
  }

  removeCustomer(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'cus');
    const index = this.data.customers.findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundException('Customer not found.');
    const [removed] = this.data.customers.splice(index, 1);
    this.log('cus', `${removed.name} removed`);
    return this.publish(user);
  }

  // ---------- projects ----------

  addProject(authorization: string | undefined, dto: AddProjectDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prj');
    if (!this.data.customers.some((customer) => customer.name === dto.customer)) {
      throw new BadRequestException('Add a customer first.');
    }
    const stageIdx = dto.stage ? STAGES.indexOf(dto.stage) : 0;
    const resolvedStage = stageIdx >= 0 ? STAGES[stageIdx] : 'Planning';
    const resolvedProgress = stageIdx >= 0 ? STAGE_PROGRESS[stageIdx] : 10;
    this.data.counters.project += 1;
    this.data.projects.push({
      id: this.data.counters.project,
      name: dto.name.trim(),
      customer: dto.customer,
      stage: resolvedStage,
      progress: resolvedProgress,
      due: dto.due,
      owner: dto.owner?.trim() ?? '',
      budget: dto.budget ?? 0,
      priority: dto.priority?.trim() || 'Standard',
      contactPerson: dto.contactPerson?.trim() ?? '',
      contactPhone: dto.contactPhone?.trim() ?? '',
      contactEmail: dto.contactEmail?.trim() ?? '',
      businessType: dto.businessType?.trim() ?? '',
      requirements: dto.requirements?.trim() ?? '',
      designNotes: dto.designNotes?.trim() ?? '',
      techStack: dto.techStack?.trim() ?? '',
      deliveredDate: dto.deliveredDate?.trim() ?? '',
      paymentMethod: dto.paymentMethod?.trim() || '50% Deposit + 50% On Delivery (Bank Transfer / Telebirr)',
      onlineAgreementConfirmed: Boolean(dto.onlineAgreementConfirmed),
      customerSignatureName: dto.customerSignatureName?.trim() ?? '',
      checklist: dto.checklist?.map((item) => ({
        label: item.label.trim(),
        checked: Boolean(item.checked),
      })),
    });
    this.log('prj', `Project registered: ${dto.name.trim()}`);
    return this.persist(user);
  }

  updateProject(
    authorization: string | undefined,
    id: number,
    dto: UpdateProjectDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prj');
    const project = this.data.projects.find((item) => item.id === id);
    if (!project) throw new NotFoundException('Project not found.');
    if (dto.name !== undefined) project.name = dto.name.trim();
    if (dto.customer !== undefined) project.customer = dto.customer.trim();
    if (dto.owner !== undefined) project.owner = dto.owner.trim();
    if (dto.due !== undefined) project.due = dto.due;
    if (dto.budget !== undefined) project.budget = dto.budget;
    if (dto.stage !== undefined && STAGES.includes(dto.stage)) {
      project.stage = dto.stage;
      if (dto.progress === undefined) {
        const idx = STAGES.indexOf(dto.stage);
        if (idx >= 0) project.progress = STAGE_PROGRESS[idx];
      }
    }
    if (dto.progress !== undefined) {
      project.progress = Math.max(0, Math.min(100, dto.progress));
    }
    if (dto.priority !== undefined) project.priority = dto.priority.trim();
    if (dto.contactPerson !== undefined)
      project.contactPerson = dto.contactPerson.trim();
    if (dto.contactPhone !== undefined)
      project.contactPhone = dto.contactPhone.trim();
    if (dto.contactEmail !== undefined)
      project.contactEmail = dto.contactEmail.trim();
    if (dto.businessType !== undefined)
      project.businessType = dto.businessType.trim();
    if (dto.requirements !== undefined)
      project.requirements = dto.requirements.trim();
    if (dto.designNotes !== undefined)
      project.designNotes = dto.designNotes.trim();
    if (dto.techStack !== undefined) project.techStack = dto.techStack.trim();
    if (dto.deliveredDate !== undefined)
      project.deliveredDate = dto.deliveredDate.trim();
    if (dto.paymentMethod !== undefined)
      project.paymentMethod = dto.paymentMethod.trim();
    if (dto.onlineAgreementConfirmed !== undefined)
      project.onlineAgreementConfirmed = Boolean(dto.onlineAgreementConfirmed);
    if (dto.customerSignatureName !== undefined)
      project.customerSignatureName = dto.customerSignatureName.trim();
    if (dto.checklist !== undefined) {
      project.checklist = dto.checklist.map((item) => ({
        label: item.label.trim(),
        checked: Boolean(item.checked),
      }));
    }
    this.log('prj', `Project updated: ${project.name}`);
    return this.persist(user);
  }

  moveProject(authorization: string | undefined, id: number, dto: MoveProjectDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'prj');
    const project = this.data.projects.find((item) => item.id === id);
    if (!project) throw new NotFoundException('Project not found.');
    const index = STAGES.indexOf(project.stage);
    const next = index + dto.direction;
    if (index < 0 || next < 0 || next >= STAGES.length) {
      throw new BadRequestException('The project cannot move further.');
    }
    project.stage = STAGES[next];
    project.progress =
      dto.direction > 0
        ? Math.max(project.progress, STAGE_PROGRESS[next])
        : Math.min(project.progress, STAGE_PROGRESS[next]);
    this.log('prj', `${project.name} moved to ${project.stage}`);
    return this.persist(user);
  }

  // ---------- invoices ----------

  addInvoice(authorization: string | undefined, dto: AddInvoiceDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'pay');
    if (!this.data.customers.some((customer) => customer.name === dto.customer)) {
      throw new BadRequestException('Add a customer first.');
    }
    this.data.counters.invoice += 1;
    const number = `INV-${100 + this.data.counters.invoice}`;
    this.data.invoices.push({
      id: this.data.counters.invoice,
      number,
      customer: dto.customer,
      description: dto.description.trim(),
      amount: dto.amount,
      due: dto.due,
      paid: false,
    });
    this.log('pay', `${number} created for ${dto.customer}`);
    return this.persist(user);
  }

  updateInvoice(
    authorization: string | undefined,
    id: number,
    dto: AddInvoiceDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'pay');
    const invoice = this.data.invoices.find((item) => item.id === id);
    if (!invoice) throw new NotFoundException('Invoice not found.');
    if (invoice.paid) {
      throw new BadRequestException('Paid invoices cannot be edited.');
    }
    invoice.customer = dto.customer.trim();
    invoice.description = dto.description.trim();
    invoice.amount = dto.amount;
    invoice.due = dto.due;
    this.log('pay', `${invoice.number} updated`);
    return this.persist(user);
  }

  payInvoice(authorization: string | undefined, id: number) {
    const user = this.requireUser(authorization);
    this.assert(user, 'pay');
    const invoice = this.data.invoices.find((item) => item.id === id);
    if (!invoice) throw new NotFoundException('Invoice not found.');
    if (invoice.paid) throw new ConflictException('This invoice is already paid.');
    invoice.paid = true;
    this.log('pay', `${invoice.number} paid by ${invoice.customer}`);
    return this.persist(user);
  }

  remindInvoice(authorization: string | undefined, id: number) {
    const user = this.requireUser(authorization);
    this.assert(user, 'pay');
    const invoice = this.data.invoices.find((item) => item.id === id);
    if (!invoice) throw new NotFoundException('Invoice not found.');
    const overdue = !invoice.paid && invoice.due < this.today();
    if (!overdue) throw new BadRequestException('Only overdue invoices need a reminder.');
    this.log('pay', `Reminder prepared for ${invoice.customer} (${invoice.number})`);
    return this.persist(user);
  }

  // Personal Private Notebook (strictly scoped to signed-in user's email)
  addPersonalNote(authorization: string | undefined, dto: SavePersonalNoteDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'notes');
    const now = new Date().toISOString();
    const list = (this.data.notebook ??= []);
    list.unshift({
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ownerEmail: user.email.toLowerCase(),
      ownerName: user.name,
      title: dto.title.trim(),
      content: dto.content?.trim() ?? '',
      planType: dto.planType ?? 'Daily',
      source: dto.source?.trim() || '',
      keyTakeaway: dto.keyTakeaway?.trim() || '',
      visibility: dto.visibility ?? 'private',
      mentions: (dto.mentions ?? []).map((m) => m.trim().toLowerCase()).filter(Boolean),
      comments: dto.comments ?? [],
      targetDate: dto.targetDate ?? this.today(),
      priority: dto.priority ?? 'Normal',
      color: dto.color ?? 'blue',
      tasks: (dto.tasks ?? []).map((t) => ({
        label: t.label.trim(),
        done: Boolean(t.done),
      })),
      pinned: Boolean(dto.pinned),
      createdAt: now,
      updatedAt: now,
    });
    return this.persist(user);
  }

  updatePersonalNote(
    authorization: string | undefined,
    id: string,
    dto: SavePersonalNoteDto,
  ) {
    const user = this.requireUser(authorization);
    this.assert(user, 'notes');
    const me = user.email.toLowerCase();
    const entry = (this.data.notebook ?? []).find(
      (item) =>
        item.id === id &&
        (item.ownerEmail.toLowerCase() === me ||
          item.visibility === 'team' ||
          (item.mentions ?? []).some((m) => m.toLowerCase() === me)),
    );
    if (!entry) throw new NotFoundException('Notebook entry not found.');
    entry.title = dto.title.trim();
    if (dto.content !== undefined) entry.content = dto.content.trim();
    if (dto.planType !== undefined) entry.planType = dto.planType;
    if (dto.source !== undefined) entry.source = dto.source.trim();
    if (dto.keyTakeaway !== undefined) entry.keyTakeaway = dto.keyTakeaway.trim();
    if (dto.visibility !== undefined) entry.visibility = dto.visibility;
    if (dto.mentions !== undefined) {
      entry.mentions = dto.mentions.map((m) => m.trim().toLowerCase()).filter(Boolean);
    }
    if (dto.comments !== undefined) {
      entry.comments = dto.comments;
    }
    if (dto.targetDate !== undefined) entry.targetDate = dto.targetDate;
    if (dto.priority !== undefined) entry.priority = dto.priority;
    if (dto.color !== undefined) entry.color = dto.color;
    if (dto.tasks !== undefined) {
      entry.tasks = dto.tasks.map((t) => ({
        label: t.label.trim(),
        done: Boolean(t.done),
      }));
    }
    if (dto.pinned !== undefined) entry.pinned = dto.pinned;
    entry.updatedAt = new Date().toISOString();
    return this.persist(user);
  }

  removePersonalNote(authorization: string | undefined, id: string) {
    const user = this.requireUser(authorization);
    this.assert(user, 'notes');
    const list = this.data.notebook ?? [];
    const index = list.findIndex(
      (item) =>
        item.id === id &&
        item.ownerEmail.toLowerCase() === user.email.toLowerCase(),
    );
    if (index < 0) throw new NotFoundException('Notebook entry not found.');
    list.splice(index, 1);
    return this.persist(user);
  }

  addExampleNotes(authorization: string | undefined) {
    const user = this.requireUser(authorization);
    this.assert(user, 'notes');
    const now = new Date().toISOString();
    const today = this.today();
    const list = (this.data.notebook ??= []);
    const samples: Array<{
      title: string;
      content: string;
      planType: 'Daily' | 'Weekly' | 'Idea / Memo';
      priority: 'Normal' | 'High';
      color: 'blue' | 'emerald' | 'purple';
      pinned: boolean;
      tasks: { label: string; done: boolean }[];
    }> = [
      {
        title: 'Daily Focus & Client Follow-Up',
        content: 'Key priorities for today across projects and customer calls.',
        planType: 'Daily',
        priority: 'High',
        color: 'blue',
        pinned: true,
        tasks: [
          { label: 'Review active projects & deadlines', done: true },
          { label: 'Follow up with client on requirements', done: false },
          { label: 'Check portal notifications & partner chat', done: false },
        ],
      },
      {
        title: 'Weekly Team Activity & Delivery Plan',
        content: 'Weekly milestones for software delivery and training.',
        planType: 'Weekly',
        priority: 'Normal',
        color: 'emerald',
        pinned: false,
        tasks: [
          { label: 'Monday team alignment & task assignment', done: true },
          { label: 'Wednesday mid-week testing & review', done: false },
          { label: 'Friday client demo & invoice follow-up', done: false },
        ],
      },
      {
        title: 'Idea: Connected Business Suite Demo',
        content: 'Showcase Inventory + Cargo + E-commerce working together.',
        planType: 'Idea / Memo',
        priority: 'Normal',
        color: 'purple',
        pinned: false,
        tasks: [
          { label: 'Prepare 3-minute live demo flow', done: false },
          { label: 'Share proposal sheet with 2 prospects', done: false },
        ],
      },
    ];

    for (const s of samples.reverse()) {
      list.unshift({
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ownerEmail: user.email.toLowerCase(),
        ownerName: user.name,
        title: s.title,
        content: s.content,
        planType: s.planType,
        targetDate: today,
        priority: s.priority,
        color: s.color,
        tasks: s.tasks,
        pinned: s.pinned,
        createdAt: now,
        updatedAt: now,
      });
    }

    return this.persist(user);
  }
}
