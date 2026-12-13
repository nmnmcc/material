import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "@nmnmcc/material/Tabs"

const Message = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })

export const Example = Html.component({
  name: "TabsSecondary",
  model: Schema.Struct({ tab: Schema.String }),
  message: Message
}).make({
  init: () => ({ tab: "overview" }),
  update: {
    SelectedTab: ($, { tab }) => $.evolve({ tab: () => tab })
  },
  view: (h, model) =>
    h.div.style({ display: "block", width: "100%" }).children(
      Tabs(h, {
        label: "Flight details",
        variant: "secondary",
        value: model.tab,
        tabs: [
          { value: "overview", label: "Overview" },
          { value: "seats", label: "Seats" },
          { value: "baggage", label: "Baggage", icon: "luggage" },
          { value: "meals", label: "Meals", disabled: true }
        ],
        onSelect: (tab) => Message.SelectedTab({ tab })
      })
    )
})
