import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { List, ListIcon, ListItemLabel } from "@nmnmcc/material/List"
import { Switch } from "@nmnmcc/material/Switch"

const Message = UiSchema.TaggedEnum({
  ToggledWifi: { on: Schema.Boolean },
  ToggledSync: { on: Schema.Boolean }
})

export const Example = Html.component({
  name: "ListControls",
  model: Schema.Struct({ wifi: Schema.Boolean, sync: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ wifi: true, sync: false }),
  update: {
    ToggledWifi: ($, { on }) => $.evolve({ wifi: () => on }),
    ToggledSync: ($, { on }) => $.evolve({ sync: () => on })
  },
  view: (h, model) =>
    h.div.style({ width: "360px" }).children(
      List(h, { label: "Settings" })
        .style({ flex: "1" })
        .children(
          ListItemLabel(h, {
            headline: "Wi-Fi",
            supportingText: model.wifi ? "Connected to Home" : "Off",
            leading: [ListIcon(h, "wifi")],
            trailing: [Switch(h, { key: "wifi", checked: model.wifi, onToggle: (on) => Message.ToggledWifi({ on }) })]
          }),
          ListItemLabel(h, {
            headline: "Sync photos",
            supportingText: "Only over Wi-Fi",
            leading: [Checkbox(h, { key: "sync", checked: model.sync, onToggle: (on) => Message.ToggledSync({ on }) })]
          })
        )
    )
})
