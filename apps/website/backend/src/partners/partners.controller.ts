import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InternalKeyGuard } from '../content/content.controller';
import {
  ApprovePartnerAccountDto,
  CreateProposalDto,
  CreateReferralDto,
  PartnerSignInDto,
  PartnerSignUpDto,
  ProposalMessageDto,
  ReviewProposalDto,
  UpdateProposalDto,
  UpdateReferralDto,
} from './partners.dto';
import { PartnersService } from './partners.service';

@Controller()
export class PartnersController {
  constructor(private readonly partners: PartnersService) {}

  @Post('partners/signup')
  signUp(@Body() dto: PartnerSignUpDto) {
    return this.partners.signUp(dto);
  }

  @Post('partners/signin')
  @HttpCode(200)
  signIn(@Body() dto: PartnerSignInDto) {
    return this.partners.signIn(dto);
  }

  @Get('partners/me')
  me(@Headers('authorization') authorization?: string) {
    const partner = this.partners.authenticate(authorization);
    return {
      partner,
      proposals: this.partners.listProposals(partner.id),
    };
  }

  @Post('partners/proposals')
  createProposal(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: CreateProposalDto,
  ) {
    const partner = this.partners.authenticate(authorization);
    return this.partners.createProposal(partner, dto);
  }

  @Post('partners/proposals/:id/update')
  updateProposal(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateProposalDto,
  ) {
    const partner = this.partners.authenticate(authorization);
    return this.partners.updateProposal(partner.id, id, dto);
  }

  @Post('partners/proposals/:id/messages')
  addPartnerMessage(
    @Headers('authorization') authorization: string | undefined,
    @Param('id') id: string,
    @Body() dto: ProposalMessageDto,
  ) {
    const partner = this.partners.authenticate(authorization);
    return this.partners.addPartnerMessage(
      partner,
      id,
      dto.text ?? '',
      dto.attachments,
    );
  }

  @Get('internal/partners/proposals')
  @UseGuards(InternalKeyGuard)
  listAllProposals() {
    return this.partners.listAllProposals();
  }

  @Post('internal/partners/proposals/:id/status')
  @UseGuards(InternalKeyGuard)
  reviewProposal(@Param('id') id: string, @Body() dto: ReviewProposalDto) {
    return this.partners.reviewProposal(id, dto.status, dto.reviewNote);
  }

  @Post('internal/partners/proposals/:id/messages')
  @UseGuards(InternalKeyGuard)
  addStaffMessage(@Param('id') id: string, @Body() dto: ProposalMessageDto) {
    return this.partners.addStaffMessage(
      id,
      dto.senderName ?? 'Hibret Team',
      dto.text ?? '',
      dto.attachments,
    );
  }

  @Get('partners/referrals')
  listPartnerReferrals(@Headers('authorization') authorization?: string) {
    const partner = this.partners.authenticate(authorization);
    return this.partners.listPartnerReferrals(partner);
  }

  @Post('partners/referrals')
  createPartnerReferral(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: CreateReferralDto,
  ) {
    const partner = this.partners.authenticate(authorization);
    return this.partners.createPartnerReferral(partner, dto);
  }

  @Get('internal/partners/referrals')
  @UseGuards(InternalKeyGuard)
  listAllReferrals() {
    return this.partners.listAllReferrals();
  }

  @Post('internal/partners/referrals/:id/update')
  @UseGuards(InternalKeyGuard)
  updateReferral(@Param('id') id: string, @Body() dto: UpdateReferralDto) {
    return this.partners.updateReferral(id, dto);
  }

  @Get('internal/partners/accounts')
  @UseGuards(InternalKeyGuard)
  listAllPartnerAccounts() {
    return this.partners.listAllPartnerAccounts();
  }

  @Post('internal/partners/accounts/:id/approve')
  @UseGuards(InternalKeyGuard)
  approvePartnerAccount(
    @Param('id') id: string,
    @Body() dto: ApprovePartnerAccountDto,
  ) {
    return this.partners.approvePartnerAccount(id, dto);
  }
}
