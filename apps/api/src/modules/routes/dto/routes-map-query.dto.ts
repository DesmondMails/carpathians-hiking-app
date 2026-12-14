import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, ValidateIf } from 'class-validator';

import { SearchRouteQueryDto } from './search-route-query.dto';

const hasBboxParam = (o: RoutesMapQueryDto): boolean =>
  o.minLng != null || o.minLat != null || o.maxLng != null || o.maxLat != null;

// Same filters as the routes list, without pagination, plus the visible map area.
export class RoutesMapQueryDto extends OmitType(SearchRouteQueryDto, [
  'limit',
  'offset',
] as const) {
  @Type(() => Number)
  @ValidateIf(hasBboxParam)
  @IsLongitude()
  @ApiPropertyOptional({
    description:
      'Західна межа видимої області. Передається разом з minLat, maxLng, maxLat',
    minimum: -180,
    maximum: 180,
  })
  minLng?: number;

  @Type(() => Number)
  @ValidateIf(hasBboxParam)
  @IsLatitude()
  @ApiPropertyOptional({
    description:
      'Південна межа видимої області. Передається разом з minLng, maxLng, maxLat',
    minimum: -90,
    maximum: 90,
  })
  minLat?: number;

  @Type(() => Number)
  @ValidateIf(hasBboxParam)
  @IsLongitude()
  @ApiPropertyOptional({
    description:
      'Східна межа видимої області. Передається разом з minLng, minLat, maxLat',
    minimum: -180,
    maximum: 180,
  })
  maxLng?: number;

  @Type(() => Number)
  @ValidateIf(hasBboxParam)
  @IsLatitude()
  @ApiPropertyOptional({
    description:
      'Північна межа видимої області. Передається разом з minLng, minLat, maxLng',
    minimum: -90,
    maximum: 90,
  })
  maxLat?: number;
}
