import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "@nmnmcc/material/Tabs"

const Message = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })

const panels: Record<string, string> = {
  flights: "No flights booked yet.",
  hotels: "Two nights in Lisbon, from Friday.",
  explore: "Things to do near your hotel."
}

export const Example = Html.component({
  name: "TabsExample",
  model: Schema.Struct({ tab: Schema.String }),
  message: Message
}).make({
  init: () => ({ tab: "flights" }),
  update: {
    SelectedTab: ($, { tab }) => $.evolve({ tab: () => tab })
  },
  view: (h, model) =>
    h.div.style({ display: "block", width: "100%" }).children(
      Tabs(h, {
        label: "Trip",
        value: model.tab,
        tabs: [
          { value: "flights", label: "Flights", icon: "flight" },
          { value: "hotels", label: "Hotels", icon: "hotel", badge: "2", badgeLabel: "2 bookings" },
          { value: "explore", label: "Explore", icon: "explore" }
        ],
        onSelect: (tab) => Message.SelectedTab({ tab }),
        panel: (tab) => [h.p.style({ padding: "0 16px" }).children(panels[tab] ?? "")]
      })
    )
})
