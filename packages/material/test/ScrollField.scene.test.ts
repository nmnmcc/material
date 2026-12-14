// Scroll field ARIA, keyboard, typed input, the caret and events:
// https://m3.material.io/components/scroll-fields/accessibility and
// https://m3.material.io/components/scroll-fields/specs (anatomy: the cursor).
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Typeahead } from "effect/ui/kit"
import { Locator, Story } from "effect/ui/testing"
import {
  loopCycles,
  matchOption,
  ScrollField,
  ScrollFieldEvents,
  ScrollFieldGroup,
  ScrollFieldGroupEvents,
  ScrollFieldGroupMessage,
  ScrollFieldMessage,
  PlaceScrollFieldCaret,
  type ScrollFieldProps,
  scrollFieldRange,
  TrackScrollField
} from "../src/components/ScrollField/ScrollField.ts"

const hours = scrollFieldRange(1, 12, { digits: 2 })
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"]
const props = { label: "Hour", options: hours, value: "07" }

const listbox = HtmlLocator.role("listbox", { name: "Hour" })
const textbox = HtmlLocator.role("textbox", { name: "Hour" })
const option = (name: string) => HtmlLocator.role("option", { name })
const selected = Locator.attr("aria-selected", "true")
const root = Locator.className("md-scroll-field")

const scene = (extra: Partial<ScrollFieldProps> = {}) => {
  const given: ScrollFieldProps = { ...props, ...extra }
  const count = given.options.length
  // Where the list starts: the value in the middle copy.
  const target = Math.floor(loopCycles(count, given.loop === true) / 2) * count + given.options.indexOf(given.value)
  return Effect.map(HtmlScene.make(ScrollField, given), (s) => {
    s.expectMount(TrackScrollField({ target, request: 0, shift: 0, instant: true }))
    // A text field draws the specs' caret over it.
    return given.input === true ? s.expectMount(PlaceScrollFieldCaret()) : s
  })
}

describe("ScrollField list logic", () => {
  it("matches typed text to an option", () => {
    assert.strictEqual(matchOption("7", hours), 6)
    assert.strictEqual(matchOption("07", hours), 6)
    assert.strictEqual(matchOption("13", hours), -1)
    assert.strictEqual(matchOption("", hours), -1)
    assert.strictEqual(matchOption("ju", months), 5)
    assert.strictEqual(matchOption(",5", ["0.5", "1"]), 0)
  })

  it("repeats a looping list an odd number of times, past the fastest fling", () => {
    // 160 values on each side of the middle copy, more than the 139 a fling
    // at 8000dp/s carries.
    assert.strictEqual(loopCycles(12, false), 1)
    assert.strictEqual(loopCycles(12, true), 29)
    assert.strictEqual(loopCycles(60, true), 7)
    assert.strictEqual(loopCycles(1000, true), 3)
    assert.strictEqual(loopCycles(1, true), 1)
  })
})

