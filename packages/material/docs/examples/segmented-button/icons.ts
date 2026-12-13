import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedButton } from "@nmnmcc/material/SegmentedButton"

const Message = UiSchema.TaggedEnum({
  PickedTransport: { value: Schema.String },
  PickedLayout: { value: Schema.String }
})

export const Example = Html.component({
  name: "SegmentedButtonIcons",
  model: Schema.Struct({ transport: Schema.String, layout: Schema.String }),
  message: Message
}).make({
  init: () => ({ transport: "transit", layout: "list" }),
  update: {
    PickedTransport: ($, { value }) => $.evolve({ transport: () => value }),
    PickedLayout: ($, { value }) => $.evolve({ layout: () => value })
  },
  view: (h, model) =>
    h.div(
      SegmentedButton(h, {
        key: "transport",
        ariaLabel: "Travel by",
        required: true,
        segments: [
          { value: "car", label: "Drive", icon: "directions_car" },
          { value: "transit", label: "Transit", icon: "directions_transit" },
          { value: "walk", label: "Walk", icon: "directions_walk" }
        ],
        value: [model.transport],
        onChange: ([value]) => Message.PickedTransport({ value: value ?? model.transport })
      }),
      SegmentedButton(h, {
        key: "layout",
        ariaLabel: "Layout",
        required: true,
        density: -2,
        segments: [
          { value: "list", icon: "view_list", ariaLabel: "List" },
          { value: "grid", icon: "grid_view", ariaLabel: "Grid" }
        ],
        value: [model.layout],
        onChange: ([value]) => Message.PickedLayout({ value: value ?? model.layout })
      })
    )
})
