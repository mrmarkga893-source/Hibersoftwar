import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ROLE_NAMES, type Role } from './portal.types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class LoginDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  password!: string;
}

export class PublishTextDto {
  @IsString()
  @MaxLength(2000)
  value!: string;
}

export class AddMediaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(3000000)
  dataUrl!: string;
}

export class AddFeatureDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(600)
  description!: string;
}

export class AddTeamDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string;

  @IsEmail()
  @MaxLength(160)
  email!: string;

  @IsIn(ROLE_NAMES)
  role!: Role;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string;

  @IsOptional()
  @IsString()
  @MaxLength(800)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  reportsTo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000000)
  photo?: string;
}

export class UpdatePipelineDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  owner?: string;
}

export class AddNoteDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text!: string;
}

export class AddCustomerDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  sector!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  contact!: string;
}

export class ProjectChecklistItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  label!: string;

  @IsBoolean()
  checked!: boolean;
}

export class AddProjectDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  customer!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  owner?: string;

  @Matches(DATE)
  due!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budget?: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  stage?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  priority?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactPerson?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  businessType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  requirements?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  designNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  techStack?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  deliveredDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  paymentMethod?: string;

  @IsOptional()
  @IsBoolean()
  onlineAgreementConfirmed?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  customerSignatureName?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => ProjectChecklistItemDto)
  checklist?: ProjectChecklistItemDto[];
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  customer?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  owner?: string;

  @IsOptional()
  @Matches(DATE)
  due?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budget?: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  stage?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  progress?: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  priority?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactPerson?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  businessType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  requirements?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  designNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  techStack?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  deliveredDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  paymentMethod?: string;

  @IsOptional()
  @IsBoolean()
  onlineAgreementConfirmed?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  customerSignatureName?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => ProjectChecklistItemDto)
  checklist?: ProjectChecklistItemDto[];
}

export class PersonalNoteTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  label!: string;

  @IsBoolean()
  done!: boolean;
}

export class SavePersonalNoteDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  content?: string;

  @IsOptional()
  @IsIn(['Daily', 'Weekly', 'Team Activity', 'Idea / Memo', 'Reading & Books'])
  planType?: 'Daily' | 'Weekly' | 'Team Activity' | 'Idea / Memo' | 'Reading & Books';

  @IsOptional()
  @IsString()
  @MaxLength(200)
  source?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  keyTakeaway?: string;

  @IsOptional()
  @IsIn(['private', 'shared', 'team'])
  visibility?: 'private' | 'shared' | 'team';

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  mentions?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(60)
  comments?: Array<{
    id: string;
    authorName: string;
    authorEmail: string;
    text: string;
    createdAt: string;
  }>;

  @IsOptional()
  @Matches(DATE)
  targetDate?: string;

  @IsOptional()
  @IsIn(['Normal', 'High', 'Urgent'])
  priority?: 'Normal' | 'High' | 'Urgent';

  @IsOptional()
  @IsIn(['blue', 'amber', 'emerald', 'purple'])
  color?: 'blue' | 'amber' | 'emerald' | 'purple';

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => PersonalNoteTaskDto)
  tasks?: PersonalNoteTaskDto[];

  @IsOptional()
  @IsBoolean()
  pinned?: boolean;
}

export class MoveProjectDto {
  @IsIn([1, -1])
  direction!: 1 | -1;
}

export class AddInvoiceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  customer!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  description!: string;

  @IsInt()
  @Min(1)
  amount!: number;

  @Matches(DATE)
  due!: string;
}

export class AddNavLinkDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  label!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  href!: string;
}

export class AddDevelopedDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  badge!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(600)
  subtitle!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  icon?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  accent?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000000)
  image?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  demoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  highlightsText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  stackText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryFilter?: string;
}

export class AddPartnerDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  category!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(600)
  description!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  icon?: string;

  @IsOptional()
  @IsString()
  @MaxLength(800)
  highlightsText?: string;
}

export class ReviewPartnerProposalDto {
  @IsIn(['Approved', 'Changes Requested', 'Under Review'])
  status!: 'Approved' | 'Changes Requested' | 'Under Review';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reviewNote?: string;
}

export class UpdatePartnerReferralDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  dealAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  commissionPercent?: number;

  @IsOptional()
  @IsIn(['Submitted', 'Contacted', 'Active Deal', 'Paid Out', 'Declined'])
  status?: 'Submitted' | 'Contacted' | 'Active Deal' | 'Paid Out' | 'Declined';
}

export class ApprovePartnerAccountDto {
  @IsOptional()
  @IsBoolean()
  approved?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  commissionPercent?: number;
}

export class ChatAttachmentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  mimeType!: string;

  @IsNumber()
  @Min(0)
  size!: number;

  @IsString()
  @MinLength(1)
  dataUrl!: string;
}

export class SendPartnerChatDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  text?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => ChatAttachmentDto)
  attachments?: ChatAttachmentDto[];
}

export class AddNewsDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  category!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1200)
  summary!: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000000)
  image?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  linkUrl?: string;
}

export class AddJobDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  department!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  type!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  location!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  description!: string;
}
