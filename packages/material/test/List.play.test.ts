// List: roles, keys, selection, accordion, swipe and reordering.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  InteractiveList,
  List,
  ListAccordion,
  ListAccordionItem,
  type ListEntry,
  ListItem,
  ListItemButton,
  ListSelection,
  ListSortable
} from "../src/components/List/List.ts"

const entries: ReadonlyArray<ListEntry> = [
  { id: "apple" },
  { id: "banana" },
  { id: "cherry", disabled: true },
  { id: "date" }
]

const DemoMessage = UiSchema.TaggedEnum({
  Selected: { selected: Schema.Array(Schema.String) },
  Pressed: { id: Schema.String },
  Toggled: { open: Schema.Array(Schema.String) }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ selection: ListSelection }),
  model: Schema.Struct({
    selected: Schema.Array(Schema.String),
    pressed: Schema.String,
    open: Schema.Array(Schema.String)
  }),
  message: DemoMessage
}).make({
  init: () => ({ selected: [], pressed: "", open: [] }),
  update: {
    Selected: ($, { selected }) => $.evolve({ selected: () => selected }),
    Pressed: ($, { id }) => $.evolve({ pressed: () => id }),
    Toggled: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    h.div(
      InteractiveList(h, {
        props: { items: entries, selection: h.props.selection, selected: model.selected },
        onEmit: { Selected: ({ selected }) => DemoMessage.Selected({ selected }) },
        view: (list) =>
          List(h, { element: list.list(h.ul), label: "Fruit" }).children(
            ...entries.map((entry) =>
              h.props.selection === "none"
                ? ListItemButton(h, {
                    element: list.item(h.button, entry),
                    headline: entry.id,
                    disabled: entry.disabled,
                    onPress: DemoMessage.Pressed({ id: entry.id })
                  }).key(entry.id)
                : ListItem(h, { element: list.option(h.li, entry), headline: entry.id, disabled: entry.disabled }).key(
                    entry.id
                  )
            )
          )
      }),
      ListAccordion(h, {
        value: model.open,
        onToggle: (open) => DemoMessage.Toggled({ open }),
        children: [
          ListAccordionItem(h, { value: "general", headline: "General", children: [h.p("General panel")] }),
          ListAccordionItem(h, { value: "privacy", headline: "Privacy", children: [h.p("Privacy panel")] })
        ]
      }),
      h.output.children(
        `selected: ${model.selected.join(",")}; pressed: ${model.pressed}; open: ${model.open.join(",")}`
      )
    )
})

const row = (name: string) => HtmlLocator.role("button", { name })
const option = (name: string) => HtmlLocator.role("option", { name })

layer(TestHost.layer(), { buildPerTest: true })("InteractiveList", (it) => {
  it.effect("one tab stop; arrows, Home and End move and skip disabled rows", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { selection: "none" })
      yield* play.expect(HtmlLocator.role("list", { name: "Fruit" })).toExist()
      yield* play.expect(row("apple")).toHaveAttribute("tabindex", "0")
      yield* play.expect(row("banana")).toHaveAttribute("tabindex", "-1")
      yield* play.focus(row("apple"))
      yield* play.press("ArrowDown")
      yield* play.expect(row("banana")).toHaveAttribute("tabindex", "0")
      yield* play.expect(row("apple")).toHaveAttribute("tabindex", "-1")
      yield* play.press("ArrowDown")
      yield* play.expect(row("date")).toHaveAttribute("tabindex", "0")
      yield* play.press("ArrowDown")
      yield* play.expect(row("apple")).toHaveAttribute("tabindex", "0")
      yield* play.press("ArrowLeft")
      yield* play.expect(row("date")).toHaveAttribute("tabindex", "0")
      yield* play.press("Home")
      yield* play.expect(row("apple")).toHaveAttribute("tabindex", "0")
      yield* play.press("End")
      yield* play.expect(row("date")).toHaveAttribute("tabindex", "0")
      yield* play.click(row("banana"))
      yield* play.expect(Locator.text("selected: ; pressed: banana; open: ")).toExist()
    })
  )

  it.effect("a single selection list is a listbox; a click selects one option", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { selection: "single" })
      yield* play.expect(HtmlLocator.role("listbox", { name: "Fruit" })).toExist()
      yield* play.expect(option("apple")).toHaveAttribute("aria-selected", "false")
      yield* play.click(option("banana"))
      yield* play.expect(option("banana")).toHaveAttribute("aria-selected", "true")
      yield* play.click(option("apple"))
      yield* play.expect(option("apple")).toHaveAttribute("aria-selected", "true")
      yield* play.expect(option("banana")).toHaveAttribute("aria-selected", "false")
      yield* play.click(option("cherry"))
      yield* play.expect(option("cherry")).toHaveAttribute("aria-disabled", "true")
      yield* play.expect(Locator.text("selected: apple; pressed: ; open: ")).toExist()
    })
  )

  it.effect("a multiple selection list toggles, moves with Shift, and selects all", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { selection: "multiple" })
      yield* play.expect(HtmlLocator.role("listbox", { name: "Fruit" })).toHaveAttribute("aria-multiselectable", "true")
      yield* play.focus(option("apple"))
      yield* play.press("Enter")
      yield* play.expect(option("apple")).toHaveAttribute("aria-selected", "true")
      yield* play.press("ArrowDown", { shift: true })
      yield* play.expect(option("banana")).toHaveAttribute("aria-selected", "true")
      yield* play.expect(option("banana")).toHaveAttribute("tabindex", "0")
      yield* play.press("a", { ctrl: true })
      yield* play.expect(Locator.text("selected: apple,banana,date; pressed: ; open: ")).toExist()
      yield* play.press("a", { ctrl: true })
      yield* play.expect(Locator.text("selected: ; pressed: ; open: ")).toExist()
    })
  )
})

