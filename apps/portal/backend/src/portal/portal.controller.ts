import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { PortalService } from './portal.service';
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
  ReviewPartnerProposalDto,
  SavePersonalNoteDto,
  SendPartnerChatDto,
  UpdatePartnerReferralDto,
  UpdatePipelineDto,
  UpdateProjectDto,
} from './portal.dto';

@Controller('portal')
export class PortalController {
  constructor(private readonly portal: PortalService) {}

  // Auth
  @Post('auth/login')
  login(@Body() dto: LoginDto) {
    return this.portal.login(dto);
  }

  @Post('auth/logout')
  logout(@Headers('authorization') authorization?: string) {
    return this.portal.logout(authorization);
  }

  @Get('state')
  state(@Headers('authorization') authorization?: string) {
    return this.portal.state(authorization);
  }

  // Website content
  @Post('site/texts/:id/publish')
  publishText(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: PublishTextDto,
  ) {
    return this.portal.publishText(authorization, id, dto);
  }

  @Post('site/media')
  addMedia(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddMediaDto,
  ) {
    return this.portal.addMedia(authorization, dto);
  }

  @Post('site/media/:id/toggle')
  toggleMedia(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleMedia(authorization, id);
  }

  @Post('site/media/:id/remove')
  removeMedia(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeMedia(authorization, id);
  }

  @Post('site/features')
  addFeature(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddFeatureDto,
  ) {
    return this.portal.addFeature(authorization, dto);
  }

  @Post('site/features/:id/toggle')
  toggleFeature(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleFeature(authorization, id);
  }

  @Post('site/features/:id/remove')
  removeFeature(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeFeature(authorization, id);
  }

  @Post('site/nav-links')
  addNavLink(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddNavLinkDto,
  ) {
    return this.portal.addNavLink(authorization, dto);
  }

  @Post('site/nav-links/:id/toggle')
  toggleNavLink(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleNavLink(authorization, id);
  }

  @Post('site/nav-links/:id/update')
  updateNavLink(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: AddNavLinkDto,
  ) {
    return this.portal.updateNavLink(authorization, id, dto);
  }

  @Post('site/nav-links/:id/remove')
  removeNavLink(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeNavLink(authorization, id);
  }

  @Post('site/developed')
  addDeveloped(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddDevelopedDto,
  ) {
    return this.portal.addDeveloped(authorization, dto);
  }

  @Post('site/developed/:id/toggle')
  toggleDeveloped(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleDeveloped(authorization, id);
  }

  @Post('site/developed/:id/remove')
  removeDeveloped(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeDeveloped(authorization, id);
  }

  @Post('site/partners')
  addPartner(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddPartnerDto,
  ) {
    return this.portal.addPartner(authorization, dto);
  }

  @Post('site/partners/:id/toggle')
  togglePartner(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.togglePartner(authorization, id);
  }

  @Post('site/partners/:id/update')
  updatePartner(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: AddPartnerDto,
  ) {
    return this.portal.updatePartner(authorization, id, dto);
  }

  @Post('site/partners/:id/remove')
  removePartner(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removePartner(authorization, id);
  }

  @Get('site/partner-proposals')
  getPartnerProposals(@Headers('authorization') authorization?: string) {
    return this.portal.getPartnerProposals(authorization);
  }

  @Post('site/partner-proposals/:id/review')
  reviewPartnerProposal(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() body: ReviewPartnerProposalDto,
  ) {
    return this.portal.reviewPartnerProposal(
      authorization,
      id,
      body.status,
      body.reviewNote,
    );
  }

  @Post('site/partner-proposals/:id/messages')
  sendPartnerChatMessage(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() body: SendPartnerChatDto,
  ) {
    return this.portal.sendPartnerChatMessage(
      authorization,
      id,
      body.text ?? '',
      body.attachments,
    );
  }

  @Get('site/partner-referrals')
  getPartnerReferrals(@Headers('authorization') authorization?: string) {
    return this.portal.getPartnerReferrals(authorization);
  }

  @Post('site/partner-referrals/:id/update')
  updatePartnerReferral(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdatePartnerReferralDto,
  ) {
    return this.portal.updatePartnerReferral(authorization, id, dto);
  }

