/**
 * Database setup utility for test environment.
 * Creates and initializes a dedicated test database with Prisma migrations.
 */
import { execSync } from "node:child_process";
import databaseUrl, { testDatabaseUrl } from "../../src/prisma/database-url.ts";
import { Client } from "pg";
import { InternalServerErrorException } from "@nestjs/common";

/**
 * Extracts database name from a connection URL.
 * @param url - The PostgreSQL connection string
 * @returns Database name (path part without leading slash)
 */
const dbName = (url: string) => new URL(url).pathname.slice(1);

/**
 * Name of the test database used for isolated testing.
 */
const testDb = dbName(testDatabaseUrl());

/**
 * Helper function to execute admin-level SQL queries on the test database
 * using a PostgreSQL client with proper connection lifecycle management.
 * @param sql - The SQL query to execute
 */
async function adminQuery(sql: string) {
  const client = new Client({ connectionString: databaseUrl() });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

/**
 * Drops the test database if it exists.
 * Uses FORCE mode to ensure deletion even if database is in use.
 */
const drop = () => adminQuery(`DROP DATABASE IF EXISTS ${testDb} WITH (FORCE)`);

/**
 * Database setup function - creates and initializes test database before tests run.
 * Returns the drop function for cleanup after tests complete.
 * @returns Function to drop/teardown the test database
 */
export default async function setup() {
  // Prevent tests from accidentally using production database
  if (testDb === dbName(databaseUrl()))
    throw new InternalServerErrorException(
      "Test database must not coincide with main database",
    );

  await drop();                          // Remove old test DB if exists
  await adminQuery(`CREATE DATABASE ${testDb}`);  // Create fresh test DB

  // Emit Prisma contract migrations for the test environment
  execSync("npx prisma contract emit", { stdio: "inherit" });

  // Initialize database schema based on generated migration files
  execSync(`npx prisma db init --db "${testDatabaseUrl()}"`, {
    stdio: "inherit",
  });

  return drop;                          // Return teardown function
}
