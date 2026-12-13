// Checkbox: ARIA, keyboard and group behaviour.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Checkbox, CheckboxGroup } from "../src/components/Checkbox/Checkbox.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean },
  UpdatedToppings: { value: Schema.Array(Schema.String) }
})

const toppings = ["olives", "basil"]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ indeterminate: Schema.Boolean }),
  model: Schema.Struct({ terms: Schema.Boolean, toppings: Schema.Array(Schema.String) }),
  message: DemoMessage
}).make({
  init: () => ({ terms: false, toppings: ["olives"] }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ terms: () => checked }),
    UpdatedToppings: ($, { value }) => $.evolve({ toppings: () => value })
  },
  view: (h, model) =>
    h.div(
      Checkbox(h, {
        key: "terms",
        label: "I accept the terms",
        checked: model.terms,
        indeterminate: h.props.indeterminate,
        onToggle: (checked) => DemoMessage.ToggledTerms({ checked })
      }),
      Checkbox(h, { key: "error", ariaLabel: "Required", error: true }),
      Checkbox(h, { key: "off", ariaLabel: "Unavailable", disabled: true, checked: true }),
      CheckboxGroup(h, {
        key: "toppings",
        label: "Toppings",
        value: model.toppings,
        allValues: toppings,
        onUpdate: (value) => DemoMessage.UpdatedToppings({ value: [...value] }),
        children: [
          Checkbox(h, { key: "all", parent: true, label: "All toppings" }),
          Checkbox(h, { key: "olives", value: "olives", label: "Olives" }),
          Checkbox(h, { key: "basil", value: "basil", label: "Basil" })
        ]
      }),
      h.output.children(`terms: ${model.terms} toppings: ${model.toppings.join(",") || "none"}`)
    )
})

const terms = HtmlLocator.role("checkbox", { name: "I accept the terms" })
const all = HtmlLocator.role("checkbox", { name: "All toppings" })
const basil = HtmlLocator.role("checkbox", { name: "Basil" })
const output = (text: string) => Locator.text(text)

layer(TestHost.layer(), { buildPerTest: true })("Checkbox", (it) => {
  it.effect("is a checkbox named by its label, with its state in aria-checked", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { indeterminate: false })
      yield* play.expect(terms).toHaveAttribute("aria-checked", "false")
      yield* play.expect(terms).toHaveAttribute("data-unchecked", "")
      yield* play.expect(HtmlLocator.role("checkbox", { name: "Required" })).toHaveAttribute("aria-invalid", "true")
      const off = HtmlLocator.role("checkbox", { name: "Unavailable" })
      yield* play.expect(off).toBeDisabled()
      yield* play.expect(off).toHaveAttribute("aria-checked", "true")
    })
  )

  it.effect("a click asks for the other value; the caller stores it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { indeterminate: false })
      yield* play.click(terms)
      yield* play.expect(output("terms: true toppings: olives")).toExist()
      yield* play.expect(terms).toHaveAttribute("aria-checked", "true")
      yield* play.expect(terms).toHaveAttribute("data-checked", "")
      yield* play.click(terms)
      yield* play.expect(output("terms: false toppings: olives")).toExist()
    })
  )

  it.effect("indeterminate reads mixed, and a click checks it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { indeterminate: true })
      yield* play.expect(terms).toHaveAttribute("aria-checked", "mixed")
      yield* play.expect(terms).toHaveAttribute("data-indeterminate", "")
      yield* play.click(terms)
      yield* play.expect(output("terms: true toppings: olives")).toExist()
    })
  )

  it.effect("a parent checkbox shows and sets its group", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { indeterminate: false })
      yield* play.expect(HtmlLocator.role("group", { name: "Toppings" })).toExist()
      yield* play.expect(all).toHaveAttribute("aria-checked", "mixed")
      yield* play.click(all)
      yield* play.expect(output("terms: false toppings: olives,basil")).toExist()
      yield* play.expect(all).toHaveAttribute("aria-checked", "true")
      yield* play.click(all)
      yield* play.expect(output("terms: false toppings: none")).toExist()
      yield* play.click(basil)
      yield* play.expect(output("terms: false toppings: basil")).toExist()
      yield* play.expect(all).toHaveAttribute("aria-checked", "mixed")
    })
  )
})
