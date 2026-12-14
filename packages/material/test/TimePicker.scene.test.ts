// Time picker: dial math, ARIA, keys and events.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { NumberField, TimeOfDay } from "effect/ui/kit"
import { Locator, Story } from "effect/ui/testing"
import {
  angleOf,
  completesHour,
  displayHour,
  handAngle,
  nearestAngle,
  pointToHour,
  pointToMinute,
  stepDial,
  TimePicker,
  TimePickerDialog,
  TimePickerDialogMessage,
  TimePickerEvents
} from "../src/components/TimePicker/TimePicker.ts"
import { ScrollFieldGroup } from "../src/components/ScrollField/ScrollField.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const ripples = <
  S extends Parameters<typeof acknowledgeRipples>[0] & { all: (l: Locator.Locator) => ReadonlyArray<unknown> }
>(
  s: S
) => acknowledgeRipples(s, s.all(Locator.className("md-ripple")).length)

const dial = HtmlLocator.role("slider")
const hourBox = HtmlLocator.role("radio", { name: /^Hour/ })
const minuteBox = HtmlLocator.role("radio", { name: /^Minute/ })
const am = HtmlLocator.role("radio", { name: "AM" })
const pm = HtmlLocator.role("radio", { name: "PM" })
const face = Locator.className("md-time-picker__dial")

/** The 256dp face measured at the viewport's corner, so a point is its own offset. */
const rect = Option.some({ x: 0, y: 0, left: 0, top: 0, width: 256, height: 256, right: 256, bottom: 256 })

const time = (value: string) => TimeOfDay.make(value)

describe("TimePicker dial math", () => {
  it("measures angles clockwise from 12 o'clock", () => {
    assert.strictEqual(angleOf(0, -10), 0)
    assert.strictEqual(angleOf(10, 0), 90)
    assert.strictEqual(angleOf(0, 10), 180)
    assert.strictEqual(angleOf(-10, 0), 270)
  })

  it("picks hours on the 12-hour face within the period", () => {
    assert.strictEqual(pointToHour(100, 0, "h12", 7), 3)
    assert.strictEqual(pointToHour(100, 0, "h12", 19), 15)
    assert.strictEqual(pointToHour(0, -100, "h12", 7), 0)
    assert.strictEqual(pointToHour(0, -100, "h12", 19), 12)
  })

  it("picks the outer or the inner ring on the 24-hour face", () => {
    assert.strictEqual(pointToHour(0, -102, "h23", 0), 12)
    assert.strictEqual(pointToHour(0, -69, "h23", 0), 0)
    assert.strictEqual(pointToHour(102, 0, "h23", 0), 3)
    assert.strictEqual(pointToHour(69, 0, "h23", 0), 15)
  })

  it("knows when a typed hour is complete, as Compose's TimeInput does", () => {
    assert.deepStrictEqual(
      ["1", "0", "2", "9", "10", "12", "13", "00"].map((t) => completesHour(t, "h12")),
      [false, false, true, true, true, true, false, false]
    )
    assert.deepStrictEqual(
      ["2", "9", "00", "09", "23", "24", "", "1a"].map((t) => completesHour(t, "h23")),
      [false, false, true, true, true, false, false, false]
    )
    assert.isTrue(completesHour("\u0661\u0662", "h12"))
  })

  it("picks minutes to the nearest minute", () => {
    assert.strictEqual(pointToMinute(0, -100), 0)
    assert.strictEqual(pointToMinute(100, 0), 15)
    assert.strictEqual(pointToMinute(-1, -100), 0)
    assert.strictEqual(pointToMinute(Math.sin(Math.PI / 6) * 100, -Math.cos(Math.PI / 6) * 100), 5)
  })

  it("turns the hand the short way round", () => {
    assert.strictEqual(nearestAngle(330, 0), 360)
    assert.strictEqual(nearestAngle(0, 330), -30)
    assert.strictEqual(nearestAngle(720, 90), 810)
    assert.strictEqual(handAngle("hour", 15, 0), 90)
    assert.strictEqual(handAngle("minute", 0, 45), 270)
  })

  it("steps with the keys, the hour within its period on the 12-hour clock", () => {
    assert.deepStrictEqual(stepDial("ArrowDown", "hour", "h12", 11, 0), { hour: 0, minute: 0 })
    assert.deepStrictEqual(stepDial("ArrowUp", "hour", "h12", 12, 0), { hour: 23, minute: 0 })
    assert.deepStrictEqual(stepDial("PageUp", "minute", "h12", 1, 58), { hour: 1, minute: 3 })
    assert.deepStrictEqual(stepDial("End", "hour", "h23", 5, 0), { hour: 23, minute: 0 })
    assert.strictEqual(stepDial("a", "hour", "h23", 5, 0), undefined)
    assert.strictEqual(displayHour(0, "h12"), 12)
    assert.strictEqual(displayHour(13, "h12"), 1)
    assert.strictEqual(displayHour(0, "h23"), 0)
  })
})

