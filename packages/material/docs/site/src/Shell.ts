/**
 * The frame of the documentation: the site's sections in a navigation suite
 * (bar, or rail with search and the theme toggle), and beside the page the list
 * of the current section. Built only from the library's components.
 */
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { NavigationSuiteScaffold } from "@nmnmcc/material/adaptive/NavigationSuiteScaffold"
import { ToggleIconButton } from "@nmnmcc/material/IconButton"
import type { NavigationSection } from "@nmnmcc/material/NavigationBar"
import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"
import { SideSheet } from "@nmnmcc/material/SideSheet"
import { TreeView, type TreeItem } from "@nmnmcc/material/extended/TreeView"
import type { Markdown } from "effect/ui/html"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"
import { Search } from "@nmnmcc/material/Search"
import { className } from "@nmnmcc/material/Typography"
import { adaptiveModules, api, categories, components, extended, extendedCategories, guides } from "./content.ts"
import { anchor, plainText } from "./Markdown.ts"
import { SiteRoute } from "./routes.ts"

/** The parts of the site the rail leads to. */
export type Section = "home" | "guides" | "components" | "extended" | "api"

export const guideHref = (slug: string) => SiteRoute.Guide.href({ params: { slug } })
export const componentHref = (slug: string) => SiteRoute.Component.href({ params: { slug, tab: "overview" } })
export const extendedHref = (slug: string) => SiteRoute.ExtendedComponent.href({ params: { slug, tab: "overview" } })
export const apiHref = (module: string) => SiteRoute.ApiModule.href({ params: { module } })

/** The modules of `@nmnmcc/material/extended`: its components and `Chart`, what they share. */
export const extendedModules = () =>
  ["Chart", ...extended.map((page) => page.meta.module)].filter((name) => api.has(name))

/** Modules that are not components: the foundations of the library. */
export const foundations = () => {
  const componentModules = new Set([
    ...components.map((page) => page.meta.module),
    ...extendedModules(),
    ...adaptiveModules
  ])
  return [...api.keys()].filter((name) => name !== "index" && !componentModules.has(name)).toSorted()
}

/*
 * Where the pages of a section have a hierarchy, they are a tree view; where
 * they are one flat list, the guides, a navigation drawer. Components and
 * extended components sit in their categories; the API reference holds
 * groups of modules, each module's categories, and each category's exports.
 * Ids say where an item leads: `group:<name>` opens or closes a group, a
 * page's slug or a module leads to its page, `<module>#<anchor>` to a heading
 * on it.
 */

/** The prefix of the ids of a tree's groups, which lead nowhere. */
export const groupPrefix = "group:"

/** Where an id of a section's tree leads: a page, and on it a heading. */
export const treeTarget = (id: string): { readonly page: string; readonly anchor: string | null } | null => {
  if (id.startsWith(groupPrefix)) return null
  const hash = id.indexOf("#")
  return hash === -1 ? { page: id, anchor: null } : { page: id.slice(0, hash), anchor: id.slice(hash + 1) }
}

/**
 * A document's headings as a tree: each heading holds the deeper ones after
 * it. Headings before the first of the shallowest level hold nothing. A
 * heading whose anchor repeats gets the id `<anchor>~<n>`, and leads to the
 * first.
 */
export const headingTree = (document: Markdown.Document, prefix = ""): ReadonlyArray<TreeItem> => {
  interface Node {
    readonly id: string
    readonly label: string
    readonly level: number
    readonly children: Array<Node>
  }
  const roots: Array<Node> = []
  const stack: Array<Node> = []
  const seen = new Map<string, number>()
  for (const block of document.blocks) {
    if (block._tag !== "Heading") continue
    const label = plainText(block.content)
    const base = `${prefix}${anchor(label)}`
    const count = (seen.get(base) ?? 0) + 1
    seen.set(base, count)
    const node: Node = { id: count === 1 ? base : `${base}~${count}`, label, level: block.level, children: [] }
    while (stack.length > 0 && stack[stack.length - 1]!.level >= node.level) stack.pop()
    const parent = stack.at(-1)
    if (parent === undefined) roots.push(node)
    else parent.children.push(node)
    stack.push(node)
  }
  const toItem = (node: Node): TreeItem =>
    node.children.length === 0
      ? { id: node.id, label: node.label }
      : { id: node.id, label: node.label, children: node.children.map(toItem) }
  return roots.map(toItem)
}

/** Whether a tree has more than one level: a flat one is a list. */
export const nested = (items: ReadonlyArray<TreeItem>) => items.some((item) => (item.children?.length ?? 0) > 0)

/** A heading id of `headingTree`, without the suffix of a repeated anchor. */
export const anchorOf = (id: string) => id.replace(/~\d+$/, "")

