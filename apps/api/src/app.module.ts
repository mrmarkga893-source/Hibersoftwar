import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { PortalModule } from './portal/portal.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { SupabaseModule } from './supabase/supabase.module';

@Module({
  imports: [SupabaseModule, SubmissionsModule, PortalModule],
  controllers: [HealthController],
})
export class AppModule {}
