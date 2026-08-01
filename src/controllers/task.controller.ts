import type { NextFunction, Request, Response } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../services/task.service.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createLog } from "../utils/logger.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function listTasks(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const { status, dueDate, page, limit } = req.query as {
      status?: string;
      dueDate?: string;
      page?: string;
      limit?: string;
    };
    const result = await getTasks(
      req.user.sub,
      { status, dueDate },
      { page, limit }
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTask(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const id = parseInt(req.params.id as string, 10);
    if (Number.isNaN(id)) {
      throw new ApiError(400, "Invalid task ID");
    }

    const task = await getTaskById(id, req.user.sub);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const task = await createTask(req.user.sub, req.body);
    await createLog(req.user.sub, "task.created", `Task created: ${task.title}`);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

export async function update(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const id = parseInt(req.params.id as string, 10);
    if (Number.isNaN(id)) {
      throw new ApiError(400, "Invalid task ID");
    }

    const task = await updateTask(id, req.user.sub, req.body);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    await createLog(req.user.sub, "task.updated", `Task updated: ${task.title}`);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function remove(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const id = parseInt(req.params.id as string, 10);
    if (Number.isNaN(id)) {
      throw new ApiError(400, "Invalid task ID");
    }

    const deleted = await deleteTask(id, req.user.sub);
    if (!deleted) {
      throw new ApiError(404, "Task not found");
    }

    await createLog(req.user.sub, "task.deleted", `Task deleted: ${id}`);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
