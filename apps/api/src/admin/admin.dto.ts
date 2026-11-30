import { Transform } from 'class-transformer';
import { IsArray, IsBoolean, IsEmail, IsEnum, IsIn, IsObject, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ProductKind, Role } from '@prisma/client';
import { normalizeEmail } from '../auth/auth.dto';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class ProductDto {
  @IsEnum(ProductKind) kind!: ProductKind;
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString() @Matches(/^[A-Z0-9]{1,10}$/, { message: 'productType must contain 1–10 letters or numbers' }) productType!: string;
  @IsOptional() @IsBoolean() isSample?: boolean;
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @Transform(trim) @IsString() @MaxLength(120) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug must use lowercase letters, numbers and single hyphens' }) slug!: string;
  @Transform(trim) @IsString() @MinLength(10) @MaxLength(5000) description!: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(80) category?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(120) material?: string;
  @IsOptional() @IsString() @MaxLength(2048) @Matches(/^(https:\/\/[^\s]+|\/assets\/products\/[a-z0-9-]+\.svg|\/images\/products\/[a-z0-9-]+\.(?:jpg|jpeg|png|webp|svg))$/, { message: 'imageUrl must be an HTTPS URL or a local product image path' }) imageUrl?: string;
  @IsBoolean() published!: boolean;
}

export class CreateUserDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @Transform(normalizeEmail) @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(8) @MaxLength(128) password!: string;
  @IsEnum(Role) role!: Role;
}

export class UpdateUserDto {
  @IsEnum(Role) role!: Role;
  @IsBoolean() isActive!: boolean;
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
