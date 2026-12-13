import { markdown } from "effect/ui/html/MarkdownVite"
import { defineConfig } from "vite"
import { InlineIslands, Islands, frontmatter } from "./site/vocabulary.ts"

// The support floor (README.md, Browser support). A lower CSS target would make
// the minifier rewrite `light-dark()` and break theme switching.
const floor = ["chrome123", "edge123", "firefox128", "safari17.5", "ios17.5"]

// The path the site is served under: "/" for the copy in the package,
// "/material/" on GitHub Pages (DOCS_BASE).
const base = process.env["DOCS_BASE"] ?? "/"

export default defineConfig({
  base,
  plugins: [markdown({ islands: Islands, inlineIslands: InlineIslands, frontmatter })],
  build: { target: floor, outDir: "../dist/docs", emptyOutDir: true },
  server: { port: 47391, strictPort: true }
})
