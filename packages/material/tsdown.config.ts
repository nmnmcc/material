import { defineConfig } from "tsdown"

// One output file per source module (`unbundle`), so an application ships only
// the components it imports. Stylesheets are copied as written: applications
// process them for their own targets.
export default defineConfig({
  entry: [
    "src/*.ts",
    "src/components/*/*.ts",
    "src/extended/*.ts",
    "src/extended/components/*/*.ts",
    "src/adaptive/*.ts",
    "src/adaptive/components/*/*.ts"
  ],
  root: "src",
  unbundle: true,
  platform: "browser",
  // The support floor (README.md, Browser support).
  target: ["chrome123", "edge123", "firefox128", "safari17.5", "ios17.5"],
  dts: true,
  sourcemap: true,
  clean: true,
  copy: [{ from: ["src/**/*.css"], to: "dist", flatten: false }],
  publint: true,
  attw: { profile: "esm-only", excludeEntrypoints: [/\.css$/] }
})