describe("ScrollField", () => {
  it.effect("is a listbox with the value selected", () =>
    Effect.gen(function* () {
      const s = yield* scene()
      s.expect(listbox)
        .toHaveAttribute("tabindex", "0")
        .expect(option("07"))
        .toHaveAttribute("aria-selected", "true")
        .expect(selected)
        .toHaveCount(1)
        .expect(root)
        .toHaveAttribute("data-size", "small")
      assert.strictEqual(s.get(listbox).attrs?.["aria-activedescendant"], s.get(option("07")).attrs?.["id"])
    })
  )

  it.effect("Down selects the value below and Up the one above", () =>
    Effect.gen(function* () {
      const s = yield* scene()
      s.keydown(listbox, "ArrowDown")
        .expectDefaultPrevented()
        .emitted(ScrollFieldEvents.Picked({ value: "08" }))
        .expect(selected)
        .toHaveText("08")
        .keydown(listbox, "ArrowUp")
        .keydown(listbox, "ArrowUp")
        .emitted(ScrollFieldEvents.Picked({ value: "06" }))
        .keydown(listbox, "Home")
        .emitted(ScrollFieldEvents.Picked({ value: "01" }))
        .keydown(listbox, "ArrowUp")
        .expect(selected)
        .toHaveText("01")
        .keydown(listbox, "End")
        .emitted(ScrollFieldEvents.Picked({ value: "12" }))
        .keydown(listbox, "PageUp")
        .expect(selected)
        .toHaveText("07")
    })
  )

  it.effect("a loop goes round and reads one copy of its values", () =>
    Effect.gen(function* () {
      const s = yield* scene({ loop: true, value: "12" })
      s.expect(Locator.attr("role", "option"))
        .toHaveCount(12 * 29)
        .keydown(listbox, "ArrowDown")
        .emitted(ScrollFieldEvents.Picked({ value: "01" }))
        .expect(
          Locator.make("read options", (tree) =>
            Locator.elements(tree).filter(
              (n) => n.attrs?.["role"] === "option" && n.attrs?.["aria-hidden"] === undefined
            )
          )
        )
        .toHaveCount(12)
        .expect(selected)
        .toHaveCount(1)
    })
  )

  it.effect("a tap on a neighbor, inside the container or outside it, selects it", () =>
    Effect.gen(function* () {
      const s = yield* scene()
      s.click(option("08"))
        .emitted(ScrollFieldEvents.Picked({ value: "08" }))
        .click(Locator.className("md-scroll-field__target--above"))
        .expect(selected)
        .toHaveText("07")
        .click(Locator.className("md-scroll-field__target--below"))
        .emitted(ScrollFieldEvents.Picked({ value: "08" }))
    })
  )

  it.effect("typing on the list jumps to a match", () =>
    Effect.gen(function* () {
      const s = yield* scene({ options: months, value: "Jan" })
      s.keydown(listbox, "m")
        .emitted(ScrollFieldEvents.Picked({ value: "Mar" }))
        .expect(selected)
        .toHaveText("Mar")
        .resolve(Typeahead.WaitReset, undefined)
    })
  )

  it.effect("Enter opens a text field, and Escape restores the list", () =>
    Effect.gen(function* () {
      const s = yield* scene()
      s.expect(textbox)
        .toBeAbsent()
        .keydown(listbox, "Enter")
        .expectMount(PlaceScrollFieldCaret())
        .expect(root)
        .toHaveAttribute("data-mode", "input")
        .expect(Locator.className("md-scroll-field__caret"))
        .toHaveAttribute("aria-hidden", "true")
        .expect(textbox)
        .toHaveValue("07")
        .expect(textbox)
        .toHaveAttribute("inputmode", "numeric")
        .resolve(HtmlCommand.Focus, { found: true })
        .keydown(textbox, "Escape")
        .resolve(HtmlCommand.Focus, { found: true })
        .expect(textbox)
        .toBeAbsent()
    })
  )

  it.effect("what is typed replaces the value and is picked when nothing longer matches", () =>
    Effect.gen(function* () {
      const s = yield* scene({ input: true })
      s.focus(textbox)
        .emitted(ScrollFieldEvents.Focused())
        .resolve(HtmlCommand.Select, { found: true })
        .type(textbox, "071", { inputType: "insertText" })
        .expect(textbox)
        .toHaveValue("1")
        .expect(root)
        .toHaveAttribute("data-mode", "input")
        .type(textbox, "11", { inputType: "insertText" })
        .emitted(ScrollFieldEvents.Picked({ value: "11" }))
    })
  )

  it.effect("text that matches nothing is highlighted under the field", () =>
    Effect.gen(function* () {
      const s = yield* scene({ input: true })
      s.type(textbox, "45", { inputType: "insertReplacementText" })
        .expect(root)
        .toHaveAttribute("data-invalid")
        .expect(textbox)
        .toHaveAttribute("aria-invalid", "true")
        .expect(HtmlLocator.role("alert"))
        .toHaveText("No matching value")
        .keydown(textbox, "Enter")
        .emitted(ScrollFieldEvents.Rejected({ text: "45" }))
        .expect(textbox)
        .toHaveValue("45")
        .keydown(textbox, "Escape")
        .resolve(HtmlCommand.Select, { found: true })
        .expect(textbox)
        .toHaveValue("07")
        .expect(HtmlLocator.role("alert"))
        .toBeAbsent()
    })
  )

  it.effect("words complete from what is typed", () =>
    Effect.gen(function* () {
      const s = yield* scene({ options: months, value: "Jan", input: true })
      s.type(textbox, "f", { inputType: "insertReplacementText" })
        .expect(textbox)
        .toHaveValue("Feb")
        .resolve(HtmlCommand.Select, { found: true })
        .keydown(textbox, "Enter")
        .emitted(ScrollFieldEvents.Picked({ value: "Feb" }))
        .resolve(HtmlCommand.Select, { found: true })
    })
  )

  it.effect("arrows step from the typed value", () =>
    Effect.gen(function* () {
      const s = yield* scene({ input: true })
      s.type(textbox, "1", { inputType: "insertReplacementText" })
        .keydown(textbox, "ArrowDown")
        .emitted(ScrollFieldEvents.Picked({ value: "02" }))
    })
  )

  it.effect("a disabled field is out of the tab order and takes no keys", () =>
    Effect.gen(function* () {
      const s = yield* scene({ disabled: true })
      s.expect(listbox)
        .toHaveAttribute("aria-disabled", "true")
        .expect(listbox)
        .toHaveAttribute("tabindex", "-1")
        .expect(Locator.className("md-scroll-field__target"))
        .toHaveCount(0)
        .keydown(listbox, "ArrowDown")
        .expectIgnored()
        .expect(selected)
        .toHaveText("07")
    })
  )

  it.effect("a finished swipe picks, and a loop returns to its middle copy", () =>
    Effect.gen(function* () {
      // 12 values repeated 29 times: the middle copy starts at 168.
      const s = yield* Story.make(ScrollField, { ...props, loop: true })
      assert.strictEqual(s.model.target, 174)
      s.send(ScrollFieldMessage.ScrolledList({ position: 188, user: true }))
      assert.strictEqual(s.model.centred, 188)
      assert.strictEqual(s.current.emitted.length, 0)
      s.send(ScrollFieldMessage.SettledList({ position: 188, user: true })).emitted(
        ScrollFieldEvents.Picked({ value: "09" })
      )
      assert.deepStrictEqual([s.model.target, s.model.centred, s.model.shift], [176, 176, -12])
    })
  )

  it.effect("the list's own scroll does not override a newer request", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ScrollField, props)
      s.send(ScrollFieldMessage.PressedListKey({ key: "ArrowDown" })).emitted(ScrollFieldEvents.Picked({ value: "08" }))
      s.send(ScrollFieldMessage.ScrolledList({ position: 6, user: false }))
      s.send(ScrollFieldMessage.SettledList({ position: 6, user: false }))
      assert.deepStrictEqual([s.model.target, s.model.centred], [7, 6])
    })
  )
})

describe("ScrollFieldGroup", () => {
  const fields = [
    { id: "hour", label: "Hour", options: hours, value: "07", showLabel: true },
    { id: "minute", label: "Minute", options: scrollFieldRange(0, 59, { digits: 2 }), value: "00" }
  ]

  it.effect("is a named group with a button that asks for text input", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ScrollFieldGroup, { label: "Time", fields, separator: ":" })
      s.send(ScrollFieldGroupMessage.ClickedToggle({ byPointer: true })).emitted(
        ScrollFieldGroupEvents.RequestedMode({ mode: "input" })
      )
      s.send(ScrollFieldGroupMessage.PickedField({ id: "minute", value: "30" })).emitted(
        ScrollFieldGroupEvents.Picked({ id: "minute", value: "30" })
      )
    })
  )
})
