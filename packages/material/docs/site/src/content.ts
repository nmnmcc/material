/**
 * Every document of the site, compiled by `MarkdownVite` at build time: the
 * home page, the guides, the component pages and the generated API reference,
 * and the live examples the pages embed with their source.
 */
import { Schema } from "effect"
import { Markdown } from "effect/ui/html"
import type { ThemeDemo } from "../../demos/Theme.ts"
import {
  type Category,
  ComponentFrontmatter,
  type ExtendedCategory,
  ExtendedFrontmatter,
  GuideFrontmatter,
  HomeFrontmatter
} from "../vocabulary.ts"

interface Module {
  readonly default: unknown
  readonly frontmatter: unknown
}

/** A page: its address segment, decoded front matter and document. */
export interface Page<F> {
  readonly slug: string
  readonly meta: F
  readonly document: Markdown.Document
}

const nameOf = (path: string) =>
  path
    .split("/")
    .at(-1)!
    .replace(/(\.ts)?\.md$/, "")

const page = <F>(schema: Schema.Decoder<F>, slug: string, module: Module): Page<F> => ({
  slug,
  meta: Schema.decodeUnknownSync(schema)(module.frontmatter),
  document: Markdown.decodeDocument(module.default)
})

const pages = <F extends { readonly title: string; readonly order?: number }>(
  schema: Schema.Decoder<F>,
  modules: Record<string, Module>
): ReadonlyArray<Page<F>> =>
  Object.entries(modules)
    .map(([path, module]) => page(schema, nameOf(path), module))
    .toSorted((a, b) => (a.meta.order ?? 1000) - (b.meta.order ?? 1000) || a.meta.title.localeCompare(b.meta.title))

export const home = page(HomeFrontmatter, "", await import("../../index.md"))

export const guides = pages(GuideFrontmatter, import.meta.glob<Module>("../../guides/*.md", { eager: true }))

export const components = pages(
  ComponentFrontmatter,
  import.meta.glob<Module>("../../components/*.md", { eager: true })
)

/** Components Material 3 has no page for, to specs of this library's own (`spec/extended/`). */
export const extended = pages(ExtendedFrontmatter, import.meta.glob<Module>("../../extended/*.md", { eager: true }))

/** The groups of the Extended index, in order. */
export const extendedCategories: ReadonlyArray<ExtendedCategory> = ["Charts", "Tables", "Communication", "Navigation"]

/** The groups of the components index, in order. */
export const categories: ReadonlyArray<Category> = [
  "Actions",
  "Selection",
  "Text input",
  "Communication",
  "Containment",
  "Navigation"
]

const apiModules = Object.entries(import.meta.glob<Module>("../../api/modules/**/*.md", { eager: true })).filter(
  ([path]) => !path.endsWith("/index.ts.md")
)

/** The generated API reference of each module, by module name. */
export const api = new Map(apiModules.map(([path, module]) => [nameOf(path), Markdown.decodeDocument(module.default)]))

/** The modules of `@nmnmcc/material/adaptive`, by name. */
export const adaptiveModules: ReadonlyArray<string> = apiModules
  .filter(([path]) => path.includes("/modules/adaptive/"))
  .map(([path]) => nameOf(path))
  .toSorted()

const exampleId = (path: string) => path.replace(/^.*\/examples\//, "").replace(/\.ts$/, "")

/** Live examples: each module exports `Example`, a component without props or events. */
export const examples = new Map(
  Object.entries(import.meta.glob<typeof ThemeDemo>("../../examples/**/*.ts", { eager: true, import: "Example" })).map(
    ([path, view]) => [exampleId(path), view]
  )
)

/** The source of each example, as the page shows it. */
export const exampleSources = new Map(
  Object.entries(
    import.meta.glob<string>("../../examples/**/*.ts", { eager: true, query: "?raw", import: "default" })
  ).map(([path, source]) => [exampleId(path), source.trimEnd()])
)
