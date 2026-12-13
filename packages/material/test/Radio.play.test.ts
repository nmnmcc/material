// Radio buttons: ARIA, keyboard picking and labels.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { RadioGroup, type RadioItem } from "../src/components/Radio/Radio.ts"

const DemoMessage = UiSchema.TaggedEnum({
  Picked: { value: Schema.String }
})

const items: ReadonlyArray<RadioItem> = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large", disabled: true },
  { value: "xl", ariaLabel: "Extra large" }
]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ error: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ value: "m" }),
  update: {
    Picked: ($, { value }) => $.evolve({ value: () => value })
  },
  view: (h, model) =>
    h.div(
      RadioGroup(h, {
        key: "size",
        label: "Size",
        value: model.value,
        items,
        error: h.props.error,
        onPick: (value) => DemoMessage.Picked({ value })
      }),
      h.output.children(`size: ${model.value}`)
    )
})

const group = HtmlLocator.role("radiogroup", { name: "Size" })
const small = HtmlLocator.role("radio", { name: "Small" })
const medium = HtmlLocator.role("radio", { name: "Medium" })
const large = HtmlLocator.role("radio", { name: "Large" })
const extra = HtmlLocator.role("radio", { name: "Extra large" })
const output = (text: string) => Locator.text(text)

layer(TestHost.layer(), { buildPerTest: true })("Radio", (it) => {
  it.effect("is a named radio group with one tab stop on the checked radio", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { error: false })
      yield* play.expect(group).toExist()
      yield* play.expect(medium).toHaveAttribute("aria-checked", "true")
      yield* play.expect(medium).toHaveAttribute("tabindex", "0")
      yield* play.expect(small).toHaveAttribute("aria-checked", "false")
      yield* play.expect(small).toHaveAttribute("tabindex", "-1")
      yield* play.expect(large).toBeDisabled()
    })
  )

  it.effect("a click picks a radio", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { error: false })
      yield* play.click(small)
      yield* play.expect(output("size: s")).toExist()
      yield* play.expect(small).toHaveAttribute("aria-checked", "true")
      yield* play.expect(medium).toHaveAttribute("aria-checked", "false")
    })
  )

  it.effect("arrow keys move focus and pick, skipping disabled radios and wrapping", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { error: false })
      yield* play.focus(medium)
      yield* play.keydown(medium, "ArrowDown")
      yield* play.expect(extra).toBeFocused()
      yield* play.expect(output("size: xl")).toExist()
      yield* play.keydown(extra, "ArrowRight")
      yield* play.expect(small).toBeFocused()
      yield* play.expect(output("size: s")).toExist()
      yield* play.keydown(small, "ArrowUp")
      yield* play.expect(extra).toBeFocused()
    })
  )

  it.effect("error marks the group invalid and the radios", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { error: true })
      yield* play.expect(group).toHaveAttribute("aria-invalid", "true")
      yield* play.expect(small).toHaveAttribute("data-error", "")
    })
  )
})
