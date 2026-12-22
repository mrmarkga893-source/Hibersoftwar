import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from './database/database.service';

@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  health() {
    return {
      ok: true,
      service: 'hibret-portal-api',
      storage: this.db.connected ? 'postgres' : 'memory',
      database: 'shared',
      timestamp: new Date().toISOString(),
    };
  }
}
