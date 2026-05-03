import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class UpdateCustomsPatentDto {
  @IsOptional()
  @IsString()
  @Length(1, 20)
  @Matches(/^\d{4}$/, {
    message: 'patentNumber must be a 4-digit numeric string',
  })
  patentNumber?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  brokerName?: string;
}
