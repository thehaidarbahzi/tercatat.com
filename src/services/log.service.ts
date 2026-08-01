import { getConnection } from "../db/connection.js";
import { getOffset, parsePagination } from "../utils/pagination.js";
import type { AgencyLog, PaginatedResult, PaginationQuery } from "../types/index.js";

interface LogRow {
  id: number;
  user_id: number;
  action: string;
  details: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

function mapLog(row: LogRow): AgencyLog {
  return {
    id: row.id,
    user_id: row.user_id,
    action: row.action,
    details: row.details,
    ip_address: row.ip_address,
    user_agent: row.user_agent,
    created_at: row.created_at,
  };
}

export async function getLogs(
  userId: number,
  paginationQuery: PaginationQuery
): Promise<PaginatedResult<AgencyLog>> {
  const { page, limit } = parsePagination(paginationQuery);
  const offset = getOffset(page, limit);
  const conn = getConnection();

  const [rows] = await conn.execute(
    "SELECT id, user_id, action, details, ip_address, user_agent, created_at FROM agency_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?",
    [userId, limit, offset]
  );

  const logRows = rows as unknown as LogRow[];

  const [countRows] = await conn.execute(
    "SELECT COUNT(*) as count FROM agency_logs WHERE user_id = ?",
    [userId]
  );

  const countResult = countRows as unknown as { count: number }[];
  const total = countResult[0]?.count ?? 0;

  return {
    data: logRows.map(mapLog),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
