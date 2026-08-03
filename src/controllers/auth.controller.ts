import type { Request, Response, NextFunction } from "express";
import { getUserByMagicToken, getUserById, getUserByEmail, updateLastLogin } from "../services/user.service.js";
import { createMagicToken, validateMagicToken, consumeMagicToken } from "../services/magicToken.service.js";
import { signToken } from "../utils/jwt.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createLog } from "../utils/logger.js";
import { sendMagicLinkEmail } from "../utils/email.js";
import { config } from "../config/index.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import type { User } from "../types/index.js";

export async function requestMagicLink(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = req.body as { email: string };

    if (!email) {
      throw new ApiError(400, "Email is required");
    }

    const user = await getUserByEmail(email);

    if (!user) {
      res.json({ message: "If the email exists, a magic link has been sent." });
      return;
    }

    const token = await createMagicToken(user.id);
    const magicLink = `${config.appUrl}/auth/callback?token=${token}`;

    await sendMagicLinkEmail(user.email, magicLink);

    res.json({
      message: "If the email exists, a magic link has been sent.",
      magic_link: magicLink,
    });
  } catch (err) {
    next(err);
  }
}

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

    const result = await validateMagicToken(token);

    if (!result) {
      throw new ApiError(401, "Invalid, expired, or already used magic token");
    }

    const { user } = result;

    await consumeMagicToken(token);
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
