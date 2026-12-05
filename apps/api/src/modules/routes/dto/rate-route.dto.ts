import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

const RATING_VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

export class RateRouteDto {
  @ApiProperty({ enum: RATING_VALUES, example: 4.5 })
  @IsIn(RATING_VALUES)
  rating!: number;
}
