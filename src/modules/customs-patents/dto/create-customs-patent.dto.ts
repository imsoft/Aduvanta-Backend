import { IsString, Length, Matches } from 'class-validator';

export class CreateCustomsPatentDto {
  // Patent number: 4-digit numeric string (e.g., "3420")
  @IsString()
  @Length(1, 20)
  @Matches(/^\d{4}$/, {
    message: 'patentNumber must be a 4-digit numeric string',
  })
  patentNumber: string;

  @IsString()
  @Length(1, 255)
  brokerName: string;
}
