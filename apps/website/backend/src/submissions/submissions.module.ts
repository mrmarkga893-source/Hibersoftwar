import { Module } from '@nestjs/common';
import { MessagesController } from './messages.controller';
import { NotificationsController } from './notifications.controller';
import { PlannerController } from './planner.controller';
import { SubmissionsService } from './submissions.service';

@Module({
  controllers: [PlannerController, MessagesController, NotificationsController],
  providers: [SubmissionsService],
})
export class SubmissionsModule {}
