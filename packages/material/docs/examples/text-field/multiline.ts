import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField } from "@nmnmcc/material/TextField"

const Message = UiSchema.TaggedEnum({ UpdatedNote: { note: Schema.String } })

export const Example = Html.component({
  name: "TextFieldMultiline",
  model: Schema.Struct({ note: Schema.String }),
  message: Message
}).make({
  init: () => ({ note: "Leave the parcel at the back door.\nThe gate code is 4321." }),
  update: {
    UpdatedNote: ($, { note }) => $.evolve({ note: () => note })
  },
  view: (h, model) =>
    h.div.style({ width: "100%" }).children(
      TextField(h, {
        key: "note",
        style: "outlined",
        label: "Delivery note",
        multiline: true,
        rows: 2,
        maxRows: 5,
        maxLength: 200,
        fullWidth: true,
        value: model.note,
        onUpdate: (note) => Message.UpdatedNote({ note })
      })
    )
})
