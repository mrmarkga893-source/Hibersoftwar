import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class PartnerSignUpDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  organizationName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  contactName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  phone!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  partnerType!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password!: string;
}

export class PartnerSignInDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class ProposalAttachmentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  mimeType!: string;

  @IsNumber()
  @Max(10 * 1024 * 1024)
  size!: number;

  @IsString()
  @IsNotEmpty()
  dataUrl!: string;
}

export class CreateProposalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  summary!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  timeline?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => ProposalAttachmentDto)
  attachments?: ProposalAttachmentDto[];
}

export class ReviewProposalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  status!: 'Approved' | 'Changes Requested' | 'Under Review';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reviewNote?: string;
}

export class UpdateProposalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  summary!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  timeline?: string;
}

export class ProposalMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  text?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  senderName?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => ProposalAttachmentDto)
  attachments?: ProposalAttachmentDto[];
}
