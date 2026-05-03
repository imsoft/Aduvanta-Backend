import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import type { NomApplication } from '../../../database/schema/noms.schema.js';

const NOM_APPLICATIONS = ['IMPORT', 'EXPORT', 'BOTH'] as const;

export class CreateNomDto {
  @IsString()
  @IsNotEmpty()
  nomKey: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  issuingAuthority: string;

  @IsEnum(NOM_APPLICATIONS)
  application: NomApplication;

  @IsOptional()
  @IsString()
  publicationDate?: string;

  @IsOptional()
  @IsString()
  effectiveDate?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  doiUrl?: string;
}