  @Get('site/partner-accounts')
  getPartnerAccounts(@Headers('authorization') authorization?: string) {
    return this.portal.getPartnerAccounts(authorization);
  }

  @Post('site/partner-accounts/:id/approve')
  approvePartnerAccount(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: ApprovePartnerAccountDto,
  ) {
    return this.portal.approvePartnerAccount(authorization, id, dto);
  }

  @Post('site/news')
  addNews(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddNewsDto,
  ) {
    return this.portal.addNews(authorization, dto);
  }

  @Post('site/news/:id/toggle')
  toggleNews(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleNews(authorization, id);
  }

  @Post('site/news/:id/remove')
  removeNews(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeNews(authorization, id);
  }

  @Post('site/jobs')
  addJob(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddJobDto,
  ) {
    return this.portal.addJob(authorization, dto);
  }

  @Post('site/jobs/:id/toggle')
  toggleJob(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleJob(authorization, id);
  }

  @Post('site/jobs/:id/remove')
  removeJob(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeJob(authorization, id);
  }

  // Team
  @Post('team')
  addTeam(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddTeamDto,
  ) {
    return this.portal.addTeam(authorization, dto);
  }

  @Post('team/:id/update')
  updateTeam(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: AddTeamDto,
  ) {
    return this.portal.updateTeam(authorization, id, dto);
  }

  @Post('team/:id/remove')
  removeTeam(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeTeam(authorization, id);
  }

  @Post('team/:id/website')
  toggleTeamWebsite(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleTeamWebsite(authorization, id);
  }

  // Pipelines
  @Post('pipelines/:kind/:id/update')
  updatePipeline(
    @Headers('authorization') authorization: string | undefined,
    @Param('kind') kind: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePipelineDto,
  ) {
    return this.portal.updatePipeline(authorization, kind, id, dto);
  }

  @Post('pipelines/:kind/:id/notes')
  addNote(
    @Headers('authorization') authorization: string | undefined,
    @Param('kind') kind: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddNoteDto,
  ) {
    return this.portal.addNote(authorization, kind, id, dto);
  }

  @Post('pipelines/req/:id/convert')
  convertRequest(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.portal.convertRequest(authorization, id);
  }

  // Customers
  @Post('customers')
  addCustomer(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddCustomerDto,
  ) {
    return this.portal.addCustomer(authorization, dto);
  }

  @Post('customers/:id/website')
  toggleCustomerWebsite(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.toggleCustomerWebsite(authorization, id);
  }

  @Post('customers/:id/remove')
  removeCustomer(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removeCustomer(authorization, id);
  }

  // Projects
  @Post('projects')
  addProject(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddProjectDto,
  ) {
    return this.portal.addProject(authorization, dto);
  }

  @Patch('projects/:id')
  updateProject(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.portal.updateProject(authorization, id, dto);
  }

  @Post('projects/:id/move')
  moveProject(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MoveProjectDto,
  ) {
    return this.portal.moveProject(authorization, id, dto);
  }

  // Invoices
  @Post('invoices')
  addInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddInvoiceDto,
  ) {
    return this.portal.addInvoice(authorization, dto);
  }

  @Post('invoices/:id/update')
  updateInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddInvoiceDto,
  ) {
    return this.portal.updateInvoice(authorization, id, dto);
  }

  @Post('invoices/:id/pay')
  payInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.portal.payInvoice(authorization, id);
  }

  @Post('invoices/:id/remind')
  remindInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.portal.remindInvoice(authorization, id);
  }

  // Private Personal Notebook
  @Post('notebook')
  addPersonalNote(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: SavePersonalNoteDto,
  ) {
    return this.portal.addPersonalNote(authorization, dto);
  }

  @Patch('notebook/:id')
  updatePersonalNote(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: SavePersonalNoteDto,
  ) {
    return this.portal.updatePersonalNote(authorization, id, dto);
  }

  @Post('notebook/:id/remove')
  removePersonalNote(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.removePersonalNote(authorization, id);
  }

  @Post('notebook/examples')
  addExampleNotes(@Headers('authorization') authorization: string | undefined) {
    return this.portal.addExampleNotes(authorization);
  }
}
