import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { DatePickerDialog } from "@nmnmcc/material/DatePicker"

const today = DateTime.makeUnsafe({ year: 2026, month: 12, day: 13 })

const Message = UiSchema.TaggedEnum({
  ClickedChoose: {},
  ConfirmedDate: { date: Schema.NullOr(Schema.DateTimeUtc) },
  ClosedPicker: {}
})

export const Example = Html.component({
  name: "DatePickerDialogExample",
  model: Schema.Struct({ birthday: Schema.NullOr(Schema.DateTimeUtc), open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ birthday: null, open: false }),
  update: {
    ClickedChoose: ($) => $.evolve({ open: () => true }),
    ConfirmedDate: ($, { date }) => $.set({ birthday: date, open: false }),
    ClosedPicker: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, {
        label: model.birthday === null ? "Choose birthday" : DateTime.formatIsoDateUtc(model.birthday),
        icon: "calendar_today",
        color: "tonal",
        onPress: Message.ClickedChoose()
      }),
      DatePickerDialog(h, {
        props: { open: model.open, value: model.birthday, today, max: today, clearable: true },
        onEmit: {
          Confirmed: ({ date }) => Message.ConfirmedDate({ date }),
          RequestedClose: () => Message.ClosedPicker()
        }
      })
    )
})
