import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AssistChip, SuggestionChip } from "@nmnmcc/material/Chip"

const Message = UiSchema.TaggedEnum({ PressedReply: { reply: Schema.String } })

export const Example = Html.component({
  name: "ChipAssist",
  model: Schema.Struct({ reply: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ reply: null }),
  update: {
    PressedReply: ($, { reply }) => $.evolve({ reply: () => reply })
  },
  view: (h, model) =>
    h.div(
      AssistChip(h, { label: "Add to calendar", icon: "event" }),
      AssistChip(h, { label: "Directions", icon: "directions", style: "elevated" }),
      AssistChip(h, { label: "Open map", icon: "map", href: "https://www.openstreetmap.org", target: "_blank" }),
      ["Sounds good", "See you there"].map((reply) =>
        SuggestionChip(h, { key: reply, label: reply, onPress: Message.PressedReply({ reply }) })
      ),
      h.span(model.reply === null ? "" : `Sent: ${model.reply}`)
    )
})
