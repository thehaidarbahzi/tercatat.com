import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";
import type { AuthPayload } from "../types/index.js";

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function authRequired(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
  } catch {
    // Invalid token — treat as unauthenticated
  }
  next();
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}
