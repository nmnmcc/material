/**
 * The Markdown vocabulary of the documentation, shared by the build and the
 * view: the islands a page may place, and the front matter each kind of page
 * declares. The build rejects anything outside it. No component is imported
 * here, so the Vite config can load it.
 */
import { Schema } from "effect"

/** `::Name{...}` on its own line, or `:::Name{...}` ... `:::` around Markdown. */
export const Islands = {
  /** A live example, `docs/examples/<id>.ts`, above its source. */
  Example: Schema.Struct({ id: Schema.String }),
  /** A highlighted aside. */
  Callout: Schema.Struct({ tone: Schema.Literals(["note", "tip", "warning"]) })
}

/** `:Name[label]` inside a line. */
export const InlineIslands = {
  /** A key or chord, `:Kbd[Shift+Tab]`. */
  Kbd: Schema.Struct({})
}

/** The groups of the components index, by purpose. */
export const Category = Schema.Literals([
  "Actions",
  "Communication",
  "Containment",
  "Navigation",
  "Selection",
  "Text input"
])
export type Category = typeof Category.Type

/** The groups of the Extended index: components Material 3 has no page for. */
export const ExtendedCategory = Schema.Literals(["Charts", "Tables", "Communication", "Navigation"])
export type ExtendedCategory = typeof ExtendedCategory.Type

const Order = Schema.optionalKey(Schema.FiniteFromString)

export const HomeFrontmatter = Schema.Struct({ title: Schema.String, description: Schema.String })

export const GuideFrontmatter = Schema.Struct({ title: Schema.String, description: Schema.String, order: Order })

export const ComponentFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  category: Category,
  /** The module: `@nmnmcc/material/<module>`. */
  module: Schema.String,
  /** The page of every variant, `docs/demos`. */
  demo: Schema.optionalKey(Schema.String),
  order: Order
})

export const ExtendedFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  category: ExtendedCategory,
  /** The module: `@nmnmcc/material/extended/<module>`. */
  module: Schema.String,
  /** The page of every variant, `docs/demos`. */
  demo: Schema.optionalKey(Schema.String),
  order: Order
})

/** What docgen writes at the top of each API page. */
export const ApiFrontmatter = Schema.Struct({
  title: Schema.String,
  nav_order: Schema.optionalKey(Schema.FiniteFromString),
  parent: Schema.optionalKey(Schema.String),
  has_children: Schema.optionalKey(Schema.String),
  permalink: Schema.optionalKey(Schema.String)
})

export const frontmatter = [
  { files: "index.md", schema: HomeFrontmatter },
  { files: "guides/**", schema: GuideFrontmatter },
  { files: "components/**", schema: ComponentFrontmatter },
  { files: "extended/**", schema: ExtendedFrontmatter },
  { files: "api/**", schema: ApiFrontmatter }
]
