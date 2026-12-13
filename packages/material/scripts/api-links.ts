/**
 * Points the "Source" links of the generated API reference at the right file.
 * docgen joins its `srcLink` with a module's file name only, which drops the
 * `components/<Name>/` folder of a component.
 *
 * Run after docgen: `node scripts/api-links.ts`.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"

const modules = new URL("../docs/api/modules/components/", import.meta.url)

for (const name of readdirSync(modules)) {
  const file = new URL(`${name}/${name}.ts.md`, modules)
  const text = readFileSync(file, "utf8")
  const fixed = text.replaceAll(`/src/${name}.ts#`, `/src/components/${name}/${name}.ts#`)
  if (fixed !== text) writeFileSync(file, fixed)
}
