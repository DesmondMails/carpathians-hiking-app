import {
  buildRouteTextSearchWhere,
  escapeLikePattern,
} from './route-text-search';

describe('route text search', () => {
  describe('escapeLikePattern', () => {
    it('leaves ordinary Ukrainian text untouched', () => {
      expect(escapeLikePattern("Хом'як")).toBe("Хом'як");
      expect(escapeLikePattern('Івано-Франківська')).toBe('Івано-Франківська');
    });

    it('escapes LIKE wildcards so they match literally', () => {
      expect(escapeLikePattern('100%')).toBe('100\\%');
      expect(escapeLikePattern('a_b')).toBe('a\\_b');
    });

    it('escapes the escape character itself', () => {
      expect(escapeLikePattern('a\\b')).toBe('a\\\\b');
      expect(escapeLikePattern('\\%')).toBe('\\\\\\%');
    });
  });

  describe('buildRouteTextSearchWhere', () => {
    it.each([undefined, '', '   '])(
      'returns undefined for empty input %p',
      (input) => {
        expect(buildRouteTextSearchWhere(input)).toBeUndefined();
      },
    );

    it('searches title and region case-insensitively with trimmed text', () => {
      expect(buildRouteTextSearchWhere('  Говерла ')).toEqual([
        { title: { contains: 'Говерла', mode: 'insensitive' } },
        { region: { contains: 'Говерла', mode: 'insensitive' } },
      ]);
    });

    it('passes the escaped pattern to Prisma', () => {
      expect(buildRouteTextSearchWhere('%')).toEqual([
        { title: { contains: '\\%', mode: 'insensitive' } },
        { region: { contains: '\\%', mode: 'insensitive' } },
      ]);
    });
  });
});
