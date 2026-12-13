import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ScrollField, scrollFieldRange } from "@nmnmcc/material/ScrollField"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const fields = [
  { id: "minute", label: "Minute", options: scrollFieldRange(0, 59, { digits: 2 }), loop: true },
  { id: "month", label: "Month", options: months, loop: true },
  { id: "year", label: "Year", options: scrollFieldRange(1970, 2070), size: "large" as const }
]

const Message = UiSchema.TaggedEnum({ Picked: { id: Schema.String, value: Schema.String } })

export const Example = Html.component({
  name: "ScrollFieldOptions",
  model: Schema.Record(Schema.String, Schema.String),
  message: Message
}).make({
  init: () => ({ minute: "30", month: "Nov", year: "2027" }),
  update: {
    Picked: ($, { id, value }) => $.set({ ...$.model, [id]: value })
  },
  view: (h, model) =>
    h.div(
      fields.map(({ id, ...field }) =>
        ScrollField(h, {
          key: id,
          props: { ...field, showLabel: true, value: model[id] ?? "" },
          onEmit: {
            Picked: ({ value }) => Message.Picked({ id, value }),
            Rejected: () => undefined,
            Focused: () => undefined
          }
        })
      )
    )
})
