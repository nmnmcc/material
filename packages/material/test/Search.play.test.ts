// Search: the combobox, the view and what it reports, docked and full-screen.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Search, SearchLayout, type SearchSuggestion } from "../src/components/Search/Search.ts"

const DemoMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  UpdatedQuery: { query: Schema.String },
  Picked: { value: Schema.String },
  Submitted: { query: Schema.String },
  PressedVoice: {}
})

const suggestions: ReadonlyArray<SearchSuggestion> = [
  { value: "lisbon", label: "Lisbon", supportingText: "Portugal", icon: "location_on" },
  { value: "lima", label: "Lima", supportingText: "Peru", icon: "location_on" },
  { value: "oslo", label: "Oslo", supportingText: "Norway", icon: "location_on" }
]

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ layout: SearchLayout }),
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, log: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ open: false, query: "", log: "" }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: () => true }),
    RequestedClose: ($) => $.evolve({ open: () => false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query: () => query }),
    Picked: ($, { value }) => $.evolve({ open: () => false, log: () => `picked ${value}` }),
    Submitted: ($, { query }) => $.evolve({ open: () => false, log: () => `searched ${query}` }),
    PressedVoice: ($) => $.evolve({ log: () => "voice" })
  },
  view: (h, model) =>
    h.div(
      Search(h, {
        key: "places",
        label: "Search places",
        placeholder: "Hinted search text",
        query: model.query,
        open: model.open,
        suggestions,
        filter: "startsWith",
        layout: h.props.layout,
        actions: [{ icon: "mic", label: "Voice search", onPress: DemoMessage.PressedVoice() }],
        emptyText: "No places",
        onRequestOpen: DemoMessage.RequestedOpen(),
        onRequestClose: DemoMessage.RequestedClose(),
        onUpdate: (query) => DemoMessage.UpdatedQuery({ query }),
        onPick: (value) => DemoMessage.Picked({ value }),
        onSubmit: (query) => DemoMessage.Submitted({ query })
      }),
      h.output.children(model.log)
    )
})

// Once open, the input is a combobox of the same name, so find the bar by its class.
const bar = Locator.className("md-search__trigger")
const input = Locator.className("md-search__input")
const back = HtmlLocator.role("button", { name: "Back" })
const voice = HtmlLocator.role("button", { name: "Voice search" })
const option = (name: RegExp) => HtmlLocator.role("option", { name })

for (const layout of SearchLayout.literals) {
  layer(TestHost.layer(), { buildPerTest: true })(`Search (${layout})`, (it) => {
    it.effect("the bar is a named button that opens a dialog with a combobox", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play
          .expect(HtmlLocator.role("button", { name: "Search places" }))
          .toHaveAttribute("aria-haspopup", "dialog")
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
        yield* play.expect(Locator.text("Hinted search text")).toExist()
        yield* play.click(bar)
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "true")
        yield* play.expect(HtmlLocator.role("dialog")).toExist()
        // Focus moves in a browser only: Search.conformance.test.ts checks it.
        yield* play.expect(input).toHaveAttributes({ role: "combobox", type: "search" })
        yield* play.expect(HtmlLocator.role("listbox")).toExist()
        yield* play.expect(HtmlLocator.role("option")).toHaveCount(3)
      })
    )

    it.effect("typing reports the query; the suggestions follow it", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.type(input, "li")
        yield* play.expect(input).toHaveValue("li")
        yield* play.expect(HtmlLocator.role("option")).toHaveCount(2)
        yield* play.type(input, "x")
        yield* play.expect(HtmlLocator.role("option")).toHaveCount(0)
        yield* play.expect(Locator.text("No places")).toExist()
      })
    )

    it.effect("a status announces how many suggestions there are", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.expect(Locator.text("3 suggestions")).toExist()
        yield* play.type(input, "lim")
        yield* play.expect(Locator.text("1 suggestion")).toExist()
      })
    )

    it.effect("the arrow keys highlight a suggestion and Enter picks it", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.keydown(input, "ArrowDown")
        yield* play.expect(option(/Lisbon/)).toHaveAttribute("data-highlighted", "")
        yield* play.keydown(input, "ArrowDown")
        yield* play.expect(option(/Lima/)).toHaveAttribute("data-highlighted", "")
        yield* play.expect(input).toHaveAttribute("aria-activedescendant", /.+/)
        yield* play.keydown(input, "Enter")
        yield* play.expect(Locator.text("picked lima")).toExist()
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
      })
    )

    it.effect("a pressed suggestion is picked", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.click(option(/Oslo/))
        yield* play.expect(Locator.text("picked oslo")).toExist()
      })
    )

    it.effect("Enter with no suggestion highlighted submits the query", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.type(input, "Porto")
        yield* play.submit(HtmlLocator.role("search"))
        yield* play.expect(Locator.text("searched Porto")).toExist()
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
      })
    )

    it.effect("Escape and the back button close the view", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.keydown(input, "Escape")
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
        yield* play.click(bar)
        yield* play.click(back)
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
      })
    )

    it.effect("the clear button empties the query", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(bar)
        yield* play.expect(HtmlLocator.role("button", { name: "Clear" })).toBeAbsent()
        yield* play.type(input, "Lis")
        yield* play.click(HtmlLocator.role("button", { name: "Clear" }))
        yield* play.expect(input).toHaveValue("")
      })
    )

    it.effect("a bar action is its own button", () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Demo, { layout })
        yield* play.click(voice)
        yield* play.expect(Locator.text("voice")).toExist()
        yield* play.expect(bar).toHaveAttribute("aria-expanded", "false")
      })
    )
  })
}
