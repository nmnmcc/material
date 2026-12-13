import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ScrollField, scrollFieldRange } from "@nmnmcc/material/ScrollField"

const Message = UiSchema.TaggedEnum({ PickedDay: { value: Schema.String } })

// The caller judges the value: February 2027 has 28 days.
const errorFor = (day: string) => (Number(day) > 28 ? "February has 28 days in 2027" : undefined)

export const Example = Html.component({
  name: "ScrollFieldValidation",
  model: Schema.Struct({ day: Schema.String }),
  message: Message
}).make({
  init: () => ({ day: "30" }),
  update: {
    PickedDay: ($, { value }) => $.evolve({ day: () => value })
  },
  view: (h, model) =>
    h.div(
      ScrollField(h, {
        key: "day",
        props: {
          label: "Day",
          showLabel: true,
          value: model.day,
          options: scrollFieldRange(1, 31),
          errorText: errorFor(model.day),
          invalidText: "Pick a day from 1 to 31"
        },
        onEmit: {
          Picked: ({ value }) => Message.PickedDay({ value }),
          Rejected: () => undefined,
          Focused: () => undefined
        }
      })
    )
})
