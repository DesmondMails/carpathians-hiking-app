import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

import { intersectIds, toRoutesMapBbox } from './routes-map-query';
import { RoutesMapQueryDto } from '../dto/routes-map-query.dto';

const toDto = (query: Record<string, string>) =>
  plainToInstance(RoutesMapQueryDto, query);

describe('RoutesMapQueryDto', () => {
  it('accepts a query without a bbox', () => {
    expect(validateSync(toDto({ difficulty: 'EASY' }))).toHaveLength(0);
  });

  it('accepts a full bbox', () => {
    const dto = toDto({
      minLng: '23.5',
      minLat: '47.9',
      maxLng: '24.9',
      maxLat: '48.6',
    });

    expect(validateSync(dto)).toHaveLength(0);
    expect(dto.minLng).toBe(23.5);
  });

  it('rejects a partial bbox', () => {
    const errors = validateSync(toDto({ minLng: '23.5', minLat: '47.9' }));

    expect(errors.map((e) => e.property).sort()).toEqual(['maxLat', 'maxLng']);
  });

  it('does not accept pagination params from the list query', () => {
    expect(Object.keys(toDto({}))).not.toContain('limit');
  });
});

describe('toRoutesMapBbox', () => {
  it('returns undefined without a bbox', () => {
    expect(toRoutesMapBbox(toDto({}))).toBeUndefined();
  });

  it('throws when min is not below max', () => {
    const dto = toDto({
      minLng: '24.9',
      minLat: '47.9',
      maxLng: '23.5',
      maxLat: '48.6',
    });

    expect(() => toRoutesMapBbox(dto)).toThrow(BadRequestException);
  });
});

describe('intersectIds', () => {
  it('treats undefined as no restriction', () => {
    expect(intersectIds(undefined, undefined)).toBeUndefined();
    expect(intersectIds(['a'], undefined)).toEqual(['a']);
    expect(intersectIds(undefined, ['b'])).toEqual(['b']);
  });

  it('keeps only ids present in both, in the order of the first', () => {
    expect(intersectIds(['c', 'a', 'b'], ['b', 'c'])).toEqual(['c', 'b']);
    expect(intersectIds(['a'], [])).toEqual([]);
  });
});
