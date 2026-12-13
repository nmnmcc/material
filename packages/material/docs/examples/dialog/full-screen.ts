import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Dialog } from "@nmnmcc/material/Dialog"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({ ClickedNew: {}, ClickedSave: {}, ClosedDialog: {} })

export const Example = Html.component({
  name: "DialogFullScreenExample",
  model: Schema.Struct({ open: Schema.Boolean, saved: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ open: false, saved: 0 }),
  update: {
    ClickedNew: ($) => $.evolve({ open: () => true }),
    ClickedSave: ($) => $.evolve({ open: () => false, saved: (saved) => saved + 1 }),
    ClosedDialog: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "New event", icon: "add", onPress: Message.ClickedNew() }),
      h.span(`${model.saved} events saved`),
      Dialog(h, {
        props: { open: model.open, variant: "fullScreen", headline: "New event" },
        slots: {
          content: [
            h.p.class(className("bodyLarge")).children("Team offsite, Thursday 10:00 to 16:00."),
            h.p.class(className("bodyMedium")).children("Lunch is provided. Bring a laptop.")
          ],
          actions: [Button(h, { label: "Save", color: "text", onPress: Message.ClickedSave() })]
        },
        onEmit: { RequestedClose: () => Message.ClosedDialog(), Settled: () => undefined }
      })
    )
})
