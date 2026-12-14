/**
 * The documentation site, and at `/demos/<id>` a bare page of every variant of
 * a component, with mode and typeface switches, which the conformance specs
 * measure.
 */
import { Option, Schema } from "effect"
import { Command, Router, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleButton } from "@nmnmcc/material/Button"
import { ColorSource, Mode, Theme, ThemeConfig, Typeface, defaultConfig } from "@nmnmcc/material/Theme"
import { className } from "@nmnmcc/material/Typography"
import { catalog, type DemoId } from "../../demos/catalog.ts"
import { renderDemo } from "../../demos/registry.ts"
import {
  ApiModulePage,
  ApiPage,
  ComponentPage,
  ComponentsPage,
  ExtendedComponentPage,
  ExtendedPage,
  GuidePage,
  HomePage,
  NotFoundPage
} from "./Pages.ts"
import { ComponentTab, SiteRoute } from "./routes.ts"
import { guides } from "./content.ts"
import { BottomBar, Overlays, type Section, type ShellOptions, SideNavigation, TopBar } from "./Shell.ts"

const Navigation = Router.navigable(SiteRoute)

export const SiteMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: SiteRoute },
  PickedMode: { mode: Mode },
  PickedTypeface: { typeface: Typeface },
  SelectedTab: { slug: Schema.String, tab: ComponentTab },
  SelectedExtendedTab: { slug: Schema.String, tab: ComponentTab },
  SelectedSection: { section: Schema.String },
  ClickedSearch: {},
  ClickedMenu: {},
  ClosedDrawer: {},
  ClosedSearch: {},
  TypedQuery: { query: Schema.String },
  PickedResult: { href: Schema.String }
})

const isDemo = (id: string): id is DemoId => catalog.some((demo) => demo.id === id)

// The site wears its own scheme; demo pages keep the baseline, which the specs assert.
const siteColor = ColorSource.Dynamic({ source: "#6442d6", variant: "tonalSpot", contrast: 0, specVersion: "2025" })

const sectionOf = (route: SiteRoute): Section => {
  switch (route._tag) {
    case "Guide":
      return "guides"
    case "Components":
    case "Component":
      return "components"
    case "Extended":
    case "ExtendedComponent":
      return "extended"
    case "Api":
    case "ApiModule":
      return "api"
    default:
      return "home"
  }
}

const currentOf = (route: SiteRoute) =>
  route._tag === "Guide"
    ? route.params.slug
    : route._tag === "Component" || route._tag === "ExtendedComponent"
      ? route.params.slug
      : route._tag === "ApiModule"
        ? route.params.module
        : null

