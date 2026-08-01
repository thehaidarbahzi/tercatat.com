import { getConnection } from "../db/connection.js";
import type { AgencyLog } from "../types/index.js";
import type { ResultSetHeader, RowDataPacket, FieldPacket } from "mysql2/promise";

export async function createLog(
  userId: number,
  action: string,
  details?: string,
  ipAddress?: string,
  userAgent?: string
): Promise<AgencyLog> {
  const conn = getConnection();
  const [result] = await conn.execute<ResultSetHeader>(
    "INSERT INTO agency_logs (user_id, action, details, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)",
    [userId, action, details || null, ipAddress || null, userAgent || null]
  );

  const [rows] = await conn.execute(
    "SELECT id, user_id, action, details, ip_address, user_agent, created_at FROM agency_logs WHERE id = ?",
    [result.insertId]
  ) as [RowDataPacket[], FieldPacket[]];

  const log = rows[0] as unknown as AgencyLog;
  return log;
}
