import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["packages/*/test/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/test/conformance/**"],
    environment: "node",
    server: { deps: { inline: [/material-color-utilities/] } }
  }
})
