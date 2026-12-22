import {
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
} from 'class-validator';
import { ROLE_NAMES, type Role } from './portal.types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class LoginDto {
  @IsEmail()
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
