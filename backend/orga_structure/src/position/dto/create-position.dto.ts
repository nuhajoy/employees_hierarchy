import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreatePositionDto {
  @IsString() @IsNotEmpty()
  name!: string;

  @IsString() @IsOptional()
  description?: string;

  @IsOptional() @IsUUID()
  parentId?: string;   // null = root (CEO)
}