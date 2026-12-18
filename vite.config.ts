import { defineConfig } from "vite-plus";

// Formatting, linting, type checks and tests for every workspace.
const made = ["**/dist/**", "**/generated/**"];

export default defineConfig({
  fmt: {
    ignorePatterns: [...made, "pnpm-lock.yaml", "tests/clean-app.lock.yaml"],
  },
  lint: {
    ignorePatterns: made,
    plugins: ["typescript", "react", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  test: {
    include: ["{packages,starters,apps,examples,scripts,tests}/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", ...made],
  },
});
