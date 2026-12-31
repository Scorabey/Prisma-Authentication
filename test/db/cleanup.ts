import { afterAll } from "vitest";
import { testDatabaseUrl } from "../../src/prisma/database-url.ts";
import { Client } from "pg";

afterAll(async () => {
  const client = new Client({ connectionString: testDatabaseUrl() });
  await client.connect();
  try {
    const { rows } = await client.query<{ name: string }>(
      `SELECT format('%I.%I', schemaname, tablename) AS name
FROM pg_tables WHERE schemaname = 'public'`,
    );
    if (rows.length) {
      await client.query(
        `TRUNCATE ${rows.map((r) => r.name).join(", ")} RESTART IDENTITY CASCADE`,
      );
    }
  } finally {
    await client.end();
  }
});
