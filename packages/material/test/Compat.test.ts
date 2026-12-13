// Stylesheet rules that keep the library within the support floor (README.md) and that
// the Baseline lint cannot express.
import { assert, describe, it } from "@effect/vitest"
import { readdirSync, readFileSync } from "node:fs"

const source = new URL("../src/", import.meta.url)
const sheets = readdirSync(source, { recursive: true, encoding: "utf8" })
  .filter((name) => name.endsWith(".css"))
  .map((name) => [name, readFileSync(new URL(name, source), "utf8")] as const)

describe("browser support", () => {
  it("finds every stylesheet", () => {
    assert.isAbove(sheets.length, 40)
  })

  it("every user-select has its -webkit- twin, which Safari needs", () => {
    for (const [name, css] of sheets) {
      for (const rule of css.match(/\{[^{}]*\}/g) ?? []) {
        for (const [, value] of rule.matchAll(/(?<![-\w])user-select:\s*([^;}]+)/g)) {
          assert.include(rule, `-webkit-user-select: ${value!.trim()}`, `${name}: ${rule}`)
        }
      }
    }
  })
})
