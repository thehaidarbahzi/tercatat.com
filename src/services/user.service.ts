import { getConnection } from "../db/connection.js";
import type { User } from "../types/index.js";

interface UserRow {
  id: number;
  email: string;
  name: string | null;
  magic_token: string | null;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

export async function getUserByMagicToken(token: string): Promise<User | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, email, name, magic_token, last_login, created_at, updated_at FROM users WHERE magic_token = ? LIMIT 1",
    [token]
  );

  const userRows = rows as unknown as UserRow[];

  if (userRows.length === 0) {
    return null;
  }

  return mapUser(userRows[0]);
}

export async function getUserById(id: number): Promise<User | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, email, name, magic_token, last_login, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
    [id]
  );

  const userRows = rows as unknown as UserRow[];

  if (userRows.length === 0) {
    return null;
  }

  return mapUser(userRows[0]);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, email, name, magic_token, last_login, created_at, updated_at FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  const userRows = rows as unknown as UserRow[];

  if (userRows.length === 0) {
    return null;
  }

  return mapUser(userRows[0]);
}

export async function updateLastLogin(id: number): Promise<void> {
  const conn = getConnection();
  await conn.execute("UPDATE users SET last_login = NOW() WHERE id = ?", [id]);
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    magic_token: row.magic_token,
    last_login: row.last_login,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
