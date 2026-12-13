import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { DateRange, DateRangePickerDialog } from "@nmnmcc/material/DatePicker"

const today = DateTime.makeUnsafe({ year: 2026, month: 12, day: 13 })

const Message = UiSchema.TaggedEnum({
  ClickedChoose: {},
  ConfirmedRange: { range: Schema.NullOr(DateRange) },
  ClosedPicker: {}
})

export const Example = Html.component({
  name: "DateRangePickerExample",
  model: Schema.Struct({ stay: Schema.NullOr(DateRange), open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ stay: null, open: false }),
  update: {
    ClickedChoose: ($) => $.evolve({ open: () => true }),
    ConfirmedRange: ($, { range }) => $.set({ stay: range, open: false }),
    ClosedPicker: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, {
        label:
          model.stay === null
            ? "Choose dates"
            : `${DateTime.formatIsoDateUtc(model.stay.start)} to ${DateTime.formatIsoDateUtc(model.stay.end)}`,
        icon: "date_range",
        color: "tonal",
        onPress: Message.ClickedChoose()
      }),
      DateRangePickerDialog(h, {
        props: { open: model.open, value: model.stay, today, min: today, months: 6 },
        onEmit: {
          Confirmed: ({ range }) => Message.ConfirmedRange({ range }),
          RequestedClose: () => Message.ClosedPicker()
        }
      })
    )
})
