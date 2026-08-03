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
  magicToken: {
    expirySeconds: parseInt(process.env.MAGIC_TOKEN_EXPIRY || "900", 10),
  },
  email: {
    smtpHost: process.env.SMTP_HOST || "",
    smtpPort: parseInt(process.env.SMTP_PORT || "587", 10),
    smtpSecure: process.env.SMTP_SECURE === "true",
    smtpUser: process.env.SMTP_USER || "",
    smtpPass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || "noreply@tercatat.com",
  },
  appUrl: process.env.APP_URL || "http://localhost:3000",
} as const;
