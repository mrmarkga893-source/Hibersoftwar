import { Module } from '@nestjs/common';
import { ContentModule } from './content/content.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { PartnersModule } from './partners/partners.module';
import { SubmissionsModule } from './submissions/submissions.module';

@Module({
  imports: [DatabaseModule, SubmissionsModule, ContentModule, PartnersModule],
  controllers: [HealthController],
})
export class AppModule {}
