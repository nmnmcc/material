/**
 * The pages of the documentation: home, guides, the components index and a
 * page per component, and the API reference.
 */
import type { View } from "effect/ui"
import type { Html, Markdown } from "effect/ui/html"
import { Card, CardContent, CardHeadline, CardLink, CardSupportingText } from "@nmnmcc/material/Card"
import { Tabs } from "@nmnmcc/material/Tabs"
import { TreeView } from "@nmnmcc/material/extended/TreeView"
import { className } from "@nmnmcc/material/Typography"
import { catalog, type DemoId } from "../../demos/catalog.ts"
import { renderDemo } from "../../demos/registry.ts"
import {
  adaptiveModules,
  api,
  categories,
  components,
  extended,
  extendedCategories,
  guides,
  home,
  type Page
} from "./content.ts"
import { highlight } from "./Highlight.ts"
import { Code } from "./Code.ts"
import { anchor, Doc, outline, plainText } from "./Markdown.ts"
import { ComponentTab } from "./routes.ts"
import {
  apiHref,
  componentHref,
  extendedHref,
  extendedModules,
  foundations,
  guideHref,
  headingTree,
  nested
} from "./Shell.ts"

const isDemo = (id: string): id is DemoId => catalog.some((demo) => demo.id === id)

/** The first paragraph of a document, as plain text. */
export const summary = (document: Markdown.Document | undefined) => {
  const first = document?.blocks.find((block) => block._tag === "Paragraph")
  return first?._tag === "Paragraph" ? plainText(first.content) : ""
}

/** A document without the title it may open with, which the page header shows. */
const body = (document: Markdown.Document): Markdown.Document => {
  const [first, ...rest] = document.blocks
  return first?._tag === "Heading" && first.level === 1 ? { blocks: rest } : document
}

const Header = <M>(
  h: Html.H<M>,
  options: {
    readonly title: string
    readonly description?: string | undefined
    readonly extra?: View.Children<M, never>
  }
) =>
  Card(h, { variant: "filled" })
    .class("page-header")
    .children(
      h.h1.class("page-header__title").children(options.title),
      options.description === undefined || options.description === ""
        ? null
        : h.p.class("page-header__description", className("titleLarge")).children(options.description),
      ...(options.extra ?? [])
    )

/**
 * "On this page": the heading picked, and a pick of one, by its id in
 * `headingTree`.
 */
export interface Contents<M> {
  readonly heading: string | null
  readonly onHeading: (id: string) => M
}

/**
 * A document, with "On this page" beside it on wide windows: a tree view of
 * its headings where they nest, a list of them where they don't.
 */
const Article = <M>(h: Html.H<M>, document: Markdown.Document, contents: Contents<M>) => {
  const headings = outline(document)
  const tree = headingTree(document)
  if (nested(tree))
    return h.div.class("page-body", "page-body--tree").children(
      h.div.class("page-content").children(Doc(h, document)),
      h.nav
        .class("page-contents", "page-contents--tree")
        .attr("aria-label", "On this page")
        .children(
          h.p.class(className("labelMedium")).children("On this page"),
          TreeView(h, {
            key: "contents",
            label: "Headings",
            items: tree,
            initialExpanded: tree.flatMap((item) => (item.children === undefined ? [] : [item.id])),
            selection: "single",
            selected: contents.heading === null ? [] : [contents.heading],
            onSelect: (ids) => contents.onHeading(ids[0] ?? ""),
            density: -3
          })
        )
    )
  return h.div.class("page-body").children(
    h.div.class("page-content").children(Doc(h, document)),
    headings.length < 2
      ? null
      : h.nav
          .class("page-contents")
          .attr("aria-label", "On this page")
          .children(
            h.p.class(className("labelMedium")).children("On this page"),
            h.ul(
              headings.map((text) =>
                h.li.key(text).children(
                  h.a
                    .class(className("bodyMedium"))
                    .attr("href", `#${anchor(text)}`)
                    .children(text)
                )
              )
            )
          )
  )
}

interface CardItem {
  readonly key: string
  readonly title: string
  readonly description: string
  readonly href: string
}

const Cards = <M>(h: Html.H<M>, items: ReadonlyArray<CardItem>) =>
  h.div.class("page-cards").children(
    items.map((item) =>
      Card(h, { variant: "filled" })
        .key(item.key)
        .children(
          CardLink(h, { label: item.title, href: item.href }),
          CardContent(h).children(
            CardHeadline(h, { title: item.title }),
            CardSupportingText(h).children(item.description)
          )
        )
    )
  )

const Section = <M>(h: Html.H<M>, title: string, items: ReadonlyArray<CardItem>) =>
  items.length === 0
    ? null
    : h.section
        .key(title)
        .class("page-section")
        .children(h.h2.class(className("headlineMedium")).children(title), Cards(h, items))

export const HomePage = <M>(h: Html.H<M>, contents: Contents<M>) =>
  h.article.class("page").children(
    Header(h, { title: home.meta.title, description: home.meta.description }),
    Article(h, body(home.document), contents),
    Section(
      h,
      "Guides",
      guides.map((page) => ({
        key: page.slug,
        title: page.meta.title,
        description: page.meta.description,
        href: guideHref(page.slug)
      }))
    )
  )

export const GuidePage = <M>(h: Html.H<M>, slug: string, contents: Contents<M>) => {
  const page = guides.find((candidate) => candidate.slug === slug)
  return page === undefined
    ? NotFoundPage(h)
    : h.article
        .key(slug)
        .class("page")
        .children(
          Header(h, { title: page.meta.title, description: page.meta.description }),
          Article(h, body(page.document), contents)
        )
}

