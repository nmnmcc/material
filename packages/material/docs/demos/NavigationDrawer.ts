import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import type { NavigationSection } from "@nmnmcc/material/NavigationBar"
import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"
import { SiteRoute } from "../site/src/routes.ts"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const NavigationDrawerDemoMessage = UiSchema.TaggedEnum({
  SelectedDestination: { drawer: Schema.String, value: Schema.String },
  ClickedOpenModal: {},
  RequestedCloseModal: {}
})

const mail: ReadonlyArray<NavigationSection> = [
  {
    header: "Mail",
    destinations: [
      { value: "inbox", label: "Inbox", icon: "inbox", badge: "24", badgeLabel: "24 unread" },
      { value: "outbox", label: "Outbox", icon: "send", badge: "100+", badgeLabel: "100+ waiting" },
      { value: "favorites", label: "Favorites", icon: "favorite" },
      { value: "trash", label: "Trash", icon: "delete" }
    ]
  },
  {
    header: "Labels",
    destinations: [
      { value: "family", label: "Family", icon: "label" },
      { value: "school", label: "School", icon: "label", badge: true, badgeLabel: "new" },
      { value: "work", label: "Work", icon: "label" }
    ]
  },
  {
    header: "Folders",
    destinations: [
      { value: "receipts", label: "Receipts", icon: "folder" },
      { value: "travel", label: "Travel", icon: "folder" }
    ]
  }
]

const family: ReadonlyArray<NavigationSection> = [
  {
    destinations: [
      {
        value: "navigation-bar",
        label: "Navigation bar",
        icon: "bottom_navigation",
        href: SiteRoute.Demo.href({ params: { id: "navigation-bar" } })
      },
      {
        value: "navigation-rail",
        label: "Navigation rail",
        icon: "side_navigation",
        href: SiteRoute.Demo.href({ params: { id: "navigation-rail" } })
      },
      {
        value: "navigation-drawer",
        label: "Navigation drawer",
        icon: "menu_open",
        href: SiteRoute.Demo.href({ params: { id: "navigation-drawer" } })
      },
      { value: "tabs", label: "Tabs", icon: "tab", href: SiteRoute.Demo.href({ params: { id: "tabs" } }) }
    ]
  }
]

const frame = (height: number) => ({ display: "flex", height: `${height}px` }) as const

export const NavigationDrawerDemo = Html.component({
  name: "NavigationDrawerDemo",
  model: Schema.Struct({ selected: Schema.Record(Schema.String, Schema.String), modal: Schema.Boolean }),
  message: NavigationDrawerDemoMessage
}).make({
  init: () => ({ selected: {}, modal: false }),
  update: {
    SelectedDestination: ($, { drawer, value }) => $.evolve({ selected: (s) => ({ ...s, [drawer]: value }) }),
    ClickedOpenModal: ($) => $.evolve({ modal: true }),
    RequestedCloseModal: ($) => $.evolve({ modal: false })
  },
  view: (h, model) => {
    const select = (drawer: string) => (value: string) =>
      NavigationDrawerDemoMessage.SelectedDestination({ drawer, value })
    return DemoPage(h, { title: "Navigation drawer" }).children(
      DemoSection(h, {
        title: "Standard",
        children: [
          h.div
            .key("standard")
            .style(frame(780))
            .attr("data-demo", "standard")
            .children(
              NavigationDrawer(h, {
                key: "standard",
                label: "Mail",
                headline: "Title",
                sections: mail,
                value: model.selected["standard"] ?? "inbox",
                onSelect: select("standard")
              })
            ),
          h.div
            .key("no-icons")
            .style(frame(440))
            .attr("data-demo", "no-icons")
            .children(
              NavigationDrawer(h, {
                key: "no-icons",
                label: "Mail without icons",
                sections: mail.slice(0, 1),
                icons: false,
                value: model.selected["no-icons"] ?? "outbox",
                onSelect: select("no-icons")
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Links (works with the Router)",
        children: [
          h.div
            .key("links")
            .style(frame(300))
            .attr("data-demo", "links")
            .children(
              NavigationDrawer(h, {
                key: "links",
                label: "Navigation family",
                sections: family,
                value: "navigation-drawer"
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Modal",
        children: [
          Button(h, {
            label: "Open drawer",
            icon: "menu",
            color: "tonal",
            onPress: NavigationDrawerDemoMessage.ClickedOpenModal()
          }).attr("data-demo", "open-modal"),
          NavigationDrawer(h, {
            key: "modal",
            label: "Mail",
            headline: "Title",
            sections: mail,
            value: model.selected["modal"] ?? "inbox",
            onSelect: select("modal"),
            modal: { open: model.modal, onRequestClose: NavigationDrawerDemoMessage.RequestedCloseModal() }
          })
        ]
      })
    )
  }
})
