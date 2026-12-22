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
import { randomUUID } from 'node:crypto';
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
  AddFeatureDto,
  AddInvoiceDto,
  AddMediaDto,
  AddNoteDto,
  AddProjectDto,
  AddTeamDto,
  LoginDto,
  MoveProjectDto,
  PublishTextDto,
  UpdatePipelineDto,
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
  private readonly sessions = new Map<string, string>();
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
      } else {
        await this.writeState(this.data);
      }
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

  private async persist(user: TeamMember): Promise<PortalState> {
    await this.save();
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

  private requireUser(authorization?: string): TeamMember {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : '';
    const email = token ? this.sessions.get(token) : undefined;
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
  private async publish(user: TeamMember): Promise<PortalState> {
    await this.save();
    await this.websiteSync.sync(this.data);
    return this.stateFor(user);
  }

  private stateFor(user: TeamMember): PortalState {
    return {
      user: {
        name: user.name,
        title: user.title,
        role: user.role,
        email: user.email,
      },
      permissions: ROLES[user.role],
      data: structuredClone(this.data),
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
    const user = this.findTeamByEmail(dto.email);
    if (!user || dto.password !== DEMO_PASSWORD) {
      throw new UnauthorizedException(
        'Email or password is not correct. Pick a demo role below.',
      );
    }

    const token = randomUUID();
    this.sessions.set(token, user.email);
    return { token, state: this.stateFor(user) };
  }

  logout(authorization?: string): { ok: true } {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : '';
    if (token) this.sessions.delete(token);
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

  // ---------- team ----------

  addTeam(authorization: string | undefined, dto: AddTeamDto) {
    const user = this.requireUser(authorization);
    this.assert(user, 'team');
    const email = dto.email.trim().toLowerCase();
    if (this.findTeamByEmail(email)) {
      throw new ConflictException('That email is already in the team.');
    }
    this.data.team.push({
      id: randomUUID(),
      name: dto.name.trim(),
      title: dto.title.trim(),
      role: dto.role as Role,
      email,
      website: true,
    });
    this.log('team', `${dto.name.trim()} added as ${dto.role}`);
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
    this.data.counters.project += 1;
    this.data.projects.push({
      id: this.data.counters.project,
      name: dto.name.trim(),
      customer: dto.customer,
      stage: 'Planning',
      progress: 10,
      due: dto.due,
      owner: dto.owner?.trim() ?? '',
      budget: dto.budget ?? 0,
    });
    this.log('prj', `Project added: ${dto.name.trim()}`);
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
}
