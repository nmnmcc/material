import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Dialog } from "@nmnmcc/material/Dialog"

const Message = UiSchema.TaggedEnum({ ClickedDelete: {}, ClickedConfirm: {}, ClosedDialog: {} })

export const Example = Html.component({
  name: "DialogExample",
  model: Schema.Struct({ open: Schema.Boolean, deleted: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, deleted: false }),
  update: {
    ClickedDelete: ($) => $.evolve({ open: () => true }),
    ClickedConfirm: ($) => $.evolve({ open: () => false, deleted: () => true }),
    ClosedDialog: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Delete album", icon: "delete", color: "tonal", onPress: Message.ClickedDelete() }),
      h.span(model.deleted ? "Album deleted" : "Album kept"),
      Dialog(h, {
        props: {
          open: model.open,
          icon: "delete",
          headline: "Delete this album?",
          supportingText: "The 24 photos in it stay in your library."
        },
        slots: {
          content: [],
          actions: [
            Button(h, { label: "Cancel", color: "text", onPress: Message.ClosedDialog() }).attr("autofocus", ""),
            Button(h, { label: "Delete", color: "text", onPress: Message.ClickedConfirm() })
          ]
        },
        onEmit: { RequestedClose: () => Message.ClosedDialog(), Settled: () => undefined }
      })
    )
})
