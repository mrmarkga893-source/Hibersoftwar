import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Pool, type QueryResultRow } from 'pg';

/**
 * Shared Postgres connection (Supabase pooler).
 * Both the portal and the website backends use the same DATABASE_URL.
 * When DATABASE_URL is not set, the API runs in memory mode.
 */
@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;
  private ready = false;

  get configured(): boolean {
    return Boolean(process.env.DATABASE_URL?.trim());
  }

  get connected(): boolean {
    return this.ready;
  }

  async onModuleInit(): Promise<void> {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
      this.logger.warn('DATABASE_URL is not set. The API runs in memory mode.');
      return;
    }

    this.pool = new Pool({
      connectionString: url,
      ssl: url.includes('supabase.com') ? { rejectUnauthorized: false } : false,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
    this.pool.on('error', (error) => {
      this.logger.error(`Postgres pool error: ${error.message}`);
    });

    try {
      await this.pool.query('select 1');
      this.ready = true;
      this.logger.log('Connected to Postgres.');
    } catch (error) {
      this.logger.error(
        `Postgres connection failed. The API runs in memory mode. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
    this.pool = null;
    this.ready = false;
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<T[]> {
    if (!this.pool || !this.ready) {
      throw new Error('Postgres is not connected.');
    }
    const result = await this.pool.query<T>(text, values);
    return result.rows;
  }
}
