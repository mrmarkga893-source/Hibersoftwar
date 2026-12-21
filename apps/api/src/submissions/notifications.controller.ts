import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { SubmissionsService } from './submissions.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateNotificationDto) {
    return this.submissions.createNotification(dto);
  }
}
