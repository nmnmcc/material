import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { ExtendedFab } from "@nmnmcc/material/Fab"
import { IconButton } from "@nmnmcc/material/IconButton"
import type { NavigationDestination, NavigationSection } from "@nmnmcc/material/NavigationBar"
import { NavigationRail } from "@nmnmcc/material/NavigationRail"
import { SiteRoute } from "../site/src/routes.ts"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const NavigationRailDemoMessage = UiSchema.TaggedEnum({
  SelectedDestination: { rail: Schema.String, value: Schema.String },
  ToggledRail: { rail: Schema.String, expanded: Schema.Boolean }
})

const destinations: ReadonlyArray<NavigationDestination> = [
  { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
  { value: "outbox", label: "Outbox", icon: "outbox" },
  { value: "favorites", label: "Favorites", icon: "favorite", badge: true, badgeLabel: "new" },
  { value: "trash", label: "Trash", icon: "delete" },
  { value: "archive", label: "Archive", icon: "archive" },
  { value: "spam", label: "Spam", icon: "report" }
]

const labelled: ReadonlyArray<NavigationSection> = [
  { destinations: destinations.slice(0, 4) },
  {
    header: "Labels",
    destinations: [
      { value: "family", label: "Family", icon: "label" },
      { value: "work", label: "Work", icon: "label", badge: "12", badgeLabel: "12 unread" },
      { value: "travel", label: "Travel", icon: "label" }
    ]
  }
]

const family: ReadonlyArray<NavigationSection> = [
  {
    destinations: [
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
  }
]

const frame = (height: number) =>
  ({
    display: "flex",
    height: `${height}px`,
    outline: "1px solid var(--md-sys-color-outline-variant)"
  }) as const

export const NavigationRailDemo = Html.component({
  name: "NavigationRailDemo",
  model: Schema.Struct({
    selected: Schema.Record(Schema.String, Schema.String),
    expanded: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: NavigationRailDemoMessage
}).make({
  init: () => ({ selected: {}, expanded: { morph: false, modal: false, hidden: false } }),
  update: {
    SelectedDestination: ($, { rail, value }) => $.evolve({ selected: (s) => ({ ...s, [rail]: value }) }),
    ToggledRail: ($, { rail, expanded }) => $.evolve({ expanded: (s) => ({ ...s, [rail]: expanded }) })
  },
  view: (h, model) => {
    const rail = (
      id: string,
      options: {
        readonly sections: ReadonlyArray<NavigationSection>
        readonly expanded?: boolean
        readonly modal?: boolean
        readonly alignment?: "top" | "middle"
        readonly labels?: boolean
        readonly header?: boolean
        readonly height?: number
      }
    ) => {
      const isExpanded = model.expanded[id] ?? options.expanded ?? false
      return h.div
        .key(id)
        .style(frame(options.height ?? 640))
        .attr("data-demo", id)
        .children(
          NavigationRail(h, {
            key: id,
            label: `Rail ${id}`,
            sections: options.sections,
            value: model.selected[id] ?? "inbox",
            expanded: isExpanded,
            modal: options.modal,
            alignment: options.alignment,
            labels: options.labels,
            menu:
              options.header === false
                ? undefined
                : {
                    label: "Navigation menu",
                    onToggle: (expanded) => NavigationRailDemoMessage.ToggledRail({ rail: id, expanded })
                  },
            fab:
              options.header === false
                ? undefined
                : (expanded) => [ExtendedFab(h, { icon: "edit", label: "Compose", expanded })],
            onSelect: (value) => NavigationRailDemoMessage.SelectedDestination({ rail: id, value })
          })
        )
    }
    return DemoPage(h, { title: "Navigation rail" }).children(
      DemoSection(h, {
        title: "Collapsed",
        children: [
          rail("collapsed", { sections: [{ destinations: destinations.slice(0, 5) }] }),
          rail("collapsed-no-labels", { sections: [{ destinations: destinations.slice(0, 5) }], labels: false }),
          rail("collapsed-middle", { sections: [{ destinations: destinations.slice(0, 4) }], alignment: "middle" }),
          rail("collapsed-bare", { sections: [{ destinations: destinations.slice(0, 3) }], header: false, height: 360 })
        ]
      }),
      DemoSection(h, {
        title: "Footer",
        children: [false, true].map((expanded) => {
          const id = expanded ? "footer-expanded" : "footer"
          return h.div
            .key(id)
            .style(frame(480))
            .attr("data-demo", id)
            .children(
              NavigationRail(h, {
                key: id,
                label: `Rail ${id}`,
                sections: [{ destinations: destinations.slice(0, 3) }],
                value: "inbox",
                expanded,
                footer: () => [
                  IconButton(h, { icon: "settings", ariaLabel: "Settings", color: "outlined" }),
                  IconButton(h, { icon: "help", ariaLabel: "Help", color: "outlined" })
                ]
              })
            )
        })
      }),
      DemoSection(h, {
        title: "Expanded",
        children: [
          rail("expanded", { sections: labelled, expanded: true, height: 760 }),
          rail("expanded-middle", { sections: [{ destinations }], expanded: true, alignment: "middle", height: 760 })
        ]
      }),
      DemoSection(h, {
        title: "Collapse and expand (press the menu button)",
        children: [rail("morph", { sections: labelled, height: 760 })]
      }),
      DemoSection(h, {
        title: "Modal expanded (press the menu button)",
        children: [rail("modal", { sections: labelled, modal: true, height: 760 })]
      }),
      DemoSection(h, {
        title: "Modal, hidden when collapsed",
        children: [
          Button(h, {
            label: "Open the rail",
            icon: "menu",
            color: "tonal",
            onPress: NavigationRailDemoMessage.ToggledRail({ rail: "hidden", expanded: true })
          }).attr("data-demo", "open-hidden"),
          NavigationRail(h, {
            key: "hidden",
            label: "Hidden rail",
            sections: labelled,
            value: model.selected["hidden"] ?? "inbox",
            expanded: model.expanded["hidden"] ?? false,
            modal: true,
            hideWhenCollapsed: true,
            menu: {
              label: "Navigation menu",
              onToggle: (expanded) => NavigationRailDemoMessage.ToggledRail({ rail: "hidden", expanded })
            },
            onSelect: (value) => NavigationRailDemoMessage.SelectedDestination({ rail: "hidden", value })
          })
        ]
      }),
      DemoSection(h, {
        title: "Links (works with the Router)",
        children: [
          h.div
            .key("links")
            .style(frame(400))
            .attr("data-demo", "links")
            .children(
              NavigationRail(h, {
                key: "links",
                label: "Navigation family",
                sections: family,
                value: "navigation-rail",
                expanded: false
              })
            )
        ]
      })
    )
  }
})
