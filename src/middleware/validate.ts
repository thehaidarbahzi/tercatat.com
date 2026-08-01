import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { ApiError } from "./errorHandler.js";

export function validateBody<T extends ZodSchema>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err: unknown) {
      if (err instanceof Error && "issues" in err) {
        const zodErr = err as { issues: { message: string }[] };
        next(new ApiError(400, zodErr.issues.map((i) => i.message).join("; ")));
        return;
      }
      next(err);
    }
  };
}
