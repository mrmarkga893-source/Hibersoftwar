import { Injectable } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  readonly configured: boolean;
  private readonly client: SupabaseClient | null;

  constructor() {
    const url = process.env.SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    this.configured = Boolean(url && serviceRoleKey);
    this.client = this.configured
      ? createClient(url as string, serviceRoleKey as string, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        })
      : null;
  }

  get db(): SupabaseClient | null {
    return this.client;
  }
}
