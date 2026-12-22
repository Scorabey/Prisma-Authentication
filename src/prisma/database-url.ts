import { readFileSync } from "node:fs"

export default function databaseUrl(): string {
  const file = process.env.DB_PASSWORD_FILE
  if (!file) return process.env.DATABASE_URL!

  const password = encodeURIComponent(readFileSync(file, "utf8").trim());
  const { DB_USER = "postgres", DB_NAME = "postgres", DB_HOST = "db" } = process.env;
  return `postgresql://${DB_USER}:${password}@${DB_HOST}:5432/${DB_NAME}`
}
