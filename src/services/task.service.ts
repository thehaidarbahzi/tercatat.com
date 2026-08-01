import { getConnection } from "../db/connection.js";
import type { ResultSetHeader } from "mysql2/promise";
import { ApiError } from "../middleware/errorHandler.js";
import { getOffset, parsePagination } from "../utils/pagination.js";
import type { PaginatedResult, PaginationQuery, Task, TaskStatus } from "../types/index.js";

interface TaskRow {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description,
    status: row.status,
    due_date: row.due_date,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getTasks(
  userId: number,
  filters: { status?: string; dueDate?: string },
  paginationQuery: PaginationQuery
): Promise<PaginatedResult<Task>> {
  const { page, limit } = parsePagination(paginationQuery);
  const offset = getOffset(page, limit);
  const conn = getConnection();

  const conditions: string[] = ["user_id = ?"];
  const params: (string | number)[] = [userId];

  if (filters.status) {
    conditions.push("status = ?");
    params.push(filters.status);
  }

  if (filters.dueDate) {
    conditions.push("DATE(due_date) = ?");
    params.push(filters.dueDate);
  }

  const whereClause = conditions.join(" AND ");

  const [rows] = await conn.execute(
    `SELECT SQL_CALC_FOUND_ROWS id, user_id, title, description, status, due_date, created_at, updated_at
     FROM tasks WHERE ${whereClause}
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const taskRows = rows as unknown as TaskRow[];

  const [countRows] = await conn.execute(
    "SELECT FOUND_ROWS() as count"
  );

  const countResult = countRows as unknown as { count: number }[];
  const total = countResult[0]?.count ?? 0;

  return {
    data: taskRows.map(mapTask),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getTaskById(id: number, userId: number): Promise<Task | null> {
  const conn = getConnection();
  const [rows] = await conn.execute(
    "SELECT id, user_id, title, description, status, due_date, created_at, updated_at FROM tasks WHERE id = ? AND user_id = ? LIMIT 1",
    [id, userId]
  );

  const taskRows = rows as unknown as TaskRow[];

  if (taskRows.length === 0) {
    return null;
  }

  return mapTask(taskRows[0]);
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string;
}

export async function createTask(userId: number, input: CreateTaskInput): Promise<Task> {
  const conn = getConnection();
  const [result] = await conn.execute<ResultSetHeader>(
    "INSERT INTO tasks (user_id, title, description, status, due_date) VALUES (?, ?, ?, ?, ?)",
    [
      userId,
      input.title,
      input.description || null,
      input.status || "pending",
      input.due_date || null,
    ]
  );

  const task = await getTaskById(result.insertId, userId);
  if (!task) {
    throw new ApiError(500, "Failed to create task");
  }

  return task;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string;
}

export async function updateTask(
  id: number,
  userId: number,
  input: UpdateTaskInput
): Promise<Task | null> {
  const conn = getConnection();
  const updates: string[] = [];
  const values: (string | number | null)[] = [];

  if (input.title !== undefined) {
    updates.push("title = ?");
    values.push(input.title);
  }

  if (input.description !== undefined) {
    updates.push("description = ?");
    values.push(input.description || null);
  }

  if (input.status !== undefined) {
    updates.push("status = ?");
    values.push(input.status);
  }

  if (input.due_date !== undefined) {
    updates.push("due_date = ?");
    values.push(input.due_date || null);
  }

  if (updates.length === 0) {
    return getTaskById(id, userId);
  }

  const [result] = await conn.execute<ResultSetHeader>(
    `UPDATE tasks SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`,
    [...values, id, userId]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getTaskById(id, userId);
}

export async function deleteTask(id: number, userId: number): Promise<boolean> {
  const conn = getConnection();
  const [result] = await conn.execute<ResultSetHeader>(
    "DELETE FROM tasks WHERE id = ? AND user_id = ?",
    [id, userId]
  );

  return result.affectedRows > 0;
}
