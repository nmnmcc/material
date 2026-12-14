/**
 * Points the "Source" links of the generated API reference at the right file.
 * docgen joins its `srcLink` with a module's file name only, which drops the
 * folders of a module below `src/`, such as `components/<Name>/` or
 * `extended/`.
 *
 * Run after docgen: `node scripts/api-links.ts`.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"

const modules = new URL("../docs/api/modules/", import.meta.url)

for (const page of readdirSync(modules, { recursive: true, encoding: "utf8" })) {
  if (!page.endsWith(".ts.md") || !page.includes("/")) continue
  const source = page.replace(/\.md$/, "")
  const name = source.split("/").at(-1)!
  const file = new URL(page, modules)
  const text = readFileSync(file, "utf8")
  const fixed = text.replaceAll(`/src/${name}#`, `/src/${source}#`)
  if (fixed !== text) writeFileSync(file, fixed)
}
