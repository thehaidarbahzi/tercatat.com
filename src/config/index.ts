import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  database: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306", 10),
    user: process.env.DB_USER || "user",
    password: process.env.DB_PASSWORD || "user",
    database: process.env.DB_NAME || "tercatat_db",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "dev-secret-change-me",
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  },
  pagination: {
    defaultLimit: parseInt(process.env.DEFAULT_PAGE_SIZE || "20", 10),
    maxLimit: parseInt(process.env.MAX_PAGE_SIZE || "100", 10),
  },
} as const;
