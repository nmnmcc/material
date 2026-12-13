import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker } from "@nmnmcc/material/DatePicker"

const today = DateTime.makeUnsafe({ year: 2026, month: 12, day: 13 })
const day = (date: number) => DateTime.makeUnsafe({ year: 2026, month: 12, day: date })

const Message = UiSchema.TaggedEnum({ ConfirmedDate: { date: Schema.NullOr(Schema.DateTimeUtc) } })

export const Example = Html.component({
  name: "DatePickerEmbedded",
  model: Schema.Struct({ appointment: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ appointment: day(16) }),
  update: {
    ConfirmedDate: ($, { date }) => $.evolve({ appointment: () => date })
  },
  view: (h, model) =>
    DatePicker(h, {
      props: {
        value: model.appointment,
        today,
        min: today,
        max: day(31),
        firstDayOfWeek: 1,
        unavailable: [day(24), day(25), day(26)]
      },
      onEmit: (event) => (event._tag === "Confirmed" ? Message.ConfirmedDate({ date: event.date }) : undefined)
    })
})
