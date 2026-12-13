// Segmented button selection and keys.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { type Segment, SegmentedButton } from "../src/components/SegmentedButton/SegmentedButton.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Array(Schema.String) }
})

const segments: ReadonlyArray<Segment> = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week", icon: "calendar_view_week" },
  { value: "month", label: "Month", disabled: true },
  { value: "year", icon: "calendar_month", ariaLabel: "Year" }
]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ multiple: Schema.Boolean, required: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.Array(Schema.String) }),
  message: DemoMessage
}).make({
  init: () => ({ value: ["day"] }),
  update: {
    ChangedValue: ($, { value }) => $.evolve({ value: () => value })
  },
  view: (h, model) =>
    h.div(
      SegmentedButton(h, {
        ariaLabel: "Range",
        segments,
        value: model.value,
        multiple: h.props.multiple,
        required: h.props.required,
        onChange: (value) => DemoMessage.ChangedValue({ value: [...value] })
      }),
      h.output.children(`value: ${model.value.length === 0 ? "none" : model.value.join(",")}`)
    )
})

const group = HtmlLocator.role("radiogroup", { name: "Range" })
const day = HtmlLocator.role("radio", { name: "Day" })
const week = HtmlLocator.role("radio", { name: "Week" })
const month = HtmlLocator.role("radio", { name: "Month" })
const year = HtmlLocator.role("radio", { name: "Year" })
const output = (text: string) => Locator.text(text)
const box = (name: string) => HtmlLocator.role("checkbox", { name })

layer(TestHost.layer(), { buildPerTest: true })("SegmentedButton", (it) => {
  it.effect("a single choice is a radio group with one tab stop", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { multiple: false, required: false })
      yield* play.expect(group).toExist()
      yield* play.expect(day).toHaveAttribute("aria-checked", "true")
      yield* play.expect(day).toHaveAttribute("tabindex", "0")
      yield* play.expect(week).toHaveAttribute("aria-checked", "false")
      yield* play.expect(week).toHaveAttribute("tabindex", "-1")
      yield* play.expect(month).toBeDisabled()
    })
  )

  it.effect("single select picks one segment and can clear it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { multiple: false, required: false })
      yield* play.click(week)
      yield* play.expect(output("value: week")).toExist()
      yield* play.expect(week).toHaveAttribute("aria-checked", "true")
      yield* play.expect(day).toHaveAttribute("aria-checked", "false")
      yield* play.click(week)
      yield* play.expect(output("value: none")).toExist()
    })
  )

  it.effect("a required single select keeps its segment", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { multiple: false, required: true })
      // The group asks to clear the value; the button refuses.
      yield* play.click(day)
      yield* play.expect(output("value: day")).toExist()
    })
  )

  it.effect("multi select toggles segments independently", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { multiple: true, required: false })
      yield* play.click(box("Year"))
      yield* play.expect(output("value: day,year")).toExist()
      yield* play.click(box("Day"))
      yield* play.expect(output("value: year")).toExist()
    })
  )

  it.effect("arrow keys, Home and End move focus across enabled segments", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { multiple: false, required: false })
      yield* play.focus(day)
      yield* play.keydown(day, "ArrowRight")
      yield* play.expect(week).toBeFocused()
      // Month is disabled, so focus skips it.
      yield* play.keydown(week, "ArrowRight")
      yield* play.expect(year).toBeFocused()
      yield* play.keydown(year, "Home")
      yield* play.expect(day).toBeFocused()
      yield* play.keydown(day, "End")
      yield* play.expect(year).toBeFocused()
    })
  )
})
