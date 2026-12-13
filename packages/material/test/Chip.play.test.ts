// Chips: roles, events, removal and the toolbar keys of a chip set.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  AssistChip,
  ChipSet,
  type ChipSetItem,
  FilterChip,
  InputChip,
  SuggestionChip
} from "../src/components/Chip/Chip.ts"

const DemoMessage = UiSchema.TaggedEnum({
  PressedAssist: {},
  ToggledFilter: { selected: Schema.Boolean },
  RemovedInput: {},
  Pressed: { value: Schema.String },
  Toggled: { value: Schema.String, selected: Schema.Boolean },
  Removed: { value: Schema.String }
})

const Demo = Html.component({
  name: "Demo",
  model: Schema.Struct({
    log: Schema.Array(Schema.String),
    filter: Schema.Boolean,
    input: Schema.Boolean,
    selected: Schema.Array(Schema.String),
    people: Schema.Array(Schema.String)
  }),
  message: DemoMessage
}).make({
  init: () => ({ log: [], filter: false, input: true, selected: [], people: ["ada", "grace", "alan"] }),
  update: {
    PressedAssist: ($) => $.evolve({ log: (l) => [...l, "assist"] }),
    ToggledFilter: ($, { selected }) => $.evolve({ filter: () => selected }),
    RemovedInput: ($) => $.evolve({ input: () => false }),
    Pressed: ($, { value }) => $.evolve({ log: (l) => [...l, `pressed ${value}`] }),
    Toggled: ($, { selected, value }) =>
      $.evolve({ selected: (s) => (selected ? [...s, value] : s.filter((x) => x !== value)) }),
    Removed: ($, { value }) => $.evolve({ people: (p) => p.filter((x) => x !== value) })
  },
  view: (h, model) => {
    const chips: ReadonlyArray<ChipSetItem> = [
      { _tag: "Filter", value: "veg", label: "Vegetarian", selected: model.selected.includes("veg") },
      { _tag: "Assist", value: "call", label: "Call", icon: "call" },
      { _tag: "Suggestion", value: "off", label: "Unavailable", disabled: true },
      ...model.people.map((p): ChipSetItem => ({ _tag: "Input", value: p, label: p, removeOnly: true }))
    ]
    return h.div(
      AssistChip(h, { label: "Add to calendar", icon: "event", onPress: DemoMessage.PressedAssist() }),
      AssistChip(h, { label: "Guidelines", href: "#/guidelines" }),
      FilterChip(h, {
        label: "Open now",
        selected: model.filter,
        onToggle: (selected) => DemoMessage.ToggledFilter({ selected })
      }),
      SuggestionChip(h, { label: "Off", disabled: true }),
      model.input
        ? InputChip(h, {
            label: "Tag",
            icon: "sell",
            onPress: DemoMessage.PressedAssist(),
            onRemove: DemoMessage.RemovedInput()
          })
        : null,
      ChipSet(h, {
        key: "set",
        props: { label: "Options", chips },
        onEmit: {
          Pressed: ({ value }) => DemoMessage.Pressed({ value }),
          Toggled: ({ selected, value }) => DemoMessage.Toggled({ value, selected }),
          RequestedRemove: ({ value }) => DemoMessage.Removed({ value })
        }
      }),
      h.output.children(
        `log: ${model.log.join(",") || "none"}; filter: ${model.filter}; input: ${model.input}; selected: ${
          model.selected.join(",") || "none"
        }; people: ${model.people.join(",") || "none"}`
      )
    )
  }
})

const button = (name: string) => HtmlLocator.role("button", { name })
const output = (text: string) => Locator.text(text, { exact: false })

