/**
 * A raw token table of the site, and how it becomes the compact token sets
 * committed in `spec/tokens/`.
 */
import { Schema } from "effect"
import type { Token, TokenSet } from "./Spec.ts"

const Color = Schema.Struct({
  red: Schema.optionalKey(Schema.Finite),
  green: Schema.optionalKey(Schema.Finite),
  blue: Schema.optionalKey(Schema.Finite),
  alpha: Schema.optionalKey(Schema.Finite)
})

const ResolvedValue = Schema.StructWithRest(
  Schema.Struct({
    color: Schema.optionalKey(Color),
    length: Schema.optionalKey(Schema.Struct({ value: Schema.optionalKey(Schema.Finite) }))
  }),
  [Schema.Record(Schema.String, Schema.Json)]
)
type ResolvedValue = typeof ResolvedValue.Type

const ReferenceNode = Schema.Struct({
  tokenName: Schema.optionalKey(Schema.String),
  value: Schema.optionalKey(Schema.Struct({ tokenName: Schema.optionalKey(Schema.String) }))
})

const Entry = Schema.Struct({
  contextTags: Schema.optionalKey(Schema.Array(Schema.String)),
  resolvedValue: Schema.optionalKey(ResolvedValue),
  referenceTree: Schema.optionalKey(Schema.Struct({ childNodes: Schema.optionalKey(Schema.Array(ReferenceNode)) }))
})
type Entry = typeof Entry.Type

/** The parts of a raw table (`_dsm/data/dsdb-m3/<version>/<type>.<id>.json`) that are read. */
export const RawTable = Schema.Struct({
  system: Schema.Struct({
    contextTagGroups: Schema.Array(
      Schema.Struct({ name: Schema.String, contextTagGroupName: Schema.optionalKey(Schema.String) })
    ),
    tags: Schema.Array(Schema.Struct({ name: Schema.String, tagName: Schema.String })),
    tokenSets: Schema.optionalKey(
      Schema.Array(Schema.Struct({ name: Schema.String, tokenSetName: Schema.String, displayName: Schema.String }))
    ),
    tokens: Schema.Array(Schema.Struct({ name: Schema.String, tokenName: Schema.String })),
    contextualReferenceTrees: Schema.Record(
      Schema.String,
      Schema.Struct({ contextualReferenceTree: Schema.optionalKey(Schema.Array(Entry)) })
    )
  })
})
export type RawTable = typeof RawTable.Type

// A web page is the public ("3p") baseline on the web, else a phone or desktop;
// these contexts are other platforms or an accessibility setting of one.
const foreign = new Set(["ios", "ios.bold", "tv", "auto", "bold"])

interface Mode {
  readonly key: string
  readonly dark: boolean
  readonly contrast?: "medium.contrast" | "high.contrast"
  /** The standard motion scheme, not the expressive default. */
  readonly standard?: boolean
}

const modes: ReadonlyArray<Mode> = [
  { key: "value", dark: false },
  { key: "mediumContrast", dark: false, contrast: "medium.contrast" },
  { key: "highContrast", dark: false, contrast: "high.contrast" },
  { key: "dark", dark: true },
  { key: "darkMediumContrast", dark: true, contrast: "medium.contrast" },
  { key: "darkHighContrast", dark: true, contrast: "high.contrast" },
  { key: "standardScheme", dark: false, standard: true }
]

// Both the motion schemes and the contrast levels name a tag "standard".
const tagNames = (system: RawTable["system"]): ReadonlyMap<string, string> => {
  const groups = new Map(system.contextTagGroups.map((group) => [group.name, group.contextTagGroupName]))
  return new Map(
    system.tags.map((tag) => {
      const group = groups.get(tag.name.split("/tags/")[0] ?? "")
      return [tag.name, group === "motion.scheme" ? `motion.${tag.tagName}` : tag.tagName]
    })
  )
}

// Bookkeeping of the design tool, not part of a value.
const bookkeeping = new Set(["revisionId", "createTime"])

const hex = (channel = 0) =>
  Math.round(channel * 255)
    .toString(16)
    .padStart(2, "0")

const simplify = (value: ResolvedValue | undefined): Schema.Json => {
  if (!value) return null
  if (value.color) {
    const { red, green, blue, alpha = 1 } = value.color
    const rgb = `#${hex(red)}${hex(green)}${hex(blue)}`
    return alpha === 1 ? rgb : `${rgb} ${Math.round(alpha * 100)}%`
  }
  if (value.length) return value.length.value ?? 0
  return Object.fromEntries(Object.entries(value).filter(([key]) => !bookkeeping.has(key)))
}

/** The token sets of one raw table, keyed by set name. */
export const compact = ({ system }: RawTable): Record<string, TokenSet> => {
  const tags = tagNames(system)
  const contextOf = (entry: Entry) => (entry.contextTags ?? []).map((tag) => tags.get(tag))
  const has =
    (...wanted: ReadonlyArray<string>) =>
    (entry: Entry) =>
      wanted.every((name) => contextOf(entry).includes(name))

  const pick = (entries: ReadonlyArray<Entry>, mode: Mode) => {
    const usable = entries.filter((entry) => {
      const context = contextOf(entry)
      return (
        !context.some((name) => name !== undefined && foreign.has(name)) &&
        context.includes("dark") === mode.dark &&
        context.includes("motion.standard") === (mode.standard ?? false) &&
        (["high.contrast", "medium.contrast"] as const).find((name) => context.includes(name)) === mode.contrast
      )
    })
    // Static fonts, not the variable-axis ones, are what the library ships.
    return (
      usable.find(has("3p", "static")) ??
      usable.find(has("3p")) ??
      usable.find(has("web")) ??
      usable.find(has("mobile")) ??
      usable.find(has("desktop")) ??
      usable.find((entry) => !contextOf(entry).includes("1p")) ??
      usable[0]
    )
  }

  const token = (name: string): Token => {
    const entries = system.contextualReferenceTrees[name]?.contextualReferenceTree ?? []
    let reference: string | undefined
    const values: Record<string, Schema.Json> = {}
    for (const mode of modes) {
      const entry = pick(entries, mode)
      if (!entry) continue
      const value = simplify(entry.resolvedValue)
      // A mode states only what differs from the default.
      if (mode.key !== "value" && JSON.stringify(value) === JSON.stringify(values["value"])) continue
      if (mode.key === "value") {
        const node = entry.referenceTree?.childNodes?.[0]
        reference = node?.value?.tokenName ?? node?.tokenName
      }
      values[mode.key] = value
    }
    return reference ? { reference, ...values } : values
  }

  const sets: Record<string, TokenSet> = {}
  for (const set of system.tokenSets ?? []) {
    const tokens = Object.fromEntries(
      system.tokens
        .filter((candidate) => candidate.name.startsWith(`${set.name}/`))
        .map((candidate) => [candidate.tokenName, token(candidate.name)])
    )
    if (Object.keys(tokens).length > 0) sets[set.tokenSetName] = { name: set.displayName, tokens }
  }
  return sets
}
