import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class SiteTextsDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  heroHeadline?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  heroIntro?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  announcement?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  contactPhone?: string;
}

export class SiteServiceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(800)
  description!: string;
}

export class SiteTeamDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MaxLength(160)
  title!: string;
}

export class SiteImageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MaxLength(3000000)
  src!: string;
}

export class SyncContentDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => SiteTextsDto)
  texts?: SiteTextsDto;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SiteServiceDto)
  services?: SiteServiceDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(160, { each: true })
  customers?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SiteTeamDto)
  team?: SiteTeamDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => SiteImageDto)
  images?: SiteImageDto[];
}
