/**
 * The frame of the documentation: a navigation rail with search and the theme
 * toggle, and beside the page the list of the current section. Built only from
 * the library's components.
 */
import type { Html } from "effect/ui/html"
import { Fab } from "@nmnmcc/material/Fab"
import { ToggleIconButton } from "@nmnmcc/material/IconButton"
import type { NavigationSection } from "@nmnmcc/material/NavigationBar"
import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"
import { NavigationRail } from "@nmnmcc/material/NavigationRail"
import { NavigationBar } from "@nmnmcc/material/NavigationBar"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"
import { Search } from "@nmnmcc/material/Search"
import { api, categories, components, extended, extendedCategories, guides } from "./content.ts"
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
  const componentModules = new Set([...components.map((page) => page.meta.module), ...extendedModules()])
  return [...api.keys()].filter((name) => name !== "index" && !componentModules.has(name)).toSorted()
}

const sectionList = (section: Section): ReadonlyArray<NavigationSection> => {
  switch (section) {
    case "home":
      return []
    case "guides":
      return [
        {
          destinations: guides.map((page) => ({
            value: page.slug,
            label: page.meta.title,
            icon: "article",
            href: guideHref(page.slug)
          }))
        }
      ]
    case "components":
      return categories
        .map((category) => ({
          header: category,
          destinations: components
            .filter((page) => page.meta.category === category)
            .map((page) => ({
              value: page.slug,
              label: page.meta.title,
              icon: "widgets",
              href: componentHref(page.slug)
            }))
        }))
        .filter((group) => group.destinations.length > 0)
    case "extended":
      return extendedCategories
        .map((category) => ({
          header: category,
          destinations: extended
            .filter((page) => page.meta.category === category)
            .map((page) => ({
              value: page.slug,
              label: page.meta.title,
              icon: "extension",
              href: extendedHref(page.slug)
            }))
        }))
        .filter((group) => group.destinations.length > 0)
    case "api":
      return [
        {
          header: "Foundations",
          destinations: foundations().map((name) => ({ value: name, label: name, icon: "code", href: apiHref(name) }))
        },
        {
          header: "Components",
          destinations: components.flatMap((page) => {
            const module = page.meta.module
            return module === undefined || !api.has(module)
              ? []
              : [{ value: module, label: module, icon: "code", href: apiHref(module) }]
          })
        },
        {
          header: "Extended",
          destinations: extendedModules().map((name) => ({
            value: name,
            label: name,
            icon: "code",
            href: apiHref(name)
          }))
        }
      ]
  }
}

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
 * The frame follows Material's window size classes (site.css switches them):
 * compact windows get a top app bar and a navigation bar, medium ones the rail
 * and the top app bar, and expanded ones the rail with the section's pages
 * beside it. The top app bar's menu opens those pages in a modal drawer.
 */

/** The rail, and on expanded windows the pages of the section beside it. */
export const SideNavigation = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const list = sectionList(options.section)
  return h.div.class("site-side").children(
    NavigationRail(h, {
      key: "site",
      label: "Main",
      expanded: false,
      value: options.section,
      onSelect: options.onSection,
      sections: [{ destinations: sections }],
      fab: () => [
        Fab(h, {
          icon: "search",
          ariaLabel: "Search the documentation",
          color: "tertiaryContainer",
          onPress: options.onSearch
        })
      ],
      footer: () => [
        ToggleIconButton(h, {
          icon: "dark_mode",
          selectedIcon: "light_mode",
          ariaLabel: "Dark theme",
          color: "outlined",
          size: "medium",
          selected: options.dark,
          onToggle: options.onDark
        })
      ]
    }),
    list.length === 0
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
  )
}

/** The top app bar of compact and medium windows. */
export const TopBar = <M>(h: Html.H<M>, options: ShellOptions<M>) =>
  h.div.class("site-top").children(
    TopAppBar(h, {
      title: labels[options.section],
      headingLevel: 2,
      navigation:
        sectionList(options.section).length === 0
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

/** The navigation bar of compact windows. */
export const BottomBar = <M>(h: Html.H<M>, options: ShellOptions<M>) =>
  h.div.class("site-bottom").children(
    NavigationBar(h, {
      key: "site-bar",
      label: "Main",
      destinations: sections,
      value: options.section,
      onSelect: options.onSection
    })
  )

/** The section's pages in a modal drawer, and search: what the frame opens. */
export const Overlays = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const list = sectionList(options.section)
  return h.div.class("site-overlays").children(
    list.length === 0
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
