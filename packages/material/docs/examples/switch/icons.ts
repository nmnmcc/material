import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchIcons } from "@nmnmcc/material/Switch"

const Message = UiSchema.TaggedEnum({ Toggled: { icons: SwitchIcons, on: Schema.Boolean } })

export const Example = Html.component({
  name: "SwitchIcons",
  model: Schema.Struct({ on: Schema.Array(SwitchIcons) }),
  message: Message
}).make({
  init: () => ({ on: ["selected", "both"] }),
  update: {
    Toggled: ($, { icons, on }) =>
      $.evolve({ on: (list) => (on ? [...list, icons] : list.filter((item) => item !== icons)) })
  },
  view: (h, model) =>
    h.div(
      SwitchIcons.literals.map((icons) =>
        Switch(h, {
          label: icons,
          icons,
          checked: model.on.includes(icons),
          onToggle: (on) => Message.Toggled({ icons, on })
        })
      ),
      Switch(h, { label: "Disabled", checked: true, icons: "selected", disabled: true })
    )
})
