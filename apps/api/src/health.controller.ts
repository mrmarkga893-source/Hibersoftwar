import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from './supabase/supabase.service';

@Controller('health')
export class HealthController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  health() {
    return {
      ok: true,
      service: 'hibret-api',
      storage: this.supabase.configured ? 'supabase' : 'memory',
      timestamp: new Date().toISOString(),
    };
  }
}
