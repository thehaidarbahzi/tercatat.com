import { getConnection } from "../db/connection.js";
import type { User } from "../types/index.js";

interface UserRow {
  id: number;
  email: string;
  name: string | null;
  magic_token: string | null;
  email_verified_at: Date | null;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

export async function getUserByMagicToken(token: string): Promise<User | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, email, name, magic_token, email_verified_at, last_login, created_at, updated_at FROM users WHERE magic_token = ? LIMIT 1",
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
    "SELECT id, email, name, magic_token, email_verified_at, last_login, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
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
    "SELECT id, email, name, magic_token, email_verified_at, last_login, created_at, updated_at FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  const userRows = rows as unknown as UserRow[];

  if (userRows.length === 0) {
    return null;
  }

  return mapUser(userRows[0]);
}

/**
 * Auto-provision a user on first magic-link request. There's no separate
 * signup/invite flow — anyone who requests a link for an email that isn't
 * in the database yet gets one created. The account only becomes usable
 * once they actually redeem the magic link (proves they own the inbox),
 * which is tracked via `email_verified_at` (set in markEmailVerified).
 */
export async function createUser(email: string): Promise<User> {
  const conn = getConnection();
  const [result] = await conn.execute(
    "INSERT INTO users (email) VALUES (?)",
    [email]
  );
  const insertId = (result as { insertId: number }).insertId;

  const user = await getUserById(insertId);
  if (!user) {
    throw new Error("Failed to load user immediately after creation");
  }
  return user;
}

/** Marks the email as confirmed the first time a magic link is redeemed. */
export async function markEmailVerified(id: number): Promise<void> {
  const conn = getConnection();
  await conn.execute(
    "UPDATE users SET email_verified_at = NOW() WHERE id = ? AND email_verified_at IS NULL",
    [id]
  );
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
    email_verified_at: row.email_verified_at,
    last_login: row.last_login,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
