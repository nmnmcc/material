import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch } from "@nmnmcc/material/Switch"

const Message = UiSchema.TaggedEnum({ ToggledWifi: { on: Schema.Boolean } })

export const Example = Html.component({
  name: "SwitchExample",
  model: Schema.Struct({ wifi: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ wifi: true }),
  update: {
    ToggledWifi: ($, { on }) => $.evolve({ wifi: () => on })
  },
  view: (h, model) =>
    h.div(
      Switch(h, {
        label: "Wi-Fi",
        checked: model.wifi,
        onToggle: (on) => Message.ToggledWifi({ on })
      }),
      h.span(model.wifi ? "Connected" : "Off")
    )
})
