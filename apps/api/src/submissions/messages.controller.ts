import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { SubmissionsService } from './submissions.service';

@Controller('messages')
export class MessagesController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateMessageDto) {
    return this.submissions.createMessage(dto);
  }
}
