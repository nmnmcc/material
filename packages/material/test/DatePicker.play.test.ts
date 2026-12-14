import { layer } from "@effect/vitest"
import { DateTime, Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { DatePicker, DateRange, DateRangePicker, DockedDatePicker } from "../src/components/DatePicker/DatePicker.ts"

const day = (month: number, date: number) => DateTime.makeUnsafe({ year: 2025, month, day: date })
const today = day(8, 17)
const iso = (date: DateTime.DateTime | null | undefined) =>
  date === null || date === undefined ? "none" : DateTime.formatIsoDateUtc(date)

const DemoMessage = UiSchema.TaggedEnum({
  ConfirmedDate: { date: Schema.NullOr(Schema.DateTimeUtc) },
  PickedDocked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  ConfirmedRange: { range: Schema.NullOr(DateRange) }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ show: Schema.Literals(["modal", "docked", "range"]) }),
  model: Schema.Struct({
    date: Schema.NullOr(Schema.DateTimeUtc),
    docked: Schema.NullOr(Schema.DateTimeUtc),
    range: Schema.NullOr(DateRange)
  }),
  message: DemoMessage
}).make({
  init: () => ({ date: day(8, 21), docked: null, range: null }),
  update: {
    ConfirmedDate: ($, { date }) => $.evolve({ date }),
    PickedDocked: ($, { date }) => $.evolve({ docked: date }),
    ConfirmedRange: ($, { range }) => $.evolve({ range })
  },
  view: (h, model) =>
    h.div(
      h.props.show === "modal"
        ? DatePicker(h, {
            props: { value: model.date, today, locale: "en-US", unavailable: [day(8, 9)] },
            onEmit: { Confirmed: ({ date }) => DemoMessage.ConfirmedDate({ date }), Cancelled: () => undefined }
          })
        : h.props.show === "docked"
          ? DockedDatePicker(h, {
              props: { value: model.docked, today, locale: "en-US", label: "Departure" },
              onEmit: { Picked: ({ date }) => DemoMessage.PickedDocked({ date }) }
            })
          : DateRangePicker(h, {
              props: { value: model.range, today, locale: "en-US", months: 2 },
              onEmit: { Confirmed: ({ range }) => DemoMessage.ConfirmedRange({ range }), Cancelled: () => undefined }
            }),
      h.output.children(
        `date ${iso(model.date)} docked ${iso(model.docked)} range ${iso(model.range?.start)}..${iso(model.range?.end)}`
      )
    )
})

const dayButton = (name: string) => HtmlLocator.role("button", { name })
const headline = Locator.className("md-date-picker__headline")

layer(TestHost.layer(), { buildPerTest: true })("DatePicker in a host", (it) => {
  it.effect("a pressed day becomes the headline, and OK confirms it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "modal" })
      yield* play.expect(headline).toHaveText("Thu, Aug 21")
      yield* play.expect(dayButton("Thursday, August 21, 2025")).toHaveAttribute("data-selected", "")
      yield* play.expect(dayButton("Sunday, August 17, 2025")).toHaveAttribute("data-today", "")
      yield* play.expect(dayButton("Saturday, August 9, 2025")).toHaveAttribute("aria-disabled", "true")
      yield* play.click(dayButton("Monday, August 25, 2025"))
      yield* play.expect(headline).toHaveText("Mon, Aug 25")
      yield* play.click(HtmlLocator.role("button", { name: "OK" }))
      yield* play.expect(Locator.text("date 2025-08-25 docked none range none..none")).toExist()
    })
  )

  it.effect("the grid moves by keyboard and the arrows change the month", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "modal" })
      const menu = Locator.className("md-date-picker__menu-label")
      yield* play.focus(dayButton("Thursday, August 21, 2025"))
      yield* play.keydown(dayButton("Thursday, August 21, 2025"), "ArrowRight")
      yield* play.expect(dayButton("Friday, August 22, 2025")).toHaveAttribute("tabindex", "0")
      yield* play.keydown(dayButton("Friday, August 22, 2025"), "PageDown")
      yield* play.expect(menu).toHaveText("September 2025")
      yield* play.click(HtmlLocator.role("button", { name: "Previous month" }))
      yield* play.click(HtmlLocator.role("button", { name: "Previous month" }))
      yield* play.expect(menu).toHaveText("July 2025")
    })
  )

  // https://m3.material.io/components/date-pickers/accessibility: Shift + Y moves to the year list.
  it.effect("Shift+Y opens the modal picker's year list on the shown year", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "modal" })
      const picker = Locator.className("md-date-picker")
      const thursday = dayButton("Thursday, August 21, 2025")
      // A Y without Shift is no shortcut.
      yield* play.keydown(thursday, "y")
      yield* play.expectIgnored()
      yield* play.expect(picker).toHaveAttribute("data-view", "day")
      yield* play.keydown(thursday, "Y", { shift: true })
      yield* play.expect(picker).toHaveAttribute("data-view", "year")
      yield* play.expect(HtmlLocator.role("button", { name: "2025" })).toBeFocused()
    })
  )

  it.effect("the docked picker opens from its button and picks the day on OK", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "docked" })
      yield* play.click(HtmlLocator.role("button", { name: "Open calendar" }))
      yield* play.expect(HtmlLocator.role("dialog", { name: "Departure" })).toExist()
      yield* play.click(dayButton("Wednesday, August 20, 2025"))
      yield* play.expect(Locator.text("date 2025-08-21 docked none range none..none")).toExist()
      yield* play.click(HtmlLocator.role("button", { name: "OK" }))
      yield* play.expect(Locator.text("date 2025-08-21 docked 2025-08-20 range none..none")).toExist()
    })
  )

  // https://m3.material.io/components/date-pickers/accessibility: Shift + M and Shift + Y from the grid.
  it.effect("Shift+M and Shift+Y on a docked day open the month and year lists", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "docked" })
      const picker = Locator.className("md-docked-date-picker__popup")
      yield* play.click(HtmlLocator.role("button", { name: "Open calendar" }))
      yield* play.keydown(dayButton("Sunday, August 17, 2025"), "M", { shift: true })
      yield* play.expect(HtmlLocator.role("option", { name: "August" })).toBeFocused()
      yield* play.expect(picker).toExist()
      yield* play.click(HtmlLocator.role("option", { name: "August" }))
      yield* play.keydown(dayButton("Sunday, August 17, 2025"), "Y", { shift: true })
      yield* play.expect(HtmlLocator.role("option", { name: "2025" })).toBeFocused()
    })
  )

  it.effect("the range picker takes two days and saves the range", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { show: "range" })
      yield* play.click(dayButton("Monday, August 18, 2025"))
      yield* play.expect(Locator.className("md-date-range-picker__headline")).toHaveText("Aug 18 – End date")
      yield* play.click(dayButton("Friday, August 22, 2025"))
      yield* play.expect(Locator.className("md-date-range-picker__headline")).toHaveText("Aug 18 – Aug 22")
      yield* play.expect(dayButton("Wednesday, August 20, 2025")).toHaveAttribute("data-in-range", "")
      yield* play.click(HtmlLocator.role("button", { name: "Save" }))
      yield* play.expect(Locator.text("date 2025-08-21 docked none range 2025-08-18..2025-08-22")).toExist()
    })
  )
})
