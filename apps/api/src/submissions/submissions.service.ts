import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CreatePlanDto } from './dto/create-plan.dto';

type TableName = 'project_plans' | 'messages' | 'course_notifications';
type Storage = 'supabase' | 'memory';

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

@Injectable()
export class SubmissionsService {
  private readonly memory: Record<TableName, StoredRecord[]> = {
    project_plans: [],
    messages: [],
    course_notifications: [],
  };

  constructor(private readonly supabase: SupabaseService) {}

  private async insert(
    table: TableName,
    payload: Record<string, unknown>,
  ): Promise<SaveResult> {
    const db = this.supabase.db;

    if (db) {
      const { data, error } = await db
        .from(table)
        .insert(payload)
        .select('id, created_at')
        .single();

      if (error) {
        console.error(`Supabase insert failed for ${table}:`, error.message);
        throw new InternalServerErrorException(
          'Could not save your request. Please try again.',
        );
      }

      return {
        id: String(data.id),
        createdAt: String(data.created_at),
        storage: 'supabase',
      };
    }

    // Local demo mode: the API still works before Supabase keys are added.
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
