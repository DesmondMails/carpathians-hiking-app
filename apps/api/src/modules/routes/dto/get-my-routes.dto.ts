import { Type } from 'class-transformer';
import { IsOptional, IsNumber, IsInt, Min, Max } from 'class-validator';

export class GetMyRoutesDto {
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(30)
  limit?: number;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(0)
  offset?: number;
}
