import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  Injectable,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { SyncContentDto } from './content.dto';
import { ContentService } from './content.service';

export function internalKey(): string {
  return process.env.INTERNAL_API_KEY?.trim() || 'hibret-internal-dev-key';
}

@Injectable()
export class InternalKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const key = request.headers['x-internal-key'];
    if (typeof key !== 'string' || key !== internalKey()) {
      throw new UnauthorizedException('A valid internal key is required.');
    }
    return true;
  }
}

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  // Public: the website frontend reads the published content here.
  @Get('content')
  getContent() {
    return this.content.get();
  }

  // Internal: the portal backend pushes the published content here.
  @Post('internal/content/sync')
  @UseGuards(InternalKeyGuard)
  async sync(@Body() dto: SyncContentDto) {
    const content = await this.content.sync(dto);
    return { ok: true, updatedAt: content.updatedAt };
  }
}
