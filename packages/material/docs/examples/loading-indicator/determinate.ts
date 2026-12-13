import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { LoadingIndicator } from "@nmnmcc/material/LoadingIndicator"

const Message = UiSchema.TaggedEnum({ Pulled: {}, Released: {} })

export const Example = Html.component({
  name: "LoadingIndicatorDeterminate",
  model: Schema.Struct({ pulled: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ pulled: 0.4 }),
  update: {
    Pulled: ($) => $.evolve({ pulled: (pulled) => Math.min(1, pulled + 0.2) }),
    Released: ($) => $.evolve({ pulled: () => 0 })
  },
  view: (h, model) =>
    h.div(
      LoadingIndicator(h, { label: "Pull to refresh", contained: true, progress: model.pulled }),
      Button(h, { label: "Pull further", color: "tonal", onPress: Message.Pulled() }),
      Button(h, { label: "Release", color: "text", onPress: Message.Released() })
    )
})
