import { IsEnum, IsOptional, IsString } from 'class-validator';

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

export class ChangeShipmentStatusDto {
  @IsEnum(SHIPMENT_STATUSES)
  status: (typeof SHIPMENT_STATUSES)[number];

  @IsOptional()
  @IsString()
  reason?: string;
}
