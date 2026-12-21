import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreatePlanDto } from './dto/create-plan.dto';
import { SubmissionsService } from './submissions.service';

@Controller('planner')
export class PlannerController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreatePlanDto) {
    return this.submissions.createPlan(dto);
  }
}
