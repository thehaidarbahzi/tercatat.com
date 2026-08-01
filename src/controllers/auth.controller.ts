import type { Request, Response, NextFunction } from "express";
import { getUserByMagicToken, getUserById, updateLastLogin } from "../services/user.service.js";
import { signToken } from "../utils/jwt.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createLog } from "../utils/logger.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import type { User } from "../types/index.js";

export async function magicLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { token } = req.body as { token: string };

    if (!token) {
      throw new ApiError(400, "Token is required");
    }

    const user = await getUserByMagicToken(token);

    if (!user) {
      throw new ApiError(401, "Invalid or expired magic token");
    }

    await updateLastLogin(user.id);

    const jwtToken = signToken({ sub: user.id, email: user.email });

    res.json({
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const user: User | null = await getUserById(req.user.sub);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      last_login: user.last_login,
      created_at: user.created_at,
    });
  } catch (err) {
    next(err);
  }
}
