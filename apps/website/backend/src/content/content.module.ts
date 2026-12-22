import { Module } from '@nestjs/common';
import { ContentController, InternalKeyGuard } from './content.controller';
import { ContentService } from './content.service';

@Module({
  controllers: [ContentController],
  providers: [ContentService, InternalKeyGuard],
})
export class ContentModule {}
