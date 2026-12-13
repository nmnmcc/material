// Tooltips: hover, focus and touch timing.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  PersistentRichTooltip,
  PlainTooltip,
  RichTooltip,
  RichTooltipSubhead,
  RichTooltipText
} from "../src/components/Tooltip/Tooltip.ts"

const Harness = Html.component({
  name: "Harness",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      PlainTooltip(h, {
        key: "plain",
        // Resting on the popup is measured in a browser (the conformance spec); here only the trigger counts.
        props: { disableHoverablePopup: true },
        view: (tooltip) =>
          tooltip
            .anchor(h.span)
            .children(
              tooltip.trigger(h.button.attr("aria-label", "Save")).children("S"),
              tooltip
                .positioner(h.div)
                .children(tooltip.popup(h.div.attr("data-testid", "plain")).children("Save to favorites"))
            )
      }),
      RichTooltip(h, {
        key: "rich",
        props: {},
        view: (tooltip) =>
          tooltip
            .anchor(h.span)
            .children(
              tooltip.trigger(h.button).children("Storage"),
              tooltip
                .positioner(h.div)
                .children(
                  tooltip
                    .popup(h.div.attr("data-testid", "rich"))
                    .children(
                      RichTooltipSubhead(h, "Cloud storage"),
                      RichTooltipText(h, "Files sync when you're online.")
                    )
                )
            )
      }),
      PersistentRichTooltip(h, {
        key: "persistent",
        props: {},
        view: (tooltip) =>
          h.span(
            tooltip.trigger({ element: h.button.attr("aria-label", "About backups") }).children("i"),
            tooltip
              .portal(h.div)
              ?.children(
                tooltip
                  .positioner(h.div)
                  .children(
                    tooltip
                      .popup(h.div)
                      .children(
                        tooltip.subhead(h.h2).children("Automatic backups"),
                        tooltip.supportingText(h.p).children("Photos back up every night."),
                        tooltip.actions(h.div).children(tooltip.close(h.button).children("Got it"))
                      )
                  )
              )
          )
      })
    )
})

const plainPopup = Locator.testId("plain")
const save = HtmlLocator.role("button", { name: "Save" })
const touch = { pointerType: "touch", button: 0, x: 0, y: 0, pointerId: 2 }

layer(TestHost.layer(), { buildPerTest: true })("Tooltips", (it) => {
  it.effect("a plain tooltip opens after the mouse rests 500ms", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, {})
      yield* play.expect(plainPopup).toHaveAttribute("data-closed", "")
      yield* play.fire(save, "pointerenter", { pointerType: "mouse" })
      yield* TestClock.adjust("499 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-closed", "")
      yield* TestClock.adjust("1 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-open", "")
      yield* play.fire(save, "pointerleave", { pointerType: "mouse" })
      yield* TestClock.adjust("1499 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-open", "")
      yield* TestClock.adjust("1 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-closed", "")
    })
  )

  it.effect("keyboard focus opens it at once, and moving focus away closes it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, {})
      yield* play.focus(save)
      yield* play.expect(plainPopup).toHaveAttribute("data-open", "")
      yield* play.expect(plainPopup).toHaveAttribute("data-instant", "focus")
      yield* play.blur(save)
      yield* play.expect(plainPopup).toHaveAttribute("data-closed", "")
    })
  )

  it.effect("a long press by touch opens it, and it leaves 1.5s after the finger lifts", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, {})
      yield* play.fire(save, "pointerdown", touch)
      yield* TestClock.adjust("500 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-open", "")
      yield* play.fire(save, "pointerup", touch)
      yield* TestClock.adjust("1499 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-open", "")
      yield* TestClock.adjust("1 millis")
      yield* play.expect(plainPopup).toHaveAttribute("data-closed", "")
    })
  )

  it.effect("plain and rich tooltips have the tooltip role and describe their triggers", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, {})
      yield* play.expect(save).toHaveAttribute("aria-describedby", /popup/)
      yield* play.expect(plainPopup).toHaveAttribute("role", "tooltip")
      yield* play.expect(plainPopup).toHaveAttribute("class", /md-plain-tooltip/)
      yield* play.expect(HtmlLocator.role("button", { name: "Storage" })).toHaveAttribute("aria-describedby", /popup/)
      yield* play.expect(Locator.testId("rich")).toHaveAttribute("role", "tooltip")
      yield* play.expect(Locator.testId("rich")).toHaveAttribute("class", /md-rich-tooltip/)
    })
  )

  it.effect("a persistent rich tooltip opens on press and closes from its action", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Harness, {})
      const trigger = HtmlLocator.role("button", { name: "About backups" })
      yield* play.click(trigger)
      yield* play.expect(HtmlLocator.role("dialog", { name: "Automatic backups" })).toExist()
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "true")
      yield* play.click(HtmlLocator.role("button", { name: "Got it" }))
      yield* play.expect(trigger).toHaveAttribute("aria-expanded", "false")
    })
  )
})
