import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CreatePlanDto } from './dto/create-plan.dto';

type TableName = 'project_plans' | 'messages' | 'course_notifications';
type Storage = 'postgres' | 'memory';

interface StoredRecord {
  id: string;
  created_at: string;
  [key: string]: unknown;
}

export interface SaveResult {
  id: string;
  createdAt: string;
  storage: Storage;
}

// Same tables as supabase/schema.sql. Created on startup so the API works
// against an empty database.
const SCHEMA_SQL = `
  create extension if not exists pgcrypto;

  create table if not exists public.project_plans (
    id uuid primary key default gen_random_uuid(),
    need text not null check (char_length(need) between 1 and 4000),
    services text[] not null default '{}',
    similar_work text[] not null default '{}',
    created_at timestamptz not null default now()
  );

  create table if not exists public.messages (
    id uuid primary key default gen_random_uuid(),
    kind text not null check (kind in ('contact', 'career', 'learning')),
    name text not null check (char_length(name) between 1 and 160),
    email text not null check (char_length(email) between 3 and 254),
    phone text,
    subject text,
    city text,
    interest text,
    age_group text,
    programme text,
    portfolio_url text,
    message text,
    created_at timestamptz not null default now()
  );

  create table if not exists public.course_notifications (
    id uuid primary key default gen_random_uuid(),
    email text not null check (char_length(email) between 3 and 254),
    courses text[] not null default '{}',
    created_at timestamptz not null default now()
  );
`;

@Injectable()
export class SubmissionsService implements OnModuleInit {
  private readonly logger = new Logger(SubmissionsService.name);
  private readonly memory: Record<TableName, StoredRecord[]> = {
    project_plans: [],
    messages: [],
    course_notifications: [],
  };

  constructor(private readonly db: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    if (!this.db.connected) return;
    try {
      await this.db.query(SCHEMA_SQL);
    } catch (error) {
      this.logger.error(
        `Could not prepare submission tables. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private async insert(
    table: TableName,
    payload: Record<string, unknown>,
  ): Promise<SaveResult> {
    if (this.db.connected) {
      const columns = Object.keys(payload);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = columns.map((column) => payload[column]);

      try {
        const rows = await this.db.query<{ id: string; created_at: Date }>(
          `insert into public.${table} (${columns.join(', ')})
           values (${placeholders.join(', ')})
           returning id, created_at`,
          values,
        );

        return {
          id: String(rows[0].id),
          createdAt: String(rows[0].created_at),
          storage: 'postgres',
        };
      } catch (error) {
        this.logger.error(
          `Postgres insert failed for ${table}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
        throw new InternalServerErrorException(
          'Could not save your request. Please try again.',
        );
      }
    }

    // Local demo mode: the API still works when DATABASE_URL is not set.
    const record: StoredRecord = {
      id: randomUUID(),
      created_at: new Date().toISOString(),
      ...payload,
    };
    this.memory[table].push(record);

    return {
      id: record.id,
      createdAt: record.created_at,
      storage: 'memory',
    };
  }

  createPlan(dto: CreatePlanDto): Promise<SaveResult> {
    return this.insert('project_plans', {
      need: dto.need,
      services: dto.services ?? [],
      similar_work: dto.similarWork ?? [],
    });
  }

  createMessage(dto: CreateMessageDto): Promise<SaveResult> {
    if (
      (dto.kind === 'contact' || dto.kind === 'career') &&
      !dto.message
    ) {
      throw new BadRequestException('Message is required for this form.');
    }

    const payload: Record<string, unknown> = {
      kind: dto.kind,
      name: dto.name,
      email: dto.email,
    };

    if (dto.phone) payload.phone = dto.phone;
    if (dto.subject) payload.subject = dto.subject;
    if (dto.city) payload.city = dto.city;
    if (dto.interest) payload.interest = dto.interest;
    if (dto.ageGroup) payload.age_group = dto.ageGroup;
    if (dto.programme) payload.programme = dto.programme;
    if (dto.portfolioUrl) payload.portfolio_url = dto.portfolioUrl;
    if (dto.message) payload.message = dto.message;

    return this.insert('messages', payload);
  }

  createNotification(dto: CreateNotificationDto): Promise<SaveResult> {
    return this.insert('course_notifications', {
      email: dto.email,
      courses: dto.courses ?? [],
    });
  }
}
