import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChipSet, ChipSetItem } from "@nmnmcc/material/Chip"

const Message = UiSchema.TaggedEnum({ RemovedRecipient: { name: Schema.String } })

export const Example = Html.component({
  name: "ChipInput",
  model: Schema.Struct({ recipients: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ recipients: ["Ada", "Grace", "Alan", "Edsger"] }),
  update: {
    RemovedRecipient: ($, { name }) => $.evolve({ recipients: (list) => list.filter((item) => item !== name) })
  },
  view: (h, model) =>
    ChipSet(h, {
      key: "recipients",
      props: {
        label: "Recipients",
        chips: model.recipients.map((name) =>
          ChipSetItem.Input({ value: name, label: name, icon: "person", removeOnly: true })
        )
      },
      onEmit: (event) =>
        event._tag === "RequestedRemove" ? Message.RemovedRecipient({ name: event.value }) : undefined
    })
})