/** A module's categories and their exports: the headings of its reference. */
const moduleItem = (module: string): TreeItem => {
  const document = api.get(module)
  return {
    id: module,
    label: module,
    icon: "code",
    // Only the categories hold exports; the overview and its contents come first.
    children:
      document === undefined ? [] : headingTree(document, `${module}#`).filter((item) => item.children !== undefined)
  }
}

const groupOf = (label: string, children: ReadonlyArray<TreeItem>, icon?: string): TreeItem => ({
  id: `${groupPrefix}${label}`,
  label,
  icon,
  children
})

/** The pages of a section as a tree, or `null` where they are flat. */
export const sectionTree = (section: Section): ReadonlyArray<TreeItem> | null => {
  switch (section) {
    case "components":
      return categories
        .map((category) =>
          groupOf(
            category,
            components
              .filter((page) => page.meta.category === category)
              .map((page) => ({ id: page.slug, label: page.meta.title }))
          )
        )
        .filter((group) => (group.children?.length ?? 0) > 0)
    case "extended":
      return extendedCategories
        .map((category) =>
          groupOf(
            category,
            extended
              .filter((page) => page.meta.category === category)
              .map((page) => ({ id: page.slug, label: page.meta.title }))
          )
        )
        .filter((group) => (group.children?.length ?? 0) > 0)
    case "api":
      return [
        groupOf("Foundations", foundations().map(moduleItem), "folder"),
        groupOf(
          "Components",
          components.flatMap((page) =>
            page.meta.module === undefined || !api.has(page.meta.module) ? [] : [moduleItem(page.meta.module)]
          ),
          "folder"
        ),
        groupOf("Extended", extendedModules().map(moduleItem), "folder"),
        groupOf("Adaptive", adaptiveModules.map(moduleItem), "folder")
      ].filter((group) => (group.children?.length ?? 0) > 0)
    default:
      return null
  }
}

/** The group of a section's tree that holds `page`. */
export const groupOfPage = (section: Section, page: string): string | undefined =>
  sectionTree(section)?.find((group) => group.children?.some((item) => item.id === page))?.id

/** Every group of a section's tree. */
export const groupsOf = (section: Section): ReadonlyArray<string> =>
  (sectionTree(section) ?? []).map((group) => group.id)

/** The pages of a flat section, as a navigation drawer's one section. */
const sectionList = (section: Section): ReadonlyArray<NavigationSection> =>
  section === "guides"
    ? [
        {
          destinations: guides.map((page) => ({
            value: page.slug,
            label: page.meta.title,
            icon: "article",
            href: guideHref(page.slug)
          }))
        }
      ]
    : []

/** Whether a section has pages to show beside the content or in the menu. */
const hasPages = (section: Section) => sectionList(section).length > 0 || sectionTree(section) !== null

/** What search offers: every page, with where it is. */
export const searchIndex = () => [
  ...guides.map((page) => ({ value: guideHref(page.slug), label: page.meta.title, supportingText: "Guide" })),
  ...components.map((page) => ({
    value: componentHref(page.slug),
    label: page.meta.title,
    supportingText: "Component"
  })),
  ...extended.map((page) => ({
    value: extendedHref(page.slug),
    label: page.meta.title,
    supportingText: "Extended"
  })),
  ...[...api.keys()]
    .filter((name) => name !== "index")
    .map((name) => ({ value: apiHref(name), label: name, supportingText: "API" }))
]

export interface ShellOptions<M> {
  readonly section: Section
  readonly current: string | null
  readonly searchOpen: boolean
  readonly drawerOpen: boolean
  readonly query: string
  readonly dark: boolean
  readonly onSection: (section: string) => M
  readonly onSearch: M
  readonly onCloseSearch: M
  readonly onOpenDrawer: M
  readonly onCloseDrawer: M
  readonly onQuery: (query: string) => M
  readonly onPick: (href: string) => M
  readonly onDark: (dark: boolean) => M
  /** The open items of the section's tree. */
  readonly expanded: ReadonlyArray<string>
  /** The tree's selected item: the page shown, or a heading on it. */
  readonly selected: string | null
  readonly onTreeSelect: (id: string) => M
  readonly onTreeExpand: (expanded: ReadonlyArray<string>) => M
}

const labels: Record<Section, string> = {
  home: "Home",
  guides: "Guides",
  components: "Components",
  extended: "Extended",
  api: "API"
}

const sections = [
  { value: "home", label: "Home", icon: "home" },
  { value: "guides", label: "Guides", icon: "menu_book" },
  { value: "components", label: "Components", icon: "widgets" },
  { value: "extended", label: "Extended", icon: "extension" },
  { value: "api", label: "API", icon: "code" }
] as const

/*
 * The frame follows Material's breakpoints. NavigationSuiteScaffold draws the
 * sections as a navigation bar in compact windows and as a rail, with search
 * and the theme toggle, from medium ones up; the document scrolls. The top app
 * bar shows below large windows, with search and the toggle where there is no
 * rail, and its menu opens the section's pages in a modal drawer; from large
 * windows up those pages stand beside the content (site.css switches them).
 */

