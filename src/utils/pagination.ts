import { config } from "../config/index.js";
import type { PaginatedResult } from "../types/index.js";

export interface PaginationOptions {
  page: number;
  limit: number;
}

export function parsePagination(query: {
  page?: string | string[];
  limit?: string | string[];
}): PaginationOptions {
  const pageRaw = Array.isArray(query.page) ? query.page[0] : query.page;
  const limitRaw = Array.isArray(query.limit) ? query.limit[0] : query.limit;
  const page = Math.max(1, parseInt(pageRaw || "1", 10));
  const limit = Math.min(
    config.pagination.maxLimit,
    Math.max(1, parseInt(limitRaw || String(config.pagination.defaultLimit), 10))
  );
  return { page, limit };
}

export function buildPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResult<T> {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export function getOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}
