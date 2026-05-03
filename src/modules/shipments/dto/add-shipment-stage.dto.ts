import { IsString, IsOptional, IsDateString, IsObject } from 'class-validator';

export class AddShipmentStageDto {
  @IsString()
  stageName: string;

  @IsString()
  stageLabel: string;

  @IsDateString()
  startedAt: string;

  @IsOptional()
  @IsDateString()
  completedAt?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
