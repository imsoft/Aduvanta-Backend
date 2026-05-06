import { IsString, MaxLength, MinLength } from 'class-validator';

export class ClassifyTariffDto {
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  description: string;
}
