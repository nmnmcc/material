/**
 * Syntax highlighting for the code the documentation shows. The grammars run
 * on the JavaScript regex engine, and colors are custom properties that
 * `site.css` maps to color roles, so code follows the theme.
 */
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import css from "shiki/langs/css.mjs"
import json from "shiki/langs/json.mjs"
import shell from "shiki/langs/shellscript.mjs"
import typescript from "shiki/langs/typescript.mjs"

const theme = createCssVariablesTheme({ name: "material", variablePrefix: "--code-", fontStyle: false })

const highlighter = await createHighlighterCore({
  themes: [theme],
  langs: [typescript, css, json, shell],
  engine: createJavaScriptRegexEngine()
})

const aliases: Record<string, string> = {
  ts: "typescript",
  sh: "shellscript",
  bash: "shellscript",
  shell: "shellscript"
}

/** A line of code: runs of text, each with the token that colors it, if any. */
export type Line = ReadonlyArray<readonly [text: string, token?: string]>

const cache = new Map<string, ReadonlyArray<Line>>()

/** Highlights `source`; a language without a grammar comes back uncolored. */
export const highlight = (source: string, language: string): ReadonlyArray<Line> => {
  const key = `${language}\n${source}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const lang = aliases[language] ?? language
  const lines: ReadonlyArray<Line> = highlighter.getLoadedLanguages().includes(lang)
    ? highlighter.codeToTokensBase(source, { lang, theme: "material" }).map((line) =>
        line.map((token) => {
          const name = token.color?.match(/--code-([\w-]+)/)?.[1]
          return name === undefined || name === "foreground"
            ? ([token.content] as const)
            : ([token.content, name] as const)
        })
      )
    : source.split("\n").map((text) => [[text] as const])
  cache.set(key, lines)
  return lines
}
