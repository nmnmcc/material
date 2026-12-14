// The web gets all of Material, not a reduced version
// (https://m3.material.io/foundations/layout/breakpoints: "These apply to
// Android and web"). Guidance written for Android or for some devices is built
// with the web API that does the same thing. Nothing is left out because the
// web usually does it another way, because the browser does it another way,
// or because it is work; for now, gaps only effect/ui/kit can close are left
// as they are. A module's **Deviations** paragraph covers only what the site
// leaves out or contradicts, and names what the module follows instead. No guide lists what is "not covered". This file checks the words
// those shortcuts are written in, so none comes back unnoticed.
import { assert, describe, it } from "@effect/vitest"
import { readdirSync, readFileSync } from "node:fs"

const files = (dir: URL, extension: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(extension))
    .map((name) => ({ name, text: readFileSync(new URL(name, dir), "utf8") }))

const sources = files(new URL("../src/", import.meta.url), ".ts")
const guides = files(new URL("../docs/", import.meta.url), ".md").filter(({ name }) => !name.startsWith("api/"))

/** Each module's **Deviations** paragraph, without the comment's stars. */
const deviations = sources.flatMap(({ name, text }) => {
  const lines = text.split("\n")
  const start = lines.findIndex((line) => line.includes("**Deviations**"))
  if (start === -1) return []
  const paragraph: Array<string> = []
  for (const line of lines.slice(start)) {
    const content = line.replace(/^\s*\*\/?\s?/, "").trim()
    if (content === "" || content === "/") break
    paragraph.push(content)
  }
  return [{ name, text: paragraph.join(" ").replace("**Deviations**", "").trim() }]
})

/** Reasons a deviation may never give: each one means the work is not done. */
const SHORTCUTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/(?<!material-)\bweb\b/i, "the web is one more Material platform"],
  [/\bbrowser'?s?\b/i, "the browser's default is not a Material behaviour"],
  [/\bAndroid only\b|\bonly (?:on|for) Android\b/i, "Android guidance is built with the web API that does the same"],
  [/\bnot (?:built|drawn|handled|implemented|covered|offered|supported)\b/i, "build it"],
  [/\b(?:has|have) no component\b/i, "build the component"]
]

// An absence is a deviation only when the site is silent or contradicts
// itself, so a sentence that states one names the source it follows.
const ABSENCE = /\b(?:has|have|takes) no\b|\b(?:do|does)(?:n't| not)\b|\bisn't\b|\bwithout\b/i
const SOURCE = /\b(?:site|specs?|tokens?|diagrams?|guidelines?|Compose|material-web|androidx|Chart\.js|Material 3)\b/

describe("fidelity", () => {
  it("reads every module's deviations", () => {
    assert.isAbove(deviations.length, 30)
  })

  it("gives no deviation a shortcut for a reason", () => {
    const found = deviations.flatMap(({ name, text }) =>
      SHORTCUTS.filter(([pattern]) => pattern.test(text)).map(([pattern, fix]) => `${name}: ${pattern} (${fix})`)
    )
    assert.deepStrictEqual(found, [])
  })

  it("names the source of every absence", () => {
    const found = deviations.flatMap(({ name, text }) =>
      text
        .split(/(?<=\.)\s+/)
        .filter((sentence) => ABSENCE.test(sentence) && !SOURCE.test(sentence))
        .map((sentence) => `${name}: ${sentence}`)
    )
    assert.deepStrictEqual(found, [])
  })

  it("lists nothing as left out in the guides", () => {
    const found = guides.flatMap(({ name, text }) =>
      text
        .split("\n")
        .filter(
          (line) =>
            /^#+ .*\b(?:not covered|limitations?|not supported|unsupported|out of scope|known issues|caveats)\b/i.test(
              line
            ) || /\bAndroid only\b|\bonly (?:on|for) Android\b|\bweb layouts\b/i.test(line)
        )
        .map((line) => `${name}: ${line}`)
    )
    assert.deepStrictEqual(found, [])
  })

  it("calls no guidance Android-only in the sources", () => {
    const found = sources
      .filter(({ text }) => /\bAndroid only\b|\bonly (?:on|for) Android\b|\bweb layouts\b/i.test(text))
      .map(({ name }) => name)
    assert.deepStrictEqual(found, [])
  })
})
