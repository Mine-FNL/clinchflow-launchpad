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
      // Floor thresholds sitting just under the measured totals
      // (lines 100%, statements 99.14%, functions 100%, branches 98.76%).
      // If these drop, something lost its tests. The remaining uncovered
      // lines are defensive branches that real inputs cannot reach
      // (rate-limit.ts:41/54, email/render.ts:74).
      thresholds: {
        lines: 99,
        functions: 99,
        branches: 97,
        statements: 98,
      },
    },
  },
});
