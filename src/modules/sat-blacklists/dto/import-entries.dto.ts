import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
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

export class ImportEntryItemDto {
  @IsString()
  @IsNotEmpty()
  taxId: string;

  @IsOptional()
  @IsString()
  taxpayerName?: string;

  @IsEnum(LIST_TYPES)
  listType: SatBlacklistType;

  @IsOptional()
  @IsString()
  publicationDate?: string;

  @IsOptional()
  @IsString()
  definitivoDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  sourceUrl?: string;
}

export class ImportEntriesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportEntryItemDto)
  entries: ImportEntryItemDto[];
}
