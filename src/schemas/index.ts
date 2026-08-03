import { z } from "zod";

export const magicLoginSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const requestMagicLinkSchema = z.object({
  email: z.string().email("Valid email is required"),
});

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  due_date: z.string().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  due_date: z.string().optional(),
});

export const createFinanceSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().min(0, "Amount must be positive"),
  description: z.string().optional(),
  category: z.string().optional(),
});

export const updateFinanceSchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  amount: z.number().min(0).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
});
