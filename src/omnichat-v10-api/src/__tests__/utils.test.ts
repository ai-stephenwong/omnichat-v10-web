import { validatePasswordComplexity } from '../utils/password';
import { parseOffsetPagination, buildPaginationMeta, parseCursorPagination, buildCursorPaginationMeta, getSkip } from '../utils/pagination';
import { AppError, badRequest, unauthorized, forbidden, notFound, conflict, unprocessable, tooManyRequests, internal } from '../utils/errors';

describe('Password Utils', () => {
  describe('validatePasswordComplexity', () => {
    it('should accept a valid password', () => {
      expect(validatePasswordComplexity('StrongPass123!@#')).toBeNull();
    });

    it('should reject password shorter than 12 chars', () => {
      expect(validatePasswordComplexity('Short1!@')).toBeTruthy();
    });

    it('should reject password longer than 128 chars', () => {
      expect(validatePasswordComplexity('A'.repeat(129) + '1!')).toBeTruthy();
    });

    it('should reject password without lowercase', () => {
      expect(validatePasswordComplexity('NOLOWERCASE123!@#')).toBeTruthy();
    });

    it('should reject password without uppercase', () => {
      expect(validatePasswordComplexity('nouppercase123!@#')).toBeTruthy();
    });

    it('should reject password without digit', () => {
      expect(validatePasswordComplexity('NoDigitsHere!@#$')).toBeTruthy();
    });

    it('should reject password without special char', () => {
      expect(validatePasswordComplexity('NoSpecialChar123')).toBeTruthy();
    });
  });
});

describe('Pagination Utils', () => {
  describe('parseOffsetPagination', () => {
    it('should return defaults when no params', () => {
      expect(parseOffsetPagination({})).toEqual({ page: 1, limit: 20 });
    });

    it('should parse string params', () => {
      expect(parseOffsetPagination({ page: '3', limit: '50' })).toEqual({ page: 3, limit: 50 });
    });

    it('should clamp page to minimum 1', () => {
      expect(parseOffsetPagination({ page: '-1' })).toEqual({ page: 1, limit: 20 });
    });

    it('should clamp limit to maximum 100', () => {
      expect(parseOffsetPagination({ limit: '200' })).toEqual({ page: 1, limit: 100 });
    });

    it('should fall back to default limit when limit is 0 (falsy)', () => {
      // Number('0') is 0 which is falsy, so `|| 20` fallback applies, then clamped to [1,100]
      expect(parseOffsetPagination({ limit: '0' })).toEqual({ page: 1, limit: 20 });
    });
  });

  describe('buildPaginationMeta', () => {
    it('should calculate total pages correctly', () => {
      const meta = buildPaginationMeta(1, 20, 45);
      expect(meta).toEqual({ page: 1, limit: 20, total: 45, totalPages: 3 });
    });

    it('should handle zero results', () => {
      const meta = buildPaginationMeta(1, 20, 0);
      expect(meta).toEqual({ page: 1, limit: 20, total: 0, totalPages: 0 });
    });
  });

  describe('parseCursorPagination', () => {
    it('should return defaults', () => {
      expect(parseCursorPagination({})).toEqual({ cursor: undefined, limit: 50 });
    });

    it('should parse cursor and limit', () => {
      expect(parseCursorPagination({ cursor: 'abc', limit: '25' })).toEqual({ cursor: 'abc', limit: 25 });
    });
  });

  describe('buildCursorPaginationMeta', () => {
    it('should indicate hasMore when items exceed limit', () => {
      const items = Array.from({ length: 6 }, (_, i) => ({ id: `id-${i}` }));
      const meta = buildCursorPaginationMeta(5, items);
      expect(meta.hasMore).toBe(true);
      expect(meta.nextCursor).toBe('id-4');
    });

    it('should indicate no more items', () => {
      const items = [{ id: '1' }, { id: '2' }];
      const meta = buildCursorPaginationMeta(5, items);
      expect(meta.hasMore).toBe(false);
      expect(meta.nextCursor).toBeNull();
    });
  });

  describe('getSkip', () => {
    it('should calculate offset correctly', () => {
      expect(getSkip(1, 20)).toBe(0);
      expect(getSkip(2, 20)).toBe(20);
      expect(getSkip(3, 10)).toBe(20);
    });
  });
});

describe('Error Utils', () => {
  describe('AppError', () => {
    it('should create error with correct properties', () => {
      const error = new AppError(400, 'TEST_ERROR', 'Test message', { field: 'test' });
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('TEST_ERROR');
      expect(error.message).toBe('Test message');
      expect(error.details).toEqual({ field: 'test' });
    });

    it('should serialize to JSON correctly', () => {
      const error = new AppError(404, 'NOT_FOUND', 'Not found');
      expect(error.toJSON()).toEqual({
        error: { code: 'NOT_FOUND', message: 'Not found' },
      });
    });

    it('should include details in JSON when present', () => {
      const error = new AppError(400, 'VALIDATION', 'Bad', { field: 'email' });
      const json = error.toJSON();
      expect(json.error.details).toEqual({ field: 'email' });
    });
  });

  describe('Error factories', () => {
    it('badRequest should return 400', () => {
      expect(badRequest('Bad').statusCode).toBe(400);
    });

    it('unauthorized should return 401', () => {
      expect(unauthorized().statusCode).toBe(401);
    });

    it('forbidden should return 403', () => {
      expect(forbidden().statusCode).toBe(403);
    });

    it('notFound should return 404', () => {
      expect(notFound('User').statusCode).toBe(404);
    });

    it('notFound should include ID in message', () => {
      expect(notFound('User', '123').message).toContain('123');
    });

    it('conflict should return 409', () => {
      expect(conflict('Duplicate').statusCode).toBe(409);
    });

    it('unprocessable should return 422', () => {
      expect(unprocessable('Rule violated').statusCode).toBe(422);
    });

    it('tooManyRequests should return 429', () => {
      expect(tooManyRequests().statusCode).toBe(429);
    });

    it('internal should return 500', () => {
      expect(internal().statusCode).toBe(500);
    });
  });
});