export const ComponentsPage = <M>(h: Html.H<M>) =>
  h.article.class("page").children(
    Header(h, {
      title: "Components",
      description: "Grouped by what they are for. Each page shows usage, the API and every variant."
    }),
    ...categories.map((category) =>
      Section(
        h,
        category,
        components
          .filter((page) => page.meta.category === category)
          .map((page) => ({
            key: page.slug,
            title: page.meta.title,
            description: page.meta.description,
            href: componentHref(page.slug)
          }))
      )
    )
  )

const tabs = [
  { value: "overview", label: "Overview", icon: "info" },
  { value: "api", label: "API", icon: "code" },
  { value: "demo", label: "Variants", icon: "widgets" }
] as const

interface ComponentMeta {
  readonly title: string
  readonly description: string
  readonly module: string
  readonly demo?: string | undefined
}

/** A component's page: overview, API and variants, under the line that imports it. */
const ModulePage = <M>(
  h: Html.H<M>,
  page: Page<ComponentMeta> | undefined,
  options: {
    readonly from: string
    readonly styles?: string | undefined
    readonly tab: ComponentTab
    readonly onTab: (tab: ComponentTab) => M
    readonly contents: Contents<M>
  }
) => {
  if (page === undefined) return NotFoundPage(h)
  const reference = api.get(page.meta.module)
  const demo = page.meta.demo
  const line =
    `import * as ${page.meta.module} from "${options.from}${page.meta.module}"` +
    (options.styles === undefined ? "" : `\nimport "${options.styles}"`)
  return h.article
    .key(page.slug)
    .class("page")
    .children(
      Header(h, {
        title: page.meta.title,
        description: page.meta.description,
        extra: [h.div.class("page-header__import").children(Code(h, highlight(line, "ts"), "ts"))]
      }),
      Tabs(h, {
        key: "component-tabs",
        label: `${page.meta.title} pages`,
        variant: "secondary",
        tabs: tabs.filter((tab) =>
          tab.value === "api" ? reference !== undefined : tab.value === "demo" ? demo !== undefined : true
        ),
        value: options.tab,
        onSelect: (value) => options.onTab(ComponentTab.literals.find((tab) => tab === value) ?? "overview")
      }),
      options.tab === "api" && reference !== undefined
        ? Article(h, reference, options.contents)
        : options.tab === "demo" && demo !== undefined && isDemo(demo)
          ? h.div.class("page-demo").children(renderDemo(h, demo))
          : Article(h, body(page.document), options.contents)
    )
}

export const ComponentPage = <M>(
  h: Html.H<M>,
  options: {
    readonly slug: string
    readonly tab: ComponentTab
    readonly onTab: (tab: ComponentTab) => M
    readonly contents: Contents<M>
  }
) =>
  ModulePage(
    h,
    components.find((candidate) => candidate.slug === options.slug),
    { from: "@nmnmcc/material/", tab: options.tab, onTab: options.onTab, contents: options.contents }
  )

export const ExtendedPage = <M>(h: Html.H<M>) =>
  h.article.class("page").children(
    Header(h, {
      title: "Extended",
      description:
        "Components Material 3 has no page for, built on its color, type, shape and motion to specs of their own."
    }),
    ...extendedCategories.map((category) =>
      Section(
        h,
        category,
        extended
          .filter((page) => page.meta.category === category)
          .map((page) => ({
            key: page.slug,
            title: page.meta.title,
            description: page.meta.description,
            href: extendedHref(page.slug)
          }))
      )
    )
  )

export const ExtendedComponentPage = <M>(
  h: Html.H<M>,
  options: {
    readonly slug: string
    readonly tab: ComponentTab
    readonly onTab: (tab: ComponentTab) => M
    readonly contents: Contents<M>
  }
) =>
  ModulePage(
    h,
    extended.find((candidate) => candidate.slug === options.slug),
    {
      from: "@nmnmcc/material/extended/",
      styles: "@nmnmcc/material/extended/styles.css",
      tab: options.tab,
      onTab: options.onTab,
      contents: options.contents
    }
  )

export const ApiPage = <M>(h: Html.H<M>) =>
  h.article.class("page").children(
    Header(h, {
      title: "API reference",
      description: "Every module, export and type, generated from the source by docgen."
    }),
    Section(
      h,
      "Foundations",
      foundations().map((name) => ({
        key: name,
        title: name,
        description: summary(api.get(name)),
        href: apiHref(name)
      }))
    ),
    Section(
      h,
      "Components",
      components.flatMap((page) =>
        api.has(page.meta.module)
          ? [
              {
                key: page.meta.module,
                title: page.meta.module,
                description: page.meta.description,
                href: apiHref(page.meta.module)
              }
            ]
          : []
      )
    ),
    Section(
      h,
      "Extended",
      extendedModules().map((name) => ({
        key: name,
        title: name,
        description: summary(api.get(name)),
        href: apiHref(name)
      }))
    ),
    Section(
      h,
      "Adaptive",
      adaptiveModules.map((name) => ({
        key: name,
        title: name,
        description: summary(api.get(name)),
        href: apiHref(name)
      }))
    )
  )

export const ApiModulePage = <M>(h: Html.H<M>, module: string, contents: Contents<M>) => {
  const document = api.get(module)
  return document === undefined
    ? NotFoundPage(h)
    : h.article
        .key(module)
        .class("page")
        .children(Header(h, { title: module, description: summary(document) }), Article(h, document, contents))
}

export const NotFoundPage = <M>(h: Html.H<M>) =>
  h.article.class("page").children(Header(h, { title: "Not found", description: "No page lives at this address." }))
