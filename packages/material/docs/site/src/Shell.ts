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
import { Search } from "@nmnmcc/material/Search"
import { api, categories, components, guides } from "./content.ts"
import { SiteRoute } from "./routes.ts"

/** The parts of the site the rail leads to. */
export type Section = "home" | "guides" | "components" | "api"

export const guideHref = (slug: string) => SiteRoute.Guide.href({ params: { slug } })
export const componentHref = (slug: string) => SiteRoute.Component.href({ params: { slug, tab: "overview" } })
export const apiHref = (module: string) => SiteRoute.ApiModule.href({ params: { module } })

/** Modules that are not components: the foundations of the library. */
export const foundations = () => {
  const componentModules = new Set(components.map((page) => page.meta.module))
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
  ...[...api.keys()]
    .filter((name) => name !== "index")
    .map((name) => ({ value: apiHref(name), label: name, supportingText: "API" }))
]

export interface ShellOptions<M> {
  readonly section: Section
  readonly current: string | null
  readonly searchOpen: boolean
  readonly query: string
  readonly dark: boolean
  readonly onSection: (section: string) => M
  readonly onSearch: M
  readonly onCloseSearch: M
  readonly onQuery: (query: string) => M
  readonly onPick: (href: string) => M
  readonly onDark: (dark: boolean) => M
}

const labels: Record<Section, string> = { home: "Home", guides: "Guides", components: "Components", api: "API" }

export const Shell = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const list = sectionList(options.section)
  return h.div.class("site-chrome").children(
    NavigationRail(h, {
      key: "site",
      label: "Main",
      expanded: false,
      value: options.section,
      onSelect: options.onSection,
      sections: [
        {
          destinations: [
            { value: "home", label: "Home", icon: "home" },
            { value: "guides", label: "Guides", icon: "menu_book" },
            { value: "components", label: "Components", icon: "widgets" },
            { value: "api", label: "API", icon: "code" }
          ]
        }
      ],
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
        ),
    options.searchOpen
      ? h.div
          .key("search")
          .class("site-search")
          .children(
            Search(h, {
              key: "site",
              label: "Search the documentation",
              placeholder: "Search guides, components and API",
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
