/**
 * The official translations of the date pickers' words: where they come
 * from, how Android resources are read, `spec/strings/date-pickers.json`,
 * which pins them, and `src/components/DatePicker/internal/strings.ts`, which holds them.
 *
 * The site has no translations. Compose Material 3 and Material Components
 * for Android (MDC) ship Google's own in their Android resources: each word
 * comes from the first of its sources that has it.
 */
import { Schema, Struct } from "effect"

/** A repository of Android resources, pinned at a commit. */
export const Source = Schema.Struct({
  repository: Schema.String,
  branch: Schema.String,
  commit: Schema.String
})
export type Source = typeof Source.Type

/** `spec/strings/date-pickers.json`: the sources and, by BCP 47 tag, the words of each locale. */
export const Strings = Schema.Struct({
  sources: Schema.Record(Schema.String, Source),
  locales: Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.String))
})
export type Strings = typeof Strings.Type

/** The sources, at the commits first pinned. */
export const defaultSources = {
  compose: {
    repository: "androidx/androidx",
    branch: "androidx-main",
    commit: "e644fd530e4dac02ea41359ffc29d00ff118ba14"
  },
  mdc: {
    repository: "material-components/material-components-android",
    branch: "master",
    commit: "67afef0e27938ac5bba2d51e4fb0a6420a971eb8"
  }
} satisfies Record<string, Source>

export type SourceName = keyof typeof defaultSources

/** The resource files read from each source, relative to its root. */
export const resourceFiles: Record<SourceName, ReadonlyArray<string>> = {
  compose: ["compose/material3/material3/src/androidMain/res"],
  mdc: ["lib/java/com/google/android/material/datepicker/res", "lib/java/com/google/android/material/button/res"]
}

/**
 * The Android resource qualifiers read: every translation the sources have,
 * except English, which the library writes itself, and the pseudo-locales.
 * A qualifier a source lacks is skipped.
 */
export const qualifiers = [
  "af",
  "am",
  "ar",
  "as",
  "az",
  "b+es+419",
  "b+sr+Latn",
  "be",
  "bg",
  "bn",
  "bs",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "es",
  "es-rUS",
  "et",
  "eu",
  "fa",
  "fi",
  "fr",
  "fr-rCA",
  "gl",
  "gu",
  "hi",
  "hr",
  "hu",
  "hy",
  "in",
  "is",
  "it",
  "iw",
  "ja",
  "ka",
  "kk",
  "km",
  "kn",
  "ko",
  "ky",
  "lo",
  "lt",
  "lv",
  "mk",
  "ml",
  "mn",
  "mr",
  "ms",
  "my",
  "nb",
  "ne",
  "nl",
  "or",
  "pa",
  "pl",
  "pt",
  "pt-rBR",
  "pt-rPT",
  "ro",
  "ru",
  "si",
  "sk",
  "sl",
  "sq",
  "sr",
  "sv",
  "sw",
  "ta",
  "te",
  "th",
  "tl",
  "tr",
  "uk",
  "ur",
  "uz",
  "vi",
  "zh-rCN",
  "zh-rHK",
  "zh-rTW",
  "zu"
] as const

/**
 * The picker's words and the Android strings that translate them, first
 * choice first. `invalidDate` keeps its `%1$s`, the typed date.
 */
export const words = {
  selectDate: [["compose", "m3c_date_picker_title"]],
  selectDates: [["compose", "m3c_date_range_picker_title"]],
  selectedDate: [["compose", "m3c_date_picker_headline"]],
  enterDate: [["compose", "m3c_date_input_headline"]],
  enterDates: [["compose", "m3c_date_range_input_title"]],
  date: [
    ["compose", "m3c_date_input_label"],
    ["mdc", "mtrl_picker_text_input_date_hint"]
  ],
  startDate: [
    ["compose", "m3c_date_range_picker_start_headline"],
    ["mdc", "mtrl_picker_text_input_date_range_start_hint"]
  ],
  endDate: [
    ["compose", "m3c_date_range_picker_end_headline"],
    ["mdc", "mtrl_picker_text_input_date_range_end_hint"]
  ],
  confirm: [["mdc", "mtrl_picker_confirm"]],
  cancel: [["mdc", "mtrl_picker_cancel"]],
  save: [["mdc", "mtrl_picker_save"]],
  close: [["mdc", "mtrl_button_snackbar_close_content_description"]],
  previousMonth: [
    ["mdc", "mtrl_picker_prev_month_tooltip"],
    ["mdc", "mtrl_picker_a11y_prev_month"],
    ["compose", "m3c_date_picker_switch_to_previous_month"]
  ],
  nextMonth: [
    ["mdc", "mtrl_picker_next_month_tooltip"],
    ["mdc", "mtrl_picker_a11y_next_month"],
    ["compose", "m3c_date_picker_switch_to_next_month"]
  ],
  switchToInput: [
    ["compose", "m3c_date_picker_switch_to_input_mode"],
    ["mdc", "mtrl_picker_toggle_to_text_input_mode"]
  ],
  switchToCalendar: [
    ["compose", "m3c_date_picker_switch_to_calendar_mode"],
    ["mdc", "mtrl_picker_toggle_to_calendar_input_mode"]
  ],
  invalidDate: [["compose", "m3c_date_input_invalid_not_allowed"]]
} as const satisfies Record<string, ReadonlyArray<readonly [SourceName, string]>>

