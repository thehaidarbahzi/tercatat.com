import type { NextFunction, Request, Response } from "express";
import {
  createFinance,
  deleteFinance,
  getFinanceById,
  getFinanceSummary,
  getFinances,
  updateFinance,
} from "../services/finance.service.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createLog } from "../utils/logger.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function listFinances(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const { page, limit } = req.query as { page?: string; limit?: string };
    const result = await getFinances(
      req.user.sub,
      { page, limit }
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getSummary(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const summary = await getFinanceSummary(req.user.sub);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}

export async function getFinance(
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
      throw new ApiError(400, "Invalid finance ID");
    }

    const finance = await getFinanceById(id, req.user.sub);
    if (!finance) {
      throw new ApiError(404, "Finance record not found");
    }

    res.json(finance);
  } catch (err) {
    next(err);
  }
}

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const finance = await createFinance(req.user.sub, req.body);
    await createLog(
      req.user.sub,
      "finance.created",
      `Finance created: ${finance.type} ${finance.amount}`
    );
    res.status(201).json(finance);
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
      throw new ApiError(400, "Invalid finance ID");
    }

    const finance = await updateFinance(id, req.user.sub, req.body);
    if (!finance) {
      throw new ApiError(404, "Finance record not found");
    }

    await createLog(req.user.sub, "finance.updated", `Finance updated: ${id}`);
    res.json(finance);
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
      throw new ApiError(400, "Invalid finance ID");
    }

    const deleted = await deleteFinance(id, req.user.sub);
    if (!deleted) {
      throw new ApiError(404, "Finance record not found");
    }

    await createLog(req.user.sub, "finance.deleted", `Finance deleted: ${id}`);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
