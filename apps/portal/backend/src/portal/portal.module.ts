import { Module } from '@nestjs/common';
import { PortalController } from './portal.controller';
import { PortalService } from './portal.service';
import { WebsiteSyncService } from './website-sync.service';

@Module({
  controllers: [PortalController],
  providers: [PortalService, WebsiteSyncService],
})
export class PortalModule {}
