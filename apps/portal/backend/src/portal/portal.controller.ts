import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { PortalService } from './portal.service';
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

  // Team
  @Post('team')
  addTeam(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: AddTeamDto,
  ) {
    return this.portal.addTeam(authorization, dto);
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
}
