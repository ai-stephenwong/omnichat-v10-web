import { PaginationMeta, CursorPaginationMeta } from '../types';

export interface OffsetPaginationParams {
  page: number;
  limit: number;
}

export function parseOffsetPagination(query: {
  page?: string | number;
  limit?: string | number;
}): OffsetPaginationParams {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return { page, limit };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export function parseCursorPagination(query: {
  cursor?: string;
  limit?: string | number;
}): CursorPaginationParams {
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
  return { cursor: query.cursor || undefined, limit };
}

export function buildCursorPaginationMeta(
  limit: number,
  items: Array<{ id: string }>,
): CursorPaginationMeta {
  const hasMore = items.length > limit;
  const trimmed = hasMore ? items.slice(0, limit) : items;
  const nextCursor = hasMore && trimmed.length > 0 ? trimmed[trimmed.length - 1].id : null;
  return { limit, hasMore, nextCursor };
}

export function getSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
