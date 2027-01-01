import { defineConfig } from "vitest/config";
import swc from "unplugin-swc";
import { testDatabaseUrl } from "./src/prisma/database-url";

export default defineConfig({
  oxc: false,
  plugins: [swc.vite({ module: { type: "es6" } })],
  test: {
    include: ["test/**/*.spec.ts", "test/**/*.unit-spec.ts"],
    env: { DATABASE_URL: testDatabaseUrl(), APP_URL: "http://localhost:3000" },
    globalSetup: ["./test/db/global-setup.ts"],
    setupFiles: ["./test/db/cleanup.ts"],
    fileParallelism: false,
    hookTimeout: 30_000,
  },
});
