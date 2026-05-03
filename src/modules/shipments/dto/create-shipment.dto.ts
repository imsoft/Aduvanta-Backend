import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsNumberString,
  IsInt,
  Min,
  IsObject,
} from 'class-validator';

const SHIPMENT_TYPES = ['IMPORT', 'EXPORT', 'TRANSIT'] as const;

export class CreateShipmentDto {
  @IsEnum(SHIPMENT_TYPES)
  type: (typeof SHIPMENT_TYPES)[number];

  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @IsOptional()
  @IsString()
  clientReference?: string;

  @IsOptional()
  @IsString()
  clientName?: string;

  @IsOptional()
  @IsString()
  clientTaxId?: string;

  @IsOptional()
  @IsString()
  primaryEntryId?: string;

  @IsOptional()
  @IsString()
  goodsDescription?: string;

  @IsOptional()
  @IsString()
  originCountry?: string;

  @IsOptional()
  @IsString()
  originCity?: string;

  @IsOptional()
  @IsString()
  destinationCountry?: string;

  @IsOptional()
  @IsString()
  destinationCity?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  transportMode?: number;

  @IsOptional()
  @IsString()
  carrierName?: string;

  @IsOptional()
  @IsString()
  vesselName?: string;

  @IsOptional()
  @IsString()
  voyageNumber?: string;

  @IsOptional()
  @IsString()
  billOfLading?: string;

  @IsOptional()
  @IsString()
  containerNumbers?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  totalPackages?: number;

  @IsOptional()
  @IsNumberString()
  totalGrossWeightKg?: string;

  @IsOptional()
  @IsNumberString()
  totalNetWeightKg?: string;

  @IsOptional()
  @IsNumberString()
  declaredValueUsd?: string;

  @IsOptional()
  @IsDateString()
  estimatedArrivalDate?: string;

  @IsOptional()
  @IsDateString()
  actualArrivalDate?: string;

  @IsOptional()
  @IsString()
  customsOfficeId?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
