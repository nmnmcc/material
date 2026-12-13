// Button group semantics, selection rules and the one tab stop.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  ButtonGroup,
  ToggleButtonGroup,
  type ToggleButtonGroupItem
} from "../src/components/ButtonGroup/ButtonGroup.ts"
import { IconButton } from "../src/components/IconButton/IconButton.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Array(Schema.String) },
  ClickedPlay: {}
})

const items: ReadonlyArray<ToggleButtonGroupItem> = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month", disabled: true }
]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ multiple: Schema.Boolean, required: Schema.Boolean, iconOnly: Schema.Boolean }),
  model: Schema.Struct({ value: Schema.Array(Schema.String), plays: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ value: ["day"], plays: 0 }),
  update: {
    ChangedValue: ($, { value }) => $.evolve({ value: () => value }),
    ClickedPlay: ($) => $.evolve({ plays: (n) => n + 1 })
  },
  view: (h, model) =>
    h.div(
      ToggleButtonGroup(h, {
        ariaLabel: "Calendar view",
        multiple: h.props.multiple,
        required: h.props.required,
        iconOnly: h.props.iconOnly,
        items,
        value: model.value,
        onChange: (value) => DemoMessage.ChangedValue({ value: [...value] })
      }),
      ButtonGroup(h, {
        ariaLabel: "Playback",
        items: [
          { value: "back", button: IconButton(h, { icon: "skip_previous", ariaLabel: "Back" }) },
          {
            value: "play",
            button: IconButton(h, { icon: "play_arrow", ariaLabel: "Play", onPress: DemoMessage.ClickedPlay() })
          }
        ]
      }),
      h.output.children(`value: ${model.value.length === 0 ? "none" : model.value.join(",")}; plays: ${model.plays}`)
    )
})

const button = (name: string) => HtmlLocator.role("button", { name })
const output = (text: string) => Locator.text(text)

const make = (props: Partial<typeof Demo.props.Type> = {}) =>
  HtmlPlay.make(Demo, { multiple: false, required: false, iconOnly: false, ...props })

layer(TestHost.layer(), { buildPerTest: true })("ButtonGroup", (it) => {
  it.effect("toggle groups are labelled groups with one tab stop", () =>
    Effect.gen(function* () {
      const play = yield* make()
      yield* play.expect(HtmlLocator.role("group", { name: "Calendar view" })).toExist()
      yield* play.expect(button("Day")).toHaveAttribute("aria-pressed", "true")
      yield* play.expect(button("Day")).toHaveAttribute("tabindex", "0")
      yield* play.expect(button("Week")).toHaveAttribute("tabindex", "-1")
      yield* play.expect(button("Month")).toBeDisabled()
    })
  )

  it.effect("action groups have one tab stop and arrows move inside", () =>
    Effect.gen(function* () {
      const play = yield* make()
      yield* play.expect(HtmlLocator.role("group", { name: "Playback" })).toExist()
      yield* play.expect(button("Back")).toHaveAttribute("tabindex", "0")
      yield* play.expect(button("Play")).toHaveAttribute("tabindex", "-1")
      yield* play.focus(button("Back"))
      yield* play.keydown(button("Back"), "ArrowRight")
      yield* play.expect(button("Play")).toBeFocused()
      yield* play.click(button("Play"))
      yield* play.expect(output("value: day; plays: 1")).toExist()
    })
  )

  it.effect("single select picks one value, and pressing it again clears it", () =>
    Effect.gen(function* () {
      const play = yield* make()
      yield* play.click(button("Week"))
      yield* play.expect(output("value: week; plays: 0")).toExist()
      yield* play.click(button("Week"))
      yield* play.expect(output("value: none; plays: 0")).toExist()
    })
  )

  it.effect("a required single select keeps its value", () =>
    Effect.gen(function* () {
      const play = yield* make({ required: true })
      yield* play.click(button("Day"))
      yield* play.expect(output("value: day; plays: 0")).toExist()
    })
  )

  it.effect("multi select adds and removes values in item order", () =>
    Effect.gen(function* () {
      const play = yield* make({ multiple: true })
      yield* play.click(button("Week"))
      yield* play.expect(output("value: day,week; plays: 0")).toExist()
      yield* play.click(button("Day"))
      yield* play.expect(output("value: week; plays: 0")).toExist()
    })
  )

  it.effect("icon-only buttons are named by their labels", () =>
    Effect.gen(function* () {
      const play = yield* make({ multiple: true, iconOnly: true })
      yield* play.expect(button("Day")).toHaveAttribute("aria-label", "Day")
    })
  )
})
