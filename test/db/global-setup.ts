import { execSync } from "node:child_process";
import databaseUrl, { testDatabaseUrl } from "../../src/prisma/database-url.ts";
import { Client } from "pg";
import { InternalServerErrorException } from "@nestjs/common";

const dbName = (url: string) => new URL(url).pathname.slice(1);
const testDb = dbName(testDatabaseUrl());

async function adminQuery(sql: string) {
  const client = new Client({ connectionString: databaseUrl() });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

const drop = () => adminQuery(`DROP DATABASE IF EXISTS ${testDb} WITH (FORCE)`);

export default async function setup() {
  if (testDb === dbName(databaseUrl()))
    throw new InternalServerErrorException(
      "Test database must not coincide with main database",
    );

  await drop();
  await adminQuery(`CREATE DATABASE ${testDb}`);

  execSync("npx prisma contract emit", { stdio: "inherit" });
  execSync(`npx prisma db init --db "${testDatabaseUrl()}"`, {
    stdio: "inherit",
  });

  return drop;
}
