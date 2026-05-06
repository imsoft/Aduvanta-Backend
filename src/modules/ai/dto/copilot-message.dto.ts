import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CopilotMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  message: string;

  @IsOptional()
  @IsUUID()
  sessionId?: string;
}
