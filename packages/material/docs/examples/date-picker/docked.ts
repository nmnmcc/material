import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DockedDatePicker } from "@nmnmcc/material/DatePicker"

// A fixed day keeps the example stable. In an app, pass the current day,
// read with `DateTime.nowInCurrentZone` in a Command.
const today = DateTime.makeUnsafe({ year: 2026, month: 12, day: 13 })

const Message = UiSchema.TaggedEnum({ PickedDeparture: { date: Schema.NullOr(Schema.DateTimeUtc) } })

export const Example = Html.component({
  name: "DockedDatePickerExample",
  model: Schema.Struct({ departure: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ departure: null }),
  update: {
    PickedDeparture: ($, { date }) => $.evolve({ departure: () => date })
  },
  view: (h, model) =>
    h.div(
      DockedDatePicker(h, {
        props: { value: model.departure, today, min: today, label: "Departure" },
        onEmit: { Picked: ({ date }) => Message.PickedDeparture({ date }) }
      }),
      h.span(model.departure === null ? "No date" : DateTime.formatIsoDateUtc(model.departure))
    )
})
