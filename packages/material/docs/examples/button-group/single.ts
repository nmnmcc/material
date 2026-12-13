import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleButtonGroup } from "@nmnmcc/material/ButtonGroup"

const Message = UiSchema.TaggedEnum({ ChangedView: { value: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "ConnectedButtonGroup",
  model: Schema.Struct({ view: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ view: ["week"] }),
  update: {
    ChangedView: ($, { value }) => $.evolve({ view: () => value })
  },
  view: (h, model) =>
    h.div(
      ToggleButtonGroup(h, {
        variant: "connected",
        ariaLabel: "Calendar view",
        required: true,
        items: [
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" }
        ],
        value: model.view,
        onChange: (value) => Message.ChangedView({ value })
      })
    )
})
