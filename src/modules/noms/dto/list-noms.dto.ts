import { IsOptional, IsInt, IsString, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import type { NomApplication } from '../../../database/schema/noms.schema.js';

const NOM_APPLICATIONS = ['IMPORT', 'EXPORT', 'BOTH'] as const;
const NOM_STATUSES = ['ACTIVE', 'SUPERSEDED', 'CANCELLED'] as const;

export class ListNomsDto {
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
  @IsEnum(NOM_APPLICATIONS)
  application?: NomApplication;

  @IsOptional()
  @IsEnum(NOM_STATUSES)
  status?: (typeof NOM_STATUSES)[number];

  @IsOptional()
  @IsString()
  q?: string;
}
