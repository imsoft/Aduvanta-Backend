import { IsDateString, IsOptional, IsString, Length } from 'class-validator';

export class CreateTradeAgreementDto {
  // Short identifier (e.g., "T-MEC", "TLCUE", "ACE-55")
  @IsString()
  @Length(1, 50)
  code: string;

  @IsString()
  @Length(1, 255)
  name: string;

  @IsString()
  @Length(1, 500)
  partnerCountries: string;

  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
