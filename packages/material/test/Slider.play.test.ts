// Sliders: keys and events.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { CenteredSlider, RangeSlider, Slider } from "../src/components/Slider/Slider.ts"

const DemoMessage = UiSchema.TaggedEnum({
  MovedVolume: { volume: Schema.Finite },
  CommittedVolume: { volume: Schema.Finite },
  MovedBalance: { balance: Schema.Finite },
  MovedPrice: { start: Schema.Finite, end: Schema.Finite }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({
    volume: Schema.Finite,
    committed: Schema.Finite,
    balance: Schema.Finite,
    price: Schema.Tuple([Schema.Finite, Schema.Finite])
  }),
  message: DemoMessage
}).make({
  init: () => ({ volume: 40, committed: 40, balance: 0, price: [20, 60] as const }),
  update: {
    MovedVolume: ($, { volume }) => $.evolve({ volume }),
    CommittedVolume: ($, { volume }) => $.evolve({ committed: volume }),
    MovedBalance: ($, { balance }) => $.evolve({ balance }),
    MovedPrice: ($, { end, start }) => $.evolve({ price: [start, end] as const })
  },
  view: (h, model) =>
    h.div(
      Slider(h, {
        key: "volume",
        label: "Volume",
        value: model.volume,
        size: "medium",
        icon: "volume_up",
        valueIndicator: true,
        valueText: (volume) => `${volume}%`,
        disabled: h.props.disabled,
        onMove: (volume) => DemoMessage.MovedVolume({ volume }),
        onCommit: (volume) => DemoMessage.CommittedVolume({ volume })
      }),
      CenteredSlider(h, {
        key: "balance",
        label: "Balance",
        min: -10,
        max: 10,
        step: 2,
        stops: true,
        orientation: "vertical",
        value: model.balance,
        onMove: (balance) => DemoMessage.MovedBalance({ balance })
      }),
      RangeSlider(h, {
        key: "price",
        label: "Price",
        step: 10,
        minStepsBetweenValues: 1,
        value: model.price,
        onMove: ([start, end]) => DemoMessage.MovedPrice({ start, end })
      }),
      h.output.children(
        `volume ${model.volume} committed ${model.committed} balance ${model.balance} price ${model.price.join("-")}`
      )
    )
})

const volume = HtmlLocator.role("slider", { name: "Volume" })
const balance = HtmlLocator.role("slider", { name: "Balance" })
const minimum = HtmlLocator.role("slider", { name: "Minimum" })
const maximum = HtmlLocator.role("slider", { name: "Maximum" })
const status = (text: string) => Locator.text(text)

layer(TestHost.layer(), { buildPerTest: true })("Slider", (it) => {
  it.effect("is a named range input that reports its value and its text", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(volume).toHaveAttribute("aria-valuenow", "40")
      yield* play.expect(volume).toHaveAttribute("aria-valuetext", "40%")
      yield* play.expect(volume).toHaveAttribute("min", "0")
      yield* play.expect(volume).toHaveAttribute("max", "100")
      yield* play.expect(volume).toHaveAttribute("aria-orientation", "horizontal")
      yield* play.expect(balance).toHaveAttribute("aria-orientation", "vertical")
    })
  )

  it.effect("moves with the keyboard and commits each key", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.keydown(volume, "ArrowRight")
      yield* play.expect(status("volume 41 committed 41 balance 0 price 20-60")).toExist()
      yield* play.keydown(volume, "PageUp")
      yield* play.expect(volume).toHaveAttribute("aria-valuenow", "51")
      yield* play.keydown(volume, "End")
      yield* play.expect(volume).toHaveAttribute("aria-valuetext", "100%")
      yield* play.keydown(volume, "Home")
      yield* play.expect(status("volume 0 committed 0 balance 0 price 20-60")).toExist()
    })
  )

  it.effect("a centered slider moves either side of the middle", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.keydown(balance, "ArrowDown")
      yield* play.expect(balance).toHaveAttribute("aria-valuenow", "-2")
      yield* play.keydown(balance, "ArrowUp")
      yield* play.keydown(balance, "ArrowUp")
      yield* play.expect(status("volume 40 committed 40 balance 2 price 20-60")).toExist()
    })
  )

  it.effect("a range slider's handles stay a step apart", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(HtmlLocator.role("group", { name: "Price" })).toExist()
      yield* play.keydown(maximum, "Home")
      yield* play.expect(maximum).toHaveAttribute("aria-valuenow", "30")
      yield* play.keydown(minimum, "End")
      yield* play.expect(status("volume 40 committed 40 balance 0 price 20-30")).toExist()
      yield* play.keydown(minimum, "ArrowLeft")
      yield* play.expect(minimum).toHaveAttribute("aria-valuenow", "10")
    })
  )

  it.effect("sends nothing while disabled", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: true })
      yield* play.expect(volume).toBeDisabled()
      yield* play.expect(balance).toBeDisabled(false)
    })
  )
})

layer(TestHost.layer(), { buildPerTest: true })("Slider markup", (it) => {
  it.effect("draws the track segments, the stops and the centered side as data", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      const centered = Locator.className("md-slider--centered")
      yield* play.expect(centered).toHaveAttribute("data-handle", "at")
      yield* play.expect(centered).toHaveAttribute("data-orientation", "vertical")
      yield* play.keydown(balance, "ArrowDown")
      yield* play.expect(centered).toHaveAttribute("data-handle", "before")
      yield* play.expect(Locator.className("md-slider--stops")).toExist()
      // A standard slider has no start segment; the others do.
      const standard = Locator.className("md-slider--standard")
      yield* play.expect(Locator.className("md-slider__segment--start").pipe(Locator.inside(standard))).toBeAbsent()
      yield* play.expect(Locator.className("md-slider__segment--start").pipe(Locator.inside(centered))).toExist()
      // The inset icon is drawn in the active and the end segment.
      yield* play.expect(Locator.className("md-slider__icon").pipe(Locator.inside(standard))).toHaveCount(2)
      // The value indicator shows the value text, hidden from assistive technology.
      yield* play.expect(Locator.className("md-slider__value-indicator")).toHaveAttribute("aria-hidden", "true")
      yield* play.expect(Locator.className("md-slider__value-text")).toHaveText("40%")
    })
  )

  it.effect("an arrow with Space held takes the larger step, as Shift does", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.fire(volume, "keydown", { key: " " })
      yield* play.fire(volume, "keydown", { key: "ArrowRight" })
      yield* play.expect(status("volume 50 committed 50 balance 0 price 20-60")).toExist()
      yield* play.fire(volume, "keydown", { key: "ArrowLeft" })
      yield* play.expect(volume).toHaveAttribute("aria-valuenow", "40")
      yield* play.fire(volume, "keyup", { key: " " })
      yield* play.fire(volume, "keydown", { key: "ArrowRight" })
      yield* play.expect(volume).toHaveAttribute("aria-valuenow", "41")
    })
  )
})
