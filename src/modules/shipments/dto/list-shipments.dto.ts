import { IsOptional, IsInt, IsString, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

const SHIPMENT_STATUSES = [
  'PENDING',
  'IN_TRANSIT',
  'AT_CUSTOMS',
  'PREVIO',
  'DISPATCHING',
  'MODULATION',
  'GREEN_LIGHT',
  'RED_LIGHT',
  'INSPECTION',
  'RELEASED',
  'DELIVERED',
  'HELD',
  'CANCELLED',
] as const;

const SHIPMENT_TYPES = ['IMPORT', 'EXPORT', 'TRANSIT'] as const;

export class ListShipmentsDto {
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
  @IsString()
  q?: string;

  @IsOptional()
  @IsEnum(SHIPMENT_STATUSES)
  status?: (typeof SHIPMENT_STATUSES)[number];

  @IsOptional()
  @IsEnum(SHIPMENT_TYPES)
  type?: (typeof SHIPMENT_TYPES)[number];
}