export const Site = Html.component({
  name: "Site",
  props: Schema.Struct({ route: SiteRoute }),
  model: Schema.Struct({
    route: SiteRoute,
    theme: ThemeConfig,
    searchOpen: Schema.Boolean,
    drawerOpen: Schema.Boolean,
    query: Schema.String
  }),
  message: SiteMessage
}).make({
  init: ($) => ({
    route: $.props.route,
    theme: { ...defaultConfig, typeface: "googleSansFlex" },
    searchOpen: false,
    drawerOpen: false,
    query: ""
  }),
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route, searchOpen: false, drawerOpen: false, query: "" }),
    PickedMode: ($, { mode }) => $.evolve({ theme: { ...$.model.theme, mode } }),
    PickedTypeface: ($, { typeface }) => $.evolve({ theme: { ...$.model.theme, typeface } }),
    SelectedTab: ($, { slug, tab }) => $.run(Navigation.Component.push({ params: { slug, tab } }).pipe(Command.asNoop)),
    SelectedExtendedTab: ($, { slug, tab }) =>
      $.run(Navigation.ExtendedComponent.push({ params: { slug, tab } }).pipe(Command.asNoop)),
    SelectedSection: ($, { section }) => {
      const first = guides[0]
      switch (section) {
        case "guides":
          return first === undefined
            ? $.model
            : $.run(Navigation.Guide.push({ params: { slug: first.slug } }).pipe(Command.asNoop))
        case "components":
          return $.run(Navigation.Components.push().pipe(Command.asNoop))
        case "extended":
          return $.run(Navigation.Extended.push().pipe(Command.asNoop))
        case "api":
          return $.run(Navigation.Api.push().pipe(Command.asNoop))
        default:
          return $.run(Navigation.Home.push().pipe(Command.asNoop))
      }
    },
    ClickedSearch: ($) => $.evolve({ searchOpen: true, drawerOpen: false }),
    ClickedMenu: ($) => $.evolve({ drawerOpen: true }),
    ClosedDrawer: ($) => $.evolve({ drawerOpen: false }),
    ClosedSearch: ($) => $.evolve({ searchOpen: false, query: "" }),
    TypedQuery: ($, { query }) => $.evolve({ query }),
    PickedResult: ($, { href }) => {
      const route = SiteRoute.parse(href)
      return Option.isNone(route) ? $.model : $.run(Router.push(SiteRoute, route.value).pipe(Command.asNoop))
    }
  },
  subscriptions: ({ model }) => [
    Router.subscription(SiteRoute, model.route, (route) => SiteMessage.ChangedRoute({ route }))
  ],
  view: (h, model) => {
    const route = model.route
    if (route._tag === "Demo") return DemoFrame(h, model.theme, route.params.id)
    const frame: ShellOptions<typeof SiteMessage.Type> = {
      section: sectionOf(route),
      current: currentOf(route),
      searchOpen: model.searchOpen,
      drawerOpen: model.drawerOpen,
      query: model.query,
      dark: model.theme.mode === "dark",
      onSection: (section) => SiteMessage.SelectedSection({ section }),
      onSearch: SiteMessage.ClickedSearch(),
      onCloseSearch: SiteMessage.ClosedSearch(),
      onOpenDrawer: SiteMessage.ClickedMenu(),
      onCloseDrawer: SiteMessage.ClosedDrawer(),
      onQuery: (query) => SiteMessage.TypedQuery({ query }),
      onPick: (href) => SiteMessage.PickedResult({ href }),
      onDark: (dark) => SiteMessage.PickedMode({ mode: dark ? "dark" : "light" })
    }
    return Theme(h, { ...model.theme, color: siteColor })
      .class("site")
      .children(
        SideNavigation(h, frame),
        h.div.class("site-column").children(
          TopBar(h, frame),
          h.main.class("site-main").children(
            SiteRoute.match(route, {
              Home: () => HomePage(h),
              Guide: ({ params }) => GuidePage(h, params.slug),
              Components: () => ComponentsPage(h),
              Component: ({ params }) =>
                ComponentPage(h, { ...params, onTab: (tab) => SiteMessage.SelectedTab({ slug: params.slug, tab }) }),
              Extended: () => ExtendedPage(h),
              ExtendedComponent: ({ params }) =>
                ExtendedComponentPage(h, {
                  ...params,
                  onTab: (tab) => SiteMessage.SelectedExtendedTab({ slug: params.slug, tab })
                }),
              Api: () => ApiPage(h),
              ApiModule: ({ params }) => ApiModulePage(h, params.module),
              Demo: () => null,
              NotFound: () => NotFoundPage(h)
            })
          )
        ),
        BottomBar(h, frame),
        Overlays(h, frame)
      )
  }
})

const DemoFrame = (h: Html.H<typeof SiteMessage.Type>, theme: ThemeConfig, id: string) =>
  Theme(h, theme)
    .class("demo-frame")
    .children(
      h.nav
        .class("demo-frame__nav")
        .attr("aria-label", "Demos")
        .children(
          h.a
            .class("demo-frame__brand", className("titleLarge"))
            .attr("href", SiteRoute.Home.href())
            .children("Material 3 · Effect UI"),
          h.ul(
            catalog.map((demo) =>
              h.li.key(demo.id).children(
                h.a
                  .class("demo-frame__link", className("labelLarge"))
                  .attrs({
                    href: SiteRoute.Demo.href({ params: { id: demo.id } }),
                    "aria-current": id === demo.id ? "page" : undefined
                  })
                  .children(demo.title)
              )
            )
          )
        ),
      h.main.class("demo-frame__main").children(
        h.div.class("demo-frame__toolbar").children(
          ...(
            [
              ["light", "Light"],
              ["dark", "Dark"],
              ["system", "System"]
            ] as const
          ).map(([mode, label]) =>
            ToggleButton(h, {
              label,
              color: "outlined",
              size: "extraSmall",
              selected: theme.mode === mode,
              onToggle: () => SiteMessage.PickedMode({ mode })
            })
          ),
          ...(
            [
              ["roboto", "Roboto"],
              ["googleSansFlex", "Google Sans Flex"],
              ["googleSans", "Google Sans"]
            ] as const
          ).map(([typeface, label]) =>
            ToggleButton(h, {
              label,
              color: "outlined",
              size: "extraSmall",
              selected: theme.typeface === typeface,
              onToggle: () => SiteMessage.PickedTypeface({ typeface })
            })
          )
        ),
        isDemo(id) ? renderDemo(h, id) : h.p.class(className("bodyLarge")).children("Page not found")
      )
    )
