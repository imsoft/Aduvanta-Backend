import { IsOptional, IsInt, IsString, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import type { SatBlacklistType } from '../../../database/schema/sat-blacklists.schema.js';

const LIST_TYPES = [
  'ARTICLE_69B',
  'DEFINITIVE_69B',
  'FAVORABLE_69B',
  'PRESUMED_EDOS',
  'DEFINITIVE_EDOS',
  'ARTICLE_69',
  'CANCELED_SEAL',
  'RESTRICTED_SEAL',
] as const;

export class ListBlacklistDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  offset?: number;

  @IsOptional()
  @IsEnum(LIST_TYPES)
  listType?: SatBlacklistType;

  @IsOptional()
  @IsString()
  q?: string;
}
