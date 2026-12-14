import { recommended } from "@effect/tsgo/oxlint-presets"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [recommended],
  plugins: ["typescript", "unicorn", "oxc", "import", "vitest"],
  categories: { correctness: "error", suspicious: "error", perf: "error" },
  options: { typeAware: true },
  env: { browser: true, es2024: true },
  ignorePatterns: [
    "**/dist/**",
    "**/spec/**",
    "**/internal/baseline.ts",
    "**/DatePicker/internal/strings.ts",
    "**/docs/api/**"
  ],
  rules: {
    // `effect/ui` is experimental as a whole, and the library is built on it.
    "effecttsgo/experimental-api-usage": "off",
    "effecttsgo/unstable-api-usage": "off",
    // TypeScript already checks that every path returns.
    "typescript/consistent-return": "off",
    // `_tag` discriminates Effect's tagged unions.
    "eslint/no-underscore-dangle": ["error", { allow: ["_tag"] }],
    // Stylesheets are imported for their side effect.
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
    // `close` and `assertClosed` are the Shapes tests' own assertion helpers.
    "vitest/expect-expect": [
      "error",
      { assertFunctionNames: ["expect", "expectTypeOf", "assert", "assertType", "close", "assertClosed"] }
    ]
  },
  overrides: [
    {
      // Browser specs and scripts drive one page or host: awaits are sequential on purpose.
      files: ["**/conformance/**", "**/scripts/**"],
      env: { node: true },
      rules: { "eslint/no-await-in-loop": "off" }
    }
  ]
})
