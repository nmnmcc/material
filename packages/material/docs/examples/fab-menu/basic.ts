import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FabMenu } from "@nmnmcc/material/FabMenu"

const Message = UiSchema.TaggedEnum({ PickedCreate: { kind: Schema.String } })

export const Example = Html.component({
  name: "FabMenuExample",
  model: Schema.Struct({ created: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ created: [] }),
  update: {
    PickedCreate: ($, { kind }) => $.evolve({ created: (created) => [...created, kind] })
  },
  view: (h, model) =>
    h.div(
      h.span(model.created.length === 0 ? "Nothing created yet" : `Created: ${model.created.join(", ")}`),
      FabMenu(h, {
        props: {
          icon: "add",
          ariaLabel: "Create",
          items: [
            { value: "note", label: "Note", icon: "edit_note" },
            { value: "checklist", label: "Checklist", icon: "checklist" },
            { value: "photo", label: "Photo", icon: "photo_camera" },
            { value: "drawing", label: "Drawing", icon: "brush" }
          ]
        },
        onEmit: { Picked: ({ value }) => Message.PickedCreate({ kind: value }) }
      })
    )
})
