import crypto from "node:crypto";
import { getConnection } from "../db/connection.js";
import { config } from "../config/index.js";
import { getUserById } from "./user.service.js";
import type { User } from "../types/index.js";
import type { ResultSetHeader, RowDataPacket, FieldPacket } from "mysql2/promise";

interface MagicTokenRow {
  id: number;
  user_id: number;
  token: string;
  expires_at: Date;
  used: number;
  created_at: Date;
}

interface MagicTokenWithUser {
  token: MagicTokenRow;
  user: User;
}

export async function createMagicToken(userId: number): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");

  const expiresAt = new Date(Date.now() + config.magicToken.expirySeconds * 1000);

  const conn = getConnection();
  await conn.execute<ResultSetHeader>(
    "INSERT INTO magic_tokens (user_id, token, expires_at, used) VALUES (?, ?, ?, FALSE)",
    [userId, token, expiresAt]
  );

  return token;
}

export async function validateMagicToken(token: string): Promise<MagicTokenWithUser | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, user_id, token, expires_at, used, created_at FROM magic_tokens WHERE token = ? LIMIT 1",
    [token]
  ) as [RowDataPacket[], FieldPacket[]];

  if (rows.length === 0) {
    return null;
  }

  const magicToken = rows[0] as unknown as MagicTokenRow;

  if (magicToken.used) {
    return null;
  }

  if (new Date(magicToken.expires_at) < new Date()) {
    return null;
  }

  const user = await getUserById(magicToken.user_id);
  if (!user) {
    return null;
  }

  return { token: magicToken, user };
}

export async function consumeMagicToken(token: string): Promise<void> {
  const conn = getConnection();
  await conn.execute<ResultSetHeader>(
    "UPDATE magic_tokens SET used = TRUE WHERE token = ?",
    [token]
  );
}
