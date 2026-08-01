import mysql from "mysql2/promise";
import { config } from "../config/index.js";

let pool: mysql.Pool | null = null;

export function getConnection(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 10,
      idleTimeout: 60000,
      queueLimit: 0,
    });
  }
  return pool;
}

export async function initDatabase(): Promise<void> {
  const conn = await getConnection().getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`__schema_version\` (
        version INT PRIMARY KEY
      )
    `);
    const [rows] = await conn.query(
      "SELECT version FROM __schema_version ORDER BY version DESC LIMIT 1"
    ) as unknown as import("mysql2/promise").RowDataPacket[];

    if (rows.length > 0) {
      return;
    }

    const schema = await import("node:fs").then((fs) =>
      fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf-8")
    );

    const statements = schema
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await conn.query(stmt);
    }

    await conn.query("INSERT INTO __schema_version (version) VALUES (1)");
  } finally {
    conn.release();
  }
}
