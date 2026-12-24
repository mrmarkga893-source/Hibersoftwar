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
  @IsOptional() @IsString() @MaxLength(120) brandName?: string;
  @IsOptional() @IsString() @MaxLength(160) brandTagline?: string;
  @IsOptional() @IsString() @MaxLength(80) headerCta?: string;
  @IsOptional() @IsString() @MaxLength(120) heroBadge?: string;
  @IsOptional() @IsString() @MaxLength(300) heroHeadline?: string;
  @IsOptional() @IsString() @MaxLength(1200) heroIntro?: string;
  @IsOptional() @IsString() @MaxLength(300) announcement?: string;
  @IsOptional() @IsString() @MaxLength(200) developedHeading?: string;
  @IsOptional() @IsString() @MaxLength(800) developedIntro?: string;
  @IsOptional() @IsString() @MaxLength(200) servicesHeading?: string;
  @IsOptional() @IsString() @MaxLength(800) servicesIntro?: string;
  @IsOptional() @IsString() @MaxLength(200) visionHeading?: string;
  @IsOptional() @IsString() @MaxLength(800) visionIntro?: string;
  @IsOptional() @IsString() @MaxLength(200) partnersHeading?: string;
  @IsOptional() @IsString() @MaxLength(800) partnersIntro?: string;
  @IsOptional() @IsString() @MaxLength(120) partnersCta?: string;
  @IsOptional() @IsString() @MaxLength(60) contactPhone?: string;
  @IsOptional() @IsString() @MaxLength(160) contactEmail?: string;
  @IsOptional() @IsString() @MaxLength(300) footerTagline?: string;
}

export class SiteNavLinkDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MinLength(1) @MaxLength(160) href!: string;
  @IsString() @MinLength(1) @MaxLength(80) label!: string;
}

export class SiteDevelopedDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MaxLength(80) badge!: string;
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(600) subtitle!: string;
  @IsString() @MaxLength(60) icon!: string;
  @IsString() @MaxLength(30) accent!: string;
  @IsOptional() @IsString() @MaxLength(3000000) image?: string;
  @IsOptional() @IsString() @MaxLength(500) demoUrl?: string;
  @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) highlights!: string[];
  @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) stack!: string[];
  @IsString() @MaxLength(80) categoryFilter!: string;
}

export class SitePartnerDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MinLength(1) @MaxLength(160) name!: string;
  @IsString() @MinLength(1) @MaxLength(80) category!: string;
  @IsString() @MinLength(1) @MaxLength(600) description!: string;
  @IsString() @MaxLength(60) icon!: string;
  @IsArray() @ArrayMaxSize(8) @IsString({ each: true }) highlights!: string[];
}

export class SiteNewsDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(60) category!: string;
  @IsString() @MinLength(1) @MaxLength(1200) summary!: string;
  @IsOptional() @IsString() @MaxLength(3000000) image?: string;
  @IsOptional() @IsString() @MaxLength(500) linkUrl?: string;
  @IsString() @MaxLength(60) date!: string;
}

export class SiteJobDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(80) department!: string;
  @IsString() @MinLength(1) @MaxLength(60) type!: string;
  @IsString() @MinLength(1) @MaxLength(100) location!: string;
  @IsString() @MinLength(1) @MaxLength(1000) description!: string;
}

export class SiteServiceDto {
  @IsString() @MinLength(1) @MaxLength(160) title!: string;
  @IsString() @MinLength(1) @MaxLength(800) description!: string;
}

export class SiteTeamDto {
  @IsString() @MinLength(1) @MaxLength(160) name!: string;
  @IsString() @MaxLength(160) title!: string;
  @IsOptional() @IsString() @MaxLength(3000000) photo?: string;
  @IsOptional() @IsString() @MaxLength(800) bio?: string;
  @IsOptional() @IsString() @MaxLength(120) department?: string;
}

export class SiteImageDto {
  @IsString() @MinLength(1) @MaxLength(80) id!: string;
  @IsString() @MinLength(1) @MaxLength(160) name!: string;
  @IsString() @MaxLength(3000000) src!: string;
}

export class SyncContentDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => SiteTextsDto)
  texts?: SiteTextsDto;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => SiteNavLinkDto)
  navLinks?: SiteNavLinkDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => SiteDevelopedDto)
  developed?: SiteDevelopedDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SitePartnerDto)
  partners?: SitePartnerDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SiteNewsDto)
  whatsNew?: SiteNewsDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SiteJobDto)
  jobs?: SiteJobDto[];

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
