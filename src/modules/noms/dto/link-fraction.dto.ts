import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class LinkFractionDto {
  @IsString()
  @IsNotEmpty()
  fractionId: string;

  @IsOptional()
  @IsString()
  conditions?: string;
}
