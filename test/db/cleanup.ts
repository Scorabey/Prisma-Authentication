/**
 * Database cleanup function - runs after all tests complete.
 * Truncates all test tables to reset data while preserving schema and migrations.
 * Uses RESTART IDENTITY CASCADE to reset auto-incrementing IDs across related tables.
 */
import { afterAll } from "vitest";
import { testDatabaseUrl } from "../../src/prisma/database-url.ts";
import { Client } from "pg";

afterAll(async () => {
  const client = new Client({ connectionString: testDatabaseUrl() });
  await client.connect();
  try {
    // Query all public schema tables to get their fully qualified names
    // Format '%I.%I' escapes special characters (e.g., quotes in table names)
    const { rows } = await client.query<{ name: string }>(
      `SELECT format('%I.%I', schemaname, tablename) AS name
      FROM pg_tables WHERE schemaname = 'public'`,
    );

    // If tables exist, truncate them to reset all data
    if (rows.length) {
      await client.query(
        `TRUNCATE ${rows.map((r) => r.name).join(", ")} RESTART IDENTITY CASCADE`,
      );
    }
  } finally {
    await client.end();
  }
});

/**
 * Why truncate instead of DROP?
 * - Preserves schema structure, triggers, constraints, and indexes
 * - Faster than DROP for large databases
 * - Keeps test database in a consistent state without manual recreation
 */
