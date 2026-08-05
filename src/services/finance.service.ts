import { getConnection } from "../db/connection.js";
import type { ResultSetHeader } from "mysql2/promise";
import { ApiError } from "../middleware/errorHandler.js";
import { getOffset, parsePagination } from "../utils/pagination.js";
import type { Finance, FinanceType, PaginatedResult, PaginationQuery } from "../types/index.js";

interface FinanceRow {
  id: number;
  user_id: number;
  type: FinanceType;
  amount: number;
  description: string | null;
  category: string | null;
  created_at: Date;
  updated_at: Date;
}

function mapFinance(row: FinanceRow): Finance {
  return {
    id: row.id,
    user_id: row.user_id,
    type: row.type,
    amount: Number(row.amount),
    description: row.description,
    category: row.category,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getFinances(
  userId: number,
  paginationQuery: PaginationQuery
): Promise<PaginatedResult<Finance>> {
  const { page, limit } = parsePagination(paginationQuery);
  const offset = getOffset(page, limit);
  const conn = getConnection();

  const [rows] = await conn.execute(
    `SELECT id, user_id, type, amount, description, category, created_at, updated_at FROM finances WHERE user_id = ? ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    [userId]
  );

  const financeRows = rows as unknown as FinanceRow[];

  const [countRows] = await conn.execute(
    "SELECT COUNT(*) as count FROM finances WHERE user_id = ?",
    [userId]
  );

  const countResult = countRows as unknown as { count: number }[];
  const total = countResult[0]?.count ?? 0;

  return {
    data: financeRows.map(mapFinance),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

interface FinanceSummary {
  income: number;
  expense: number;
  balance: number;
}

export async function getFinanceSummary(userId: number): Promise<FinanceSummary> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT type, SUM(amount) as total FROM finances WHERE user_id = ? GROUP BY type",
    [userId]
  );

  const resultRows = rows as unknown as { type: FinanceType; total: number }[];

  let income = 0;
  let expense = 0;

  for (const row of resultRows) {
    if (row.type === "income") {
      income = Number(row.total);
    } else {
      expense = Number(row.total);
    }
  }

  return {
    income,
    expense,
    balance: income - expense,
  };
}

export interface CreateFinanceInput {
  type: FinanceType;
  amount: number;
  description?: string;
  category?: string;
}

export async function createFinance(userId: number, input: CreateFinanceInput): Promise<Finance> {
  const conn = getConnection();
  const [result] = await conn.execute<ResultSetHeader>(
    "INSERT INTO finances (user_id, type, amount, description, category) VALUES (?, ?, ?, ?, ?)",
    [
      userId,
      input.type,
      input.amount,
      input.description || null,
      input.category || null,
    ]
  );

  const finance = await getFinanceById(result.insertId, userId);
  if (!finance) {
    throw new ApiError(500, "Failed to create finance record");
  }

  return finance;
}

export async function getFinanceById(id: number, userId: number): Promise<Finance | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, user_id, type, amount, description, category, created_at, updated_at FROM finances WHERE id = ? AND user_id = ? LIMIT 1",
    [id, userId]
  );

  const financeRows = rows as unknown as FinanceRow[];

  if (financeRows.length === 0) {
    return null;
  }

  return mapFinance(financeRows[0]);
}

export interface UpdateFinanceInput {
  type?: FinanceType;
  amount?: number;
  description?: string;
  category?: string;
}

export async function updateFinance(
  id: number,
  userId: number,
  input: UpdateFinanceInput
): Promise<Finance | null> {
  const conn = getConnection();
  const updates: string[] = [];
  const values: (string | number | null)[] = [];

  if (input.type !== undefined) {
    updates.push("type = ?");
    values.push(input.type);
  }

  if (input.amount !== undefined) {
    updates.push("amount = ?");
    values.push(input.amount);
  }

  if (input.description !== undefined) {
    updates.push("description = ?");
    values.push(input.description || null);
  }

  if (input.category !== undefined) {
    updates.push("category = ?");
    values.push(input.category || null);
  }

  if (updates.length === 0) {
    return getFinanceById(id, userId);
  }

  const [result] = await conn.execute<ResultSetHeader>(
    `UPDATE finances SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`,
    [...values, id, userId]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getFinanceById(id, userId);
}

export async function deleteFinance(id: number, userId: number): Promise<boolean> {
  const conn = getConnection();
  const [result] = await conn.execute<ResultSetHeader>(
    "DELETE FROM finances WHERE id = ? AND user_id = ?",
    [id, userId]
  );

  return result.affectedRows > 0;
}
