import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class AddShipmentCommentDto {
  @IsString()
  content: string;

  @IsOptional()
  @IsBoolean()
  visibleToClient?: boolean;
}
