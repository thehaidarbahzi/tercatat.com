import type { NextFunction, Response } from "express";
import { getLogs } from "../services/log.service.js";
import { ApiError } from "../middleware/errorHandler.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function listLogs(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const { page, limit } = req.query as { page?: string; limit?: string };
    const result = await getLogs(
      req.user.sub,
      { page, limit }
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
}
