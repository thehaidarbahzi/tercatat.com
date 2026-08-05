export type UserStatus = "active" | "inactive";

export interface User {
  id: number;
  email: string;
  name: string | null;
  magic_token: string | null;
  email_verified_at: Date | null;
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type TaskStatus = "pending" | "in_progress" | "completed";

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type FinanceType = "income" | "expense";

export interface Finance {
  id: number;
  user_id: number;
  type: FinanceType;
  amount: number;
  description: string | null;
  category: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface AgencyLog {
  id: number;
  user_id: number;
  action: string;
  details: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export interface AuthPayload {
  sub: number;
  email: string;
}

export interface PaginationQuery {
  page?: string | string[];
  limit?: string | string[];
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
