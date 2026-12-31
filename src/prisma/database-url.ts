import { InternalServerErrorException } from "@nestjs/common";
import { readFileSync } from "node:fs";

function buildUrl(dbName?: string) {
  const file = process.env.DB_PASSWORD_FILE;
  if (!file) {
    const value = process.env.DATABASE_URL;
    if (!value)
      throw new InternalServerErrorException("DATABASE_URL is not set");
    if (!dbName) return value;

    const url = new URL(value);
    url.pathname = `/${dbName}`;
    return url.toString();
  }

  const password = encodeURIComponent(readFileSync(file, "utf8").trim());
  const {
    DB_USER = "postgres",
    DB_NAME = "postgres",
    DB_HOST = "db",
  } = process.env;
  return `postgresql://${DB_USER}:${password}@${DB_HOST}:5432/${dbName ?? DB_NAME}`;
}

export const testDatabaseUrl = () => buildUrl("test");

export default function databaseUrl(): string {
  return buildUrl();
}