const treeLabels: Record<Section, string> = {
  home: "Home",
  guides: "Guides",
  components: "Components",
  extended: "Extended components",
  api: "API reference"
}

/** A section's tree, in the side pane or the modal sheet. */
const SectionTree = <M>(h: Html.H<M>, options: ShellOptions<M>, items: ReadonlyArray<TreeItem>, key: string) =>
  TreeView(h, {
    key: `${key}-${options.section}`,
    label: treeLabels[options.section],
    items,
    selection: "single",
    selected: options.selected === null ? [] : [options.selected],
    onSelect: (ids) => options.onTreeSelect(ids[0] ?? ""),
    expanded: options.expanded,
    onExpand: (expanded) => options.onTreeExpand(expanded),
    density: -2
  })

/** The section's pages beside the content, in large windows and up. */
const SectionPages = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const tree = sectionTree(options.section)
  if (tree !== null)
    return h.div.class("site-drawer").children(
      h.nav
        .class("site-tree")
        .attr("aria-label", labels[options.section])
        .children(
          h.div.class("site-tree__headline", className("titleSmall")).children(labels[options.section]),
          SectionTree(h, options, tree, "pane")
        )
    )
  const list = sectionList(options.section)
  return list.length === 0
    ? null
    : h.div.class("site-drawer").children(
        NavigationDrawer(h, {
          key: `drawer-${options.section}`,
          label: labels[options.section],
          headline: labels[options.section],
          icons: false,
          sections: list,
          value: options.current
        })
      )
}

/** The frame around a page: navigation, the section's pages and the top app bar. */
export const SiteFrame = <M, R = never>(h: Html.H<M>, options: ShellOptions<M>, page: View.Children<M, R>) =>
  NavigationSuiteScaffold(h, {
    key: "site",
    props: {
      label: "Main",
      value: options.section,
      destinations: sections,
      fab: { icon: "search", label: "Search the documentation", color: "tertiaryContainer", float: false },
      expandable: false,
      railFooter: true,
      scroll: "page"
    },
    slots: {
      content: h.div
        .class("site-body")
        .children(
          SectionPages(h, options),
          h.div
            .class("site-column")
            .children(TopBar(h, options), h.main.class("site-main").children(page as View.Children<M, NoInfer<R>>))
        ),
      railFooter: ToggleIconButton(h, {
        icon: "dark_mode",
        selectedIcon: "light_mode",
        ariaLabel: "Dark theme",
        color: "outlined",
        size: "medium",
        selected: options.dark,
        onToggle: options.onDark
      })
    },
    onEmit: {
      RequestedSelect: ({ value }) => options.onSection(value),
      PressedFab: () => options.onSearch
    }
  })

/** The top app bar of compact and medium windows. */
export const TopBar = <M>(h: Html.H<M>, options: ShellOptions<M>) =>
  h.div.class("site-top").children(
    TopAppBar(h, {
      title: labels[options.section],
      headingLevel: 2,
      navigation: !hasPages(options.section)
        ? undefined
        : { icon: "menu", label: "Pages", onPress: options.onOpenDrawer },
      actions: [
        { icon: "search", label: "Search the documentation", onPress: options.onSearch },
        {
          icon: options.dark ? "light_mode" : "dark_mode",
          label: options.dark ? "Light theme" : "Dark theme",
          onPress: options.onDark(!options.dark)
        }
      ]
    })
  )

/** The section's pages in a modal drawer, and search: what the frame opens. */
export const Overlays = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const list = sectionList(options.section)
  const tree = sectionTree(options.section)
  return h.div.class("site-overlays").children(
    tree !== null
      ? SideSheet(h, {
          key: `sheet-${options.section}`,
          props: { open: options.drawerOpen, headline: labels[options.section], side: "start" },
          slots: { content: SectionTree(h, options, tree, "sheet"), actions: [] },
          onEmit: {
            RequestedClose: () => options.onCloseDrawer,
            RequestedBack: () => options.onCloseDrawer,
            Settled: () => undefined
          }
        })
      : list.length === 0
        ? null
        : NavigationDrawer(h, {
            key: "pages",
            label: labels[options.section],
            headline: labels[options.section],
            icons: false,
            sections: list,
            value: options.current,
            modal: { open: options.drawerOpen, onRequestClose: options.onCloseDrawer }
          }),
    options.searchOpen
      ? h.div
          .key("search")
          .class("site-search")
          .children(
            Search(h, {
              key: "site",
              label: "Search the documentation",
              placeholder: "Search guides, components, extended and API",
              query: options.query,
              open: true,
              layout: "docked",
              suggestions: searchIndex(),
              filter: "contains",
              emptyText: "Nothing matches",
              onRequestOpen: options.onSearch,
              onRequestClose: options.onCloseSearch,
              onUpdate: options.onQuery,
              onPick: options.onPick
            })
          )
      : null
  )
}
