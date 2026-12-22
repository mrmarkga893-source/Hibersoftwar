import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const trimOptional = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const next = value.trim();
  return next === '' ? undefined : next;
};

export type MessageKind = 'contact' | 'career' | 'learning';

export class CreateMessageDto {
  @IsIn(['contact', 'career', 'learning'])
  kind: MessageKind;

  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(120)
  city?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(120)
  interest?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(120)
  ageGroup?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(160)
  programme?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  portfolioUrl?: string;

  @IsOptional()
  @Transform(trimOptional)
  @IsString()
  @MaxLength(5000)
  message?: string;
}
