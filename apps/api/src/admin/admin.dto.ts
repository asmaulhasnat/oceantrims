import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsEmail, IsEnum, IsIn, IsInt, IsObject, IsOptional, IsString, IsUUID, Matches, MaxLength, Min, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { normalizeEmail } from '../auth/auth.dto';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class ProductDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') : value)
  @IsString() @Matches(/^[A-Z0-9_]{2,24}$/, { message: 'kind must be 2–24 uppercase letters, numbers, or underscores' }) kind!: string;
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString() @Matches(/^[A-Z0-9]{1,10}$/, { message: 'productType must contain 1–10 letters or numbers' }) productType!: string;
  @IsOptional() @IsBoolean() isSample?: boolean;
  @IsOptional() @IsBoolean() regenerateCode?: boolean;
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @Transform(trim) @IsString() @MaxLength(120) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug must use lowercase letters, numbers and single hyphens' }) slug!: string;
  @Transform(trim) @IsString() @MinLength(10) @MaxLength(5000) description!: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(80) category?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(120) material?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(40) size?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(40) weight?: string;
  @IsOptional() @IsString() @MaxLength(2048) @Matches(/^(https:\/\/[^\s]+|\/assets\/products\/[a-z0-9-]+\.svg|\/images\/(?:products|site)\/[a-z0-9-]+\.(?:jpg|jpeg|png|webp|svg))$/, { message: 'imageUrl must be an HTTPS URL or a local product/site image path' }) imageUrl?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsString({ each: true }) @MaxLength(2048, { each: true }) @Matches(/^(https:\/\/[^\s]+|\/assets\/products\/[a-z0-9-]+\.svg|\/images\/(?:products|site)\/[a-z0-9-]+\.(?:jpg|jpeg|png|webp|svg))$/, { each: true, message: 'Each image must be an HTTPS URL or a local product/site image path' }) imageUrls?: string[];
  @IsBoolean() published!: boolean;
}

export class AccessoryKindDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') : value)
  @IsString() @Matches(/^[A-Z0-9_]{2,24}$/, { message: 'key must be 2–24 uppercase letters, numbers, or underscores' }) key!: string;
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(60) label!: string;
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : value)
  @IsString() @Matches(/^[A-Z0-9]{1,6}$/, { message: 'prefix must be 1–6 uppercase letters or numbers' }) prefix!: string;
  @IsArray() @IsString({ each: true }) types!: string[];
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateUserDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @Transform(normalizeEmail) @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(8) @MaxLength(128) password!: string;
  @IsEnum(Role) role!: Role;
  @IsOptional() @IsUUID() customRoleId?: string | null;
}

export class UpdateUserDto {
  @IsOptional() @Transform(trim) @IsString() @MinLength(2) @MaxLength(100) name?: string;
  @IsOptional() @Transform(normalizeEmail) @IsEmail() @MaxLength(254) email?: string;
  @IsEnum(Role) role!: Role;
  @IsOptional() @IsUUID() customRoleId?: string | null;
  @IsBoolean() isActive!: boolean;
}

export class CustomRoleDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') : value)
  @IsString() @Matches(/^[A-Z0-9_]{2,32}$/, { message: 'key must be 2–32 uppercase letters, numbers, or underscores' })
  key!: string;

  @Transform(trim) @IsString() @MinLength(2) @MaxLength(60)
  name!: string;

  @IsOptional() @Transform(trim) @IsString() @MaxLength(240)
  description?: string;

  @IsArray() @IsString({ each: true })
  permissions!: string[];
}

export class ResetUserPasswordDto {
  @IsString() @MinLength(8) @MaxLength(128) newPassword!: string;
}

export class SiteContentUpdateDto {
  @IsObject()
  value!: Record<string, unknown>;
}

export class CreateInquiryDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(140) company?: string;
  @Transform(normalizeEmail) @IsEmail() @MaxLength(254) email!: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(120) topic?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) categories?: string[];
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(4000) message!: string;
}

export class UpdateInquiryDto {
  @IsOptional() @IsIn(['NEW', 'IN_PROGRESS', 'COMPLETED']) status?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(1000) adminNote?: string;
}
