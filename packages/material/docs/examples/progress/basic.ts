import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { LinearProgress } from "@nmnmcc/material/Progress"

const Message = UiSchema.TaggedEnum({ SentChunk: {}, ClickedReset: {} })

export const Example = Html.component({
  name: "ProgressExample",
  model: Schema.Struct({ sent: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ sent: 30 }),
  update: {
    SentChunk: ($) => $.evolve({ sent: (sent) => Math.min(100, sent + 15) }),
    ClickedReset: ($) => $.evolve({ sent: () => 0 })
  },
  view: (h, model) =>
    h.div
      .style({ flexDirection: "column", alignItems: "stretch", width: "100%" })
      .children(
        LinearProgress(h, { label: "Uploading photos", value: model.sent, variant: "wavy" }),
        h.div(
          Button(h, { label: "Send a chunk", color: "tonal", onPress: Message.SentChunk() }),
          Button(h, { label: "Reset", color: "text", onPress: Message.ClickedReset() })
        )
      )
})
