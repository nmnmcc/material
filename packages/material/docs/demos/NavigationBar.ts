import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationBar, type NavigationDestination } from "@nmnmcc/material/NavigationBar"
import { SiteRoute } from "../site/src/routes.ts"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const NavigationBarDemoMessage = UiSchema.TaggedEnum({
  SelectedDestination: { bar: Schema.String, value: Schema.String }
})

const all: ReadonlyArray<NavigationDestination> = [
  { value: "home", label: "Home", icon: "home" },
  { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
  { value: "chat", label: "Chat", icon: "chat_bubble", badge: true, badgeLabel: "new messages" },
  { value: "rooms", label: "Rooms", icon: "group" },
  { value: "calendar", label: "Calendar", icon: "calendar_today", badge: "999+", badgeLabel: "999+ events" },
  { value: "settings", label: "Settings", icon: "settings" }
]

const family: ReadonlyArray<NavigationDestination> = [
  {
    value: "navigation-bar",
    label: "Bar",
    icon: "bottom_navigation",
    href: SiteRoute.Demo.href({ params: { id: "navigation-bar" } })
  },
  {
    value: "navigation-rail",
    label: "Rail",
    icon: "side_navigation",
    href: SiteRoute.Demo.href({ params: { id: "navigation-rail" } })
  },
  {
    value: "navigation-drawer",
    label: "Drawer",
    icon: "menu_open",
    href: SiteRoute.Demo.href({ params: { id: "navigation-drawer" } })
  },
  { value: "tabs", label: "Tabs", icon: "tab", href: SiteRoute.Demo.href({ params: { id: "tabs" } }) }
]

const frame = { width: "412px", outline: "1px solid var(--md-sys-color-outline-variant)" } as const
const wide = { width: "741px", outline: "1px solid var(--md-sys-color-outline-variant)" } as const

export const NavigationBarDemo = Html.component({
  name: "NavigationBarDemo",
  model: Schema.Struct({ selected: Schema.Record(Schema.String, Schema.String) }),
  message: NavigationBarDemoMessage
}).make({
  init: () => ({ selected: {} }),
  update: {
    SelectedDestination: ($, { bar, value }) => $.evolve({ selected: (s) => ({ ...s, [bar]: value }) })
  },
  view: (h, model) => {
    const bar = (id: string, count: number, layout: "vertical" | "horizontal") =>
      h.div
        .key(id)
        .style(layout === "vertical" ? frame : wide)
        .attr("data-demo", id)
        .children(
          NavigationBar(h, {
            key: id,
            label: `${layout} bar with ${count} items`,
            layout,
            destinations: all.slice(0, count),
            value: model.selected[id] ?? "home",
            onSelect: (value) => NavigationBarDemoMessage.SelectedDestination({ bar: id, value })
          })
        )
    return DemoPage(h, { title: "Navigation bar" }).children(
      DemoSection(h, {
        title: "Vertical items",
        children: [3, 4, 5].map((count) => bar(`vertical-${count}`, count, "vertical"))
      }),
      DemoSection(h, {
        title: "Horizontal items",
        children: [3, 4, 5, 6].map((count) => bar(`horizontal-${count}`, count, "horizontal"))
      }),
      DemoSection(h, {
        title: "Links (works with the Router)",
        children: [
          h.div
            .key("links")
            .style(frame)
            .attr("data-demo", "links")
            .children(
              NavigationBar(h, {
                key: "links",
                label: "Navigation family",
                destinations: family,
                value: "navigation-bar"
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "No current destination",
        children: [
          h.div
            .key("none")
            .style(frame)
            .attr("data-demo", "none")
            .children(
              NavigationBar(h, { key: "none", label: "Nothing current", destinations: all.slice(0, 4), value: null })
            )
        ]
      })
    )
  }
})
