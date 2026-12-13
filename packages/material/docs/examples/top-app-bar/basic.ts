import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"

const Message = UiSchema.TaggedEnum({ ClickedAction: { action: Schema.String } })

export const Example = Html.component({
  name: "TopAppBarExample",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "" }),
  update: {
    ClickedAction: ($, { action }) => $.evolve({ last: () => action })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      TopAppBar(h, {
        title: "Inbox",
        headingLevel: 2,
        navigation: { icon: "menu", label: "Open navigation", onPress: Message.ClickedAction({ action: "Menu" }) },
        actions: [
          { icon: "search", label: "Search", onPress: Message.ClickedAction({ action: "Search" }) },
          { icon: "more_vert", label: "More options", onPress: Message.ClickedAction({ action: "More" }) }
        ]
      }),
      h.p(model.last === "" ? "No action yet" : `Pressed ${model.last}`)
    )
})