export type Word = keyof typeof words

/** `pt-rBR` → `pt-BR`, `b+sr+Latn` → `sr-Latn`; the legacy `iw`, `in` and `tl` become `he`, `id` and `fil`. */
export const tagOf = (qualifier: string): string => {
  const parts = qualifier.startsWith("b+") ? qualifier.slice(2).split("+") : qualifier.split("-r")
  const legacy: Record<string, string> = { iw: "he", in: "id", tl: "fil" }
  parts[0] = legacy[parts[0]!] ?? parts[0]!
  return parts.join("-")
}

/**
 * The locale a missing translation is taken from: the language for a
 * regional variant, as Android would, and Brazilian Portuguese for the
 * plain `pt` Compose has and MDC does not.
 */
export const parentOf = (tag: string): string | undefined =>
  tag === "pt" ? "pt-BR" : tag.includes("-") ? tag.slice(0, tag.lastIndexOf("-")) : undefined

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }

/** A resource string's text: outer quotes, `xliff:g` tags, escapes and entities removed. */
export const textOf = (raw: string): string => {
  let text = raw.replaceAll(/<\/?xliff:g[^>]*>/g, "").trim()
  if (text.startsWith('"') && text.endsWith('"')) text = text.slice(1, -1)
  else text = text.replaceAll(/\s+/g, " ")
  return text
    .replaceAll(/\\(['"@?])/g, "$1")
    .replaceAll("\\n", "\n")
    .replaceAll(/&(amp|lt|gt|quot|apos);/g, (_, name: string) => entities[name]!)
}

/** The strings of an Android `strings.xml`, by name. */
export const parseResources = (xml: string): ReadonlyMap<string, string> =>
  new Map(
    Array.from(xml.matchAll(/<string\s+name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g), ([, name, raw]) => [
      name!,
      textOf(raw!)
    ])
  )

/**
 * The words of every locale from the resources read, by source and tag, the
 * English ones under `""`. A word a locale lacks is its parent's. A string
 * still the same as the English one is untranslated, so the next choice is
 * taken if it is translated; a word no source has is left out.
 */
export const localesOf = (
  resources: Record<SourceName, ReadonlyMap<string, ReadonlyMap<string, string>>>
): Strings["locales"] => {
  const tags = qualifiers.map(tagOf).filter((tag) => resources.compose.has(tag) || resources.mdc.has(tag))
  const lookup = (tag: string | undefined, source: SourceName, name: string): string | undefined =>
    tag === undefined ? undefined : (resources[source].get(tag)?.get(name) ?? lookup(parentOf(tag), source, name))
  const locales: Record<string, Record<string, string>> = {}
  for (const tag of tags.toSorted()) {
    const locale: Record<string, string> = {}
    for (const [word, choices] of Object.entries(words)) {
      const found = choices.flatMap(([source, name]) => {
        const text = lookup(tag, source, name)
        return text === undefined ? [] : [{ text, translated: text !== resources[source].get("")?.get(name) }]
      })
      const chosen = found.find((choice) => choice.translated) ?? found[0]
      if (chosen !== undefined) locale[word] = chosen.text
    }
    locales[tag] = locale
  }
  return locales
}

/** `src/components/DatePicker/internal/strings.ts`. */
export const source = (strings: Strings): string => {
  const keys = Struct.keys(words)
  const rows = Object.entries(strings.locales).map(
    ([tag, locale]) => `  ${JSON.stringify(tag)}: ${JSON.stringify(keys.map((key) => locale[key] ?? null))}`
  )
  const provenance = Object.entries(strings.sources)
    .map(([name, { repository, commit }]) => `// ${name}: https://github.com/${repository}/tree/${commit}`)
    .join("\n")
  return `// The official translations of the date pickers' words, from spec/strings/date-pickers.json.
${provenance}
// Generated by scripts/cli.ts generate. Do not edit.

/** The words of each row, in order. */
export const keys = ${JSON.stringify(keys)} as const

/** By BCP 47 tag, the words in the order of \`keys\`; \`null\` where no source has one. */
export const locales: { readonly [tag: string]: ReadonlyArray<string | null> } = {
${rows.join(",\n")}
}
`
}
