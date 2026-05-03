import { IsOptional, IsString, Length } from 'class-validator';

export class SetPreferenceDto {
  // The tariff fraction this preference applies to
  @IsString()
  fractionId: string;

  // Preferential rate (e.g., "0%", "5%", "Ex.")
  @IsString()
  @Length(1, 50)
  preferentialRate: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
