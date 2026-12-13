import { Schema, Struct } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Tab, Tabs } from "@nmnmcc/material/Tabs"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const TabsDemoMessage = UiSchema.TaggedEnum({
  SelectedTab: { set: Schema.String, value: Schema.String }
})

const travel: ReadonlyArray<Tab> = [
  { value: "flights", label: "Flights", icon: "flight" },
  { value: "trips", label: "Trips", icon: "luggage", badge: true, badgeLabel: "new" },
  { value: "explore", label: "Explore", icon: "explore" }
]

const counted: ReadonlyArray<Tab> = [
  { value: "flights", label: "Flights", icon: "flight", badge: "3", badgeLabel: "3 delays" },
  { value: "trips", label: "Trips", icon: "luggage", badge: "999+" },
  { value: "explore", label: "Explore", icon: "explore" }
]

const many: ReadonlyArray<Tab> = [
  "Overview",
  "Specifications",
  "Reviews",
  "Questions",
  "Accessories",
  "Warranty",
  "Shipping",
  "Returns",
  "Support"
].map((label) => ({ value: label.toLowerCase(), label }))

const frame = { width: "412px", maxWidth: "100%" } as const

export const TabsDemo = Html.component({
  name: "TabsDemo",
  model: Schema.Struct({ selected: Schema.Record(Schema.String, Schema.String) }),
  message: TabsDemoMessage
}).make({
  init: () => ({ selected: {} }),
  update: {
    SelectedTab: ($, { set, value }) => $.evolve({ selected: (s) => ({ ...s, [set]: value }) })
  },
  view: (h, model) => {
    const set = (
      id: string,
      options: {
        readonly tabs: ReadonlyArray<Tab>
        readonly variant?: "primary" | "secondary"
        readonly scrollable?: boolean
        readonly activation?: "automatic" | "manual"
        readonly panels?: boolean
      }
    ) =>
      h.div
        .key(id)
        .style(frame)
        .attr("data-demo", id)
        .children(
          Tabs(h, {
            key: id,
            label: `Tabs ${id}`,
            value: model.selected[id] ?? options.tabs[0]!.value,
            tabs: options.tabs,
            variant: options.variant,
            scrollable: options.scrollable,
            activation: options.activation,
            onSelect: (value) => TabsDemoMessage.SelectedTab({ set: id, value }),
            panel:
              options.panels === true
                ? (value) => [h.p.style({ padding: "16px", margin: "0" }).children(`Panel: ${value}`)]
                : undefined
          })
        )
    const labels = travel.map(Struct.omit(["icon"]))
    const icons = travel.map((tab) => ({ ...tab, iconOnly: true }))
    return DemoPage(h, { title: "Tabs" }).children(
      DemoSection(h, {
        title: "Primary",
        children: [
          set("primary-stacked", { tabs: travel }),
          set("primary-label", { tabs: labels }),
          set("primary-icon", { tabs: icons })
        ]
      }),
      DemoSection(h, {
        title: "Secondary",
        children: [
          set("secondary-label", { tabs: labels, variant: "secondary" }),
          set("secondary-inline", { tabs: travel, variant: "secondary" })
        ]
      }),
      DemoSection(h, {
        title: "Large badges",
        children: [
          set("primary-counted", { tabs: counted }),
          set("primary-counted-label", { tabs: counted.map(Struct.omit(["icon"])) })
        ]
      }),
      DemoSection(h, {
        title: "Scrollable",
        children: [
          set("primary-scrollable", { tabs: many, scrollable: true }),
          set("secondary-scrollable", { tabs: many, variant: "secondary", scrollable: true })
        ]
      }),
      DemoSection(h, {
        title: "Panels, manual activation and a disabled tab",
        children: [
          set("panels", {
            tabs: [...labels, { value: "archived", label: "Archived", disabled: true }],
            activation: "manual",
            panels: true
          })
        ]
      })
    )
  }
})
