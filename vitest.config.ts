import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      // Cover the pure-function helpers that have unit tests. Server-only
      // / route code paths are exercised by integration + manual smoke
      // tests rather than unit tests (mocking Next + Supabase in unit
      // tests buys us very little signal relative to the maintenance).
      include: ["src/lib/**/*.ts"],
      exclude: ["src/lib/**/*.test.ts", "src/lib/supabase/database.types.ts"],
      // Floor thresholds — if these drop, something was deleted without
      // updating the tests. They are intentionally conservative because
      // we don't unit-test the Supabase / Next glue (only the helpers).
      // Tune up only when more helpers gain dedicated test coverage.
      thresholds: {
        lines: 60,
        functions: 55,
        branches: 55,
        statements: 60,
      },
    },
  },
});
