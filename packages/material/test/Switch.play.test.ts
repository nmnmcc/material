// Switch: ARIA, toggling and element identity by key.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Switch } from "../src/components/Switch/Switch.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ToggledWifi: { checked: Schema.Boolean }
})

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({ wifi: Schema.Boolean }),
  message: DemoMessage
}).make({
  init: () => ({ wifi: false }),
  update: {
    ToggledWifi: ($, { checked }) => $.evolve({ wifi: () => checked })
  },
  view: (h, model) =>
    h.div(
      Switch(h, {
        label: "Wi-Fi",
        checked: model.wifi,
        icons: "both",
        onToggle: (checked) => DemoMessage.ToggledWifi({ checked })
      }),
      Switch(h, { ariaLabel: "Airplane mode", checked: true, disabled: true }),
      h.output.children(`wifi: ${model.wifi}`)
    )
})

const KeyedMessage = UiSchema.TaggedEnum({ ToggledBluetooth: {} })

// Toggling Bluetooth adds a switch before it.
const Keyed = Html.component({
  name: "Keyed",
  model: Schema.Struct({ added: Schema.Boolean }),
  message: KeyedMessage
}).make({
  init: () => ({ added: false }),
  update: { ToggledBluetooth: ($) => $.evolve({ added: () => true }) },
  view: (h, model) =>
    h.div(
      model.added ? Switch(h, { key: "wifi", label: "Wi-Fi", checked: false }) : null,
      Switch(h, {
        key: "bluetooth",
        label: "Bluetooth",
        checked: true,
        onToggle: () => KeyedMessage.ToggledBluetooth()
      })
    )
})

const wifi = HtmlLocator.role("switch", { name: "Wi-Fi" })
const airplane = HtmlLocator.role("switch", { name: "Airplane mode" })
const output = (text: string) => Locator.text(text)

layer(TestHost.layer(), { buildPerTest: true })("Switch", (it) => {
  it.effect("is a switch named by its label", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(wifi).toHaveAttribute("aria-checked", "false")
      yield* play.expect(wifi).toHaveAttribute("data-unchecked", "")
      yield* play.expect(wifi).toHaveAttribute("type", "button")
      yield* play.expect(airplane).toHaveAttribute("aria-checked", "true")
      yield* play.expect(airplane).toBeDisabled()
    })
  )

  it.effect("a key keeps a switch's element, and focus, when one is added before it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Keyed, {})
      const bluetooth = HtmlLocator.role("switch", { name: "Bluetooth" })
      yield* play.click(bluetooth)
      yield* play.expect(HtmlLocator.role("switch", { name: "Wi-Fi" })).toExist()
      yield* play.expect(bluetooth).toBeFocused()
    })
  )

  it.effect("a click asks for the other value; the caller stores it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(wifi)
      yield* play.expect(output("wifi: true")).toExist()
      yield* play.expect(wifi).toHaveAttribute("aria-checked", "true")
      yield* play.expect(wifi).toHaveAttribute("data-checked", "")
      yield* play.click(wifi)
      yield* play.expect(output("wifi: false")).toExist()
    })
  )
})
