import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { PortalModule } from './portal/portal.module';

@Module({
  imports: [DatabaseModule, PortalModule],
  controllers: [HealthController],
})
export class AppModule {}