describe("TimePicker", () => {
  it.effect("is a dial slider with the hour and minute boxes and the period as radio groups", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .expect(dial)
        .toHaveAttributes({
          "aria-label": "Hour",
          "aria-valuenow": "7",
          "aria-valuemin": "1",
          "aria-valuemax": "12",
          "aria-valuetext": "Hour 7 of 12"
        })
        .expect(HtmlLocator.role("radiogroup", { name: "Select time" }))
        .toExist()
        .expect(hourBox)
        .toHaveAttributes({ "aria-checked": "true", "aria-label": "Hour 07", tabindex: "0" })
        .expect(minuteBox)
        .toHaveAttributes({ "aria-checked": "false", tabindex: "-1" })
        .expect(am)
        .toHaveAttribute("aria-checked", "true")
        .expect(pm)
        .toHaveAttribute("aria-checked", "false")
        // Hours and minutes, each drawn on the face and again in the selector.
        .expect(Locator.className("md-time-picker__label--outer"))
        .toHaveCount(48)
    })
  )

  it.effect("moves with the keyboard and confirms the draft", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .keydown(dial, "ArrowDown")
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "8")
        .keydown(dial, "PageUp")
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "11")
        .click(minuteBox)
        .expect(dial)
        .toHaveAttributes({ "aria-label": "Minute", "aria-valuenow": "5", "aria-valuemax": "59" })
        .keydown(dial, "PageDown")
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "0")
        .keydown(dial, "ArrowUp")
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "59")
        .click(pm)
        .expect(pm)
        .toHaveAttribute("aria-checked", "true")
        .click(HtmlLocator.role("button", { name: "OK" }))
        .emitted(TimePickerEvents.Confirmed({ time: time("23:59") }))
        .click(HtmlLocator.role("button", { name: "Cancel" }))
        .emitted(TimePickerEvents.Cancelled())
    })
  )

  it.effect("arrow keys move between the boxes and between AM and PM", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .keydown(hourBox, "ArrowRight")
        .expect(minuteBox)
        .toHaveAttributes({ "aria-checked": "true", tabindex: "0" })
        .resolve(HtmlCommand.Focus, { found: true })
        .keydown(am, "ArrowDown")
        .expect(pm)
        .toHaveAttributes({ "aria-checked": "true", tabindex: "0" })
        .resolve(HtmlCommand.Focus, { found: true })
    })
  )

  it.effect("follows a press and drag on the face, then moves on to the minutes", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        // A press at 3 o'clock: the face is measured, then the hour follows.
        .fire(face, "pointerdown", { x: 228, y: 128, button: 0 })
        // Not a drag until it moves: the hand still turns to a tap.
        .expect(face)
        .toHaveAttribute("data-dragging", false)
        .resolve(HtmlCommand.Measure, rect)
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "3")
        // Dragged to 6 o'clock.
        .fire(face, "pointermove", { x: 128, y: 228 })
        .expect(face)
        .toHaveAttribute("data-dragging", "")
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "6")
        .fire(face, "pointerup", { x: 128, y: 228 })
        .expect(face)
        .toHaveAttribute("data-dragging", false)
        .expect(dial)
        .toHaveAttributes({ "aria-label": "Minute", "aria-valuenow": "5" })
        // On the minutes, a press between labels shows the dot in the selector.
        .fire(face, "pointerdown", { x: 228, y: 128, button: 0 })
        .resolve(HtmlCommand.Measure, rect)
        .fire(face, "pointerup", { x: 228, y: 128 })
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "15")
        .expect(Locator.className("md-time-picker__selector"))
        .toHaveAttribute("data-between", false)
        .fire(face, "pointerdown", { x: 228, y: 120, button: 0 })
        .resolve(HtmlCommand.Measure, rect)
        .fire(face, "pointerup", { x: 228, y: 120 })
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "14")
        .expect(Locator.className("md-time-picker__selector"))
        .toHaveAttribute("data-between", "")
        .click(HtmlLocator.role("button", { name: "OK" }))
        .emitted(TimePickerEvents.Confirmed({ time: time("06:14") }))
    })
  )

  it.effect("the 24-hour face has two rings and no period", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("20:00"), hourCycle: "h23", locale: "en-US" })
      ripples(s)
        .expect(pm)
        .toBeAbsent()
        .expect(dial)
        .toHaveAttributes({ "aria-valuenow": "20", "aria-valuemin": "0", "aria-valuemax": "23" })
        .expect(Locator.className("md-time-picker__label--inner"))
        .toHaveCount(24)
        .expect(face)
        .toHaveStyle({ "--_radius": "69px" })
        .fire(face, "pointerdown", { x: 128, y: 26, button: 0 })
        .resolve(HtmlCommand.Measure, rect)
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "12")
        .expect(face)
        .toHaveStyle({ "--_radius": "102px" })
        .fire(face, "pointermove", { x: 128, y: 54 })
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "0")
        .fire(face, "pointerup", { x: 128, y: 54 })
        .click(HtmlLocator.role("button", { name: "OK" }))
        .emitted(TimePickerEvents.Confirmed({ time: time("00:00") }))
    })
  )

  it.effect("switches to the keyboard picker with hour and minute fields", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .click(HtmlLocator.role("button", { name: "Switch to text input mode" }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(dial)
        .toBeAbsent()
        .expect(Locator.className("md-time-picker__input"))
        .toHaveCount(2)
        .expect(Locator.className("md-time-picker__input-field"))
        .toHaveCount(2)
        .childEmit(NumberField, "hour", { _tag: "Updated", value: 9, reason: "input-change" })
        .childEmit(NumberField, "minute", { _tag: "Committed", value: 30, reason: "input-blur" })
        .click(pm)
        .click(HtmlLocator.role("button", { name: "OK" }))
        .emitted(TimePickerEvents.Confirmed({ time: time("21:30") }))
        .expect(HtmlLocator.role("button", { name: "Switch to clock mode" }))
        .toExist()
    })
  )

  it.effect("selects a field on focus and click, and moves on from a complete hour or Enter", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", initialMode: "input" })
      const hour = HtmlLocator.label("Hour")
      ripples(s)
        .fire(hour, "focus")
        .resolve(HtmlCommand.Select, { found: true })
        .fire(hour, "mouseup")
        .resolve(HtmlCommand.Select, { found: true })
        .fire(hour, "input", { value: "1" })
        .fire(hour, "input", { value: "11" })
        .resolve(HtmlCommand.Focus, { found: true })
        .keydown(hour, "Enter")
        .resolve(HtmlCommand.Focus, { found: true })
    })
  )

  it.effect("Enter goes from a field to the dial, and confirms there", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .keydown(hourBox, "Enter")
        .resolve(HtmlCommand.Focus, { found: true })
        .keydown(dial, "ArrowDown")
        .expect(dial)
        .toHaveAttribute("aria-valuetext", "Hour 8 of 12")
        .keydown(dial, "Enter")
        .expect(dial)
        .toHaveAttributes({ "aria-label": "Minute", "aria-valuetext": "Minute 5 of 60" })
        .keydown(dial, "Enter")
        .resolve(HtmlCommand.Focus, { found: true })
    })
  )

  it.effect("sets the time from the scroll fields", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("19:05"), hourCycle: "h12", initialMode: "scroll" })
      ripples(s)
        .childEmit(ScrollFieldGroup, "scroll", { _tag: "Picked", id: "hour", value: "09" })
        .childEmit(ScrollFieldGroup, "scroll", { _tag: "Picked", id: "minute", value: "30" })
        .click(HtmlLocator.role("button", { name: "OK" }))
        .emitted(TimePickerEvents.Confirmed({ time: time("21:30") }))
    })
  )

  it.effect("starts over when the value changes", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(TimePicker, { value: time("07:05"), hourCycle: "h12", locale: "en-US" })
      ripples(s)
        .keydown(dial, "ArrowDown")
        .props((props) => ({ ...props, value: time("10:00") }))
        .expect(dial)
        .toHaveAttribute("aria-valuenow", "10")
    })
  )
})

describe("TimePickerDialog", () => {
  // https://m3.material.io/components/time-pickers/guidelines: the dial swaps
  // orientation with the window, as Compose's layoutType() does.
  it.effect("follows whether the window is landscape", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(TimePickerDialog, { open: true, value: time("07:05"), locale: "en-US" })
      assert.deepStrictEqual(s.subscriptions, ['effect/ui/html/mediaQuery:"(orientation: landscape)"'])
      assert.isFalse(s.model.landscape)
      s.send(TimePickerDialogMessage.ChangedWindowOrientation({ landscape: true }))
      assert.isTrue(s.model.landscape)
    })
  )
})