layer(TestHost.layer(), { buildPerTest: true })("Chip", (it) => {
  it.effect("assist chips are buttons or links; filter chips are toggle buttons", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(button("Add to calendar")).toHaveAttribute("type", "button")
      yield* play.expect(HtmlLocator.role("link", { name: "Guidelines" })).toHaveAttribute("href", "#/guidelines")
      yield* play.expect(button("Open now")).toHaveAttribute("aria-pressed", "false")
      yield* play.expect(button("Off")).toBeDisabled()
      yield* play.click(button("Add to calendar"))
      yield* play.expect(output("log: assist;")).toExist()
      yield* play.click(button("Open now"))
      yield* play.expect(output("filter: true")).toExist()
      yield* play.expect(button("Open now")).toHaveAttribute("aria-pressed", "true")
      yield* play.expect(button("Open now")).toHaveAttribute("data-selected", "")
    })
  )

  it.effect("an input chip has a named remove button; Backspace and Delete remove it too", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(button("Remove Tag")).toExist()
      yield* play.keydown(button("Tag"), "Backspace")
      yield* play.expect(output("input: false")).toExist()
    })
  )

  it.effect("the remove button sends onRemove", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(button("Remove Tag"))
      yield* play.expect(output("input: false")).toExist()
      yield* play.expect(output("log: none")).toExist()
    })
  )

  it.effect("a chip set is a toolbar with one tab stop and arrow-key focus", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.expect(HtmlLocator.role("toolbar", { name: "Options" })).toExist()
      yield* play.expect(button("Vegetarian")).toHaveAttribute("tabindex", "0")
      yield* play.expect(button("Call")).toHaveAttribute("tabindex", "-1")
      yield* play.focus(button("Vegetarian"))
      yield* play.keydown(button("Vegetarian"), "ArrowRight")
      yield* play.expect(button("Call")).toBeFocused()
      // The disabled suggestion is skipped.
      yield* play.keydown(button("Call"), "ArrowRight")
      yield* play.expect(button("Remove ada")).toBeFocused()
      yield* play.keydown(button("Remove ada"), "End")
      yield* play.expect(button("Remove alan")).toBeFocused()
      yield* play.keydown(button("Remove alan"), "Home")
      yield* play.expect(button("Vegetarian")).toBeFocused()
    })
  )

  it.effect("a chip set reports presses and toggles", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.click(button("Vegetarian"))
      yield* play.expect(output("selected: veg;")).toExist()
      yield* play.expect(button("Vegetarian")).toHaveAttribute("aria-pressed", "true")
      yield* play.click(button("Call"))
      yield* play.expect(output("log: pressed call;")).toExist()
    })
  )

  it.effect("removing a chip from a set moves focus to the next, or back from the last", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, {})
      yield* play.focus(button("Remove grace"))
      yield* play.keydown(button("Remove grace"), "Delete")
      yield* play.expect(output("people: ada,alan")).toExist()
      yield* play.expect(button("Remove alan")).toBeFocused()
      yield* play.click(button("Remove alan"))
      yield* play.expect(output("people: ada")).toExist()
      yield* play.expect(button("Remove ada")).toBeFocused()
    })
  )
})

const DragDemo = Html.component({
  name: "DragDemo",
  model: Schema.Null,
  message: DemoMessage
}).make({
  init: () => null,
  update: {
    PressedAssist: () => null,
    ToggledFilter: () => null,
    RemovedInput: () => null,
    Pressed: () => null,
    Toggled: () => null,
    Removed: () => null
  },
  view: (h) =>
    h.div(
      AssistChip(h, { label: "Lifted", dragged: true }),
      InputChip(h, { label: "Held", dragged: true, onRemove: DemoMessage.RemovedInput() }).attrs({
        "data-testid": "held"
      }),
      ChipSet(h, {
        key: "set",
        props: {
          label: "Set",
          chips: [{ _tag: "Filter", value: "f", label: "Floating", selected: false, dragged: true }]
        }
      })
    )
})

layer(TestHost.layer(), { buildPerTest: true })("Chip dragged", (it) => {
  it.effect("is marked on a chip alone, an input chip and a chip in a set", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DragDemo, {})
      yield* play.expect(button("Lifted")).toHaveAttribute("data-dragged", "")
      yield* play.expect(Locator.testId("held")).toHaveAttribute("data-dragged", "")
      yield* play.expect(button("Floating")).toHaveAttribute("data-dragged", "")
    })
  )
})

const SingleMessage = UiSchema.TaggedEnum({ PickedChip: { value: Schema.String } })

const SingleDemo = Html.component({
  name: "SingleDemo",
  model: Schema.Struct({ picked: Schema.String }),
  message: SingleMessage
}).make({
  init: () => ({ picked: "Soft" }),
  update: { PickedChip: ($, { value }) => $.evolve({ picked: () => value }) },
  view: (h, model) =>
    ChipSet(h, {
      key: "single",
      props: {
        label: "Select type",
        selection: "single",
        chips: ["Soft", "Hard"].map((label): ChipSetItem => ({
          _tag: "Filter",
          value: label,
          label,
          selected: model.picked === label
        }))
      },
      onEmit: {
        Toggled: ({ value }) => SingleMessage.PickedChip({ value }),
        Pressed: () => undefined,
        RequestedRemove: () => undefined
      }
    })
})

layer(TestHost.layer(), { buildPerTest: true })("Chip single-select", (it) => {
  it.effect("is a radio group where pressing picks one and never unpicks", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(SingleDemo, {})
      const soft = HtmlLocator.role("radio", { name: "Soft" })
      const hard = HtmlLocator.role("radio", { name: "Hard" })
      yield* play.expect(HtmlLocator.role("radiogroup", { name: "Select type" })).toExist()
      yield* play.expect(soft).toHaveAttribute("aria-checked", "true")
      yield* play.click(soft)
      yield* play.expect(soft).toHaveAttribute("aria-checked", "true")
      yield* play.click(hard)
      yield* play.expect(hard).toHaveAttribute("aria-checked", "true")
      yield* play.expect(soft).toHaveAttribute("aria-checked", "false")
    })
  )
})
