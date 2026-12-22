import { Module } from '@nestjs/common';
import { ContentModule } from './content/content.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { SubmissionsModule } from './submissions/submissions.module';

@Module({
  imports: [DatabaseModule, SubmissionsModule, ContentModule],
  controllers: [HealthController],
})
export class AppModule {}
