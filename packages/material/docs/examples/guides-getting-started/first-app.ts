import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { defaultConfig, Theme } from "@nmnmcc/material/Theme"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({ ClickedAdd: {}, ClickedReset: {} })

export const Example = Html.component({
  name: "Counter",
  model: Schema.Struct({ count: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedAdd: ($) => $.evolve({ count: (count) => count + 1 }),
    ClickedReset: ($) => $.evolve({ count: () => 0 })
  },
  view: (h, model) =>
    Theme(h, defaultConfig).children(
      h.p.class(className("titleMedium")).children(`${model.count} cups of coffee today`),
      Button(h, { label: "Add a cup", icon: "coffee", onPress: Message.ClickedAdd() }),
      Button(h, { label: "Reset", color: "text", disabled: model.count === 0, onPress: Message.ClickedReset() })
    )
})