layer(TestHost.layer(), { buildPerTest: true })("ListAccordion", (it) => {
  it.effect("a row is a heading's button that expands its panel", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { selection: "none" })
      yield* play.expect(HtmlLocator.role("heading", { name: "General", level: 3 })).toExist()
      const general = HtmlLocator.role("button", { name: "General" })
      yield* play.expect(general).toHaveAttribute("aria-expanded", "false")
      yield* play.click(general)
      yield* play.expect(general).toHaveAttribute("aria-expanded", "true")
      yield* play.expect(Locator.text("General panel")).toExist()
      yield* play.expect(Locator.text("selected: ; pressed: ; open: general")).toExist()
    })
  )
})

const SortMessage = UiSchema.TaggedEnum({ Reordered: { from: Schema.Finite, to: Schema.Finite } })

const Sort = Html.component({
  name: "Sort",
  model: Schema.Struct({ tasks: Schema.Array(Schema.String) }),
  message: SortMessage
}).make({
  init: () => ({ tasks: ["Water", "Call"] }),
  update: {
    Reordered: ($, { from, to }) =>
      $.evolve({
        tasks: (tasks) => {
          const next = tasks.filter((_, index) => index !== from)
          next.splice(to, 0, tasks[from]!)
          return next
        }
      })
  },
  view: (h, model) =>
    h.div(
      ListSortable(h, {
        key: "tasks",
        items: model.tasks.map((task) => ({ id: task, headline: task })),
        onReorder: (from, to) => SortMessage.Reordered({ from, to })
      }),
      h.output.children(model.tasks.join(","))
    )
})

layer(TestHost.layer(), { buildPerTest: true })("ListSortable", (it) => {
  it.effect("a row is picked up, moved and dropped with its handle, and announced", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Sort, {})
      const handle = HtmlLocator.role("button", { name: "Reorder Water" })
      yield* play.focus(handle)
      yield* play.click(handle)
      yield* play
        .expect(Locator.text("Picked up Water, position 1 of 2. Arrow keys move it, Enter drops it, Escape cancels."))
        .toExist()
      yield* play.press("ArrowDown")
      yield* play.click(handle)
      yield* play.expect(Locator.text("Call,Water")).toExist()
      yield* play.expect(Locator.text("Dropped Water, position 2 of 2")).toExist()
    })
  )
})
