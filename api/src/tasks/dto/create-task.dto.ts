import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  category: string;

  @IsString()
  status: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
