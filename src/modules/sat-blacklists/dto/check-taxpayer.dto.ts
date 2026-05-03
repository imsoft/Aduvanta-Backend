import { IsString, IsNotEmpty, Length } from 'class-validator';

export class CheckTaxpayerDto {
  @IsString()
  @IsNotEmpty()
  @Length(12, 13)
  taxId: string;
}
