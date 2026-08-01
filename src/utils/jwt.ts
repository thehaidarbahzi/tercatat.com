import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import { config } from "../config/index.js";
import type { AuthPayload } from "../types/index.js";

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as StringValue,
  });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, config.jwt.secret) as unknown as AuthPayload;
}
