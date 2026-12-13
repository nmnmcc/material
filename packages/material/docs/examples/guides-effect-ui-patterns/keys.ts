import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch } from "@nmnmcc/material/Switch"

const Setting = Schema.Struct({ id: Schema.String, label: Schema.String, on: Schema.Boolean })

const Message = UiSchema.TaggedEnum({ ToggledSetting: { id: Schema.String, on: Schema.Boolean } })

export const Example = Html.component({
  name: "Settings",
  model: Schema.Struct({ settings: Schema.Array(Setting) }),
  message: Message
}).make({
  init: () => ({
    settings: [
      { id: "wifi", label: "Wi-Fi", on: true },
      { id: "bluetooth", label: "Bluetooth", on: false },
      { id: "location", label: "Location", on: true }
    ]
  }),
  update: {
    ToggledSetting: ($, { id, on }) =>
      $.evolve({ settings: (settings) => settings.map((s) => (s.id === id ? { ...s, on } : s)) })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "flex-start" }).children(
      model.settings.map((setting) =>
        Switch(h, {
          key: setting.id,
          label: setting.label,
          checked: setting.on,
          onToggle: (on) => Message.ToggledSetting({ id: setting.id, on })
        })
      )
    )
})
