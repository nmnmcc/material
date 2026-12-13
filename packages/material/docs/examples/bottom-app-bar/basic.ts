import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { BottomAppBar } from "@nmnmcc/material/BottomAppBar"

const Message = UiSchema.TaggedEnum({ ClickedAction: { action: Schema.String } })

export const Example = Html.component({
  name: "BottomAppBarExample",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "" }),
  update: {
    ClickedAction: ($, { action }) => $.evolve({ last: () => action })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      h.p(model.last === "" ? "No action yet" : `Pressed ${model.last}`),
      BottomAppBar(h, {
        label: "Note actions",
        actions: [
          { icon: "check_box", label: "New list", onPress: Message.ClickedAction({ action: "New list" }) },
          { icon: "brush", label: "New drawing", onPress: Message.ClickedAction({ action: "New drawing" }) },
          { icon: "mic", label: "New voice note", onPress: Message.ClickedAction({ action: "New voice note" }) }
        ],
        fab: { icon: "edit", label: "New note", onPress: Message.ClickedAction({ action: "New note" }) }
      })
    )
})
