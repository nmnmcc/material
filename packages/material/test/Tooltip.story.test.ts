// Tooltips: the open state each message leaves.
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import {
  PlainTooltip,
  RichTooltip,
  TooltipMessage,
  WaitForLongPress,
  WaitForTouchDisplay
} from "../src/components/Tooltip/Tooltip.ts"

describe("PlainTooltip", () => {
  it.effect("opens and closes as the kit asks", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(PlainTooltip, {})
      assert.isFalse(s.model.open)
      s.send(TooltipMessage.RequestedTooltip({ open: true }))
      assert.isTrue(s.model.open)
      s.send(TooltipMessage.RequestedTooltip({ open: false }))
      assert.isFalse(s.model.open)
    })
  )

  it.effect("opens on a long press and stays 1.5s after the finger lifts", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(PlainTooltip, {})
      s.send(TooltipMessage.PressedTouch()).expectExact(WaitForLongPress)
      assert.strictEqual(s.model.touch, "pressing")
      s.resolve(WaitForLongPress, TooltipMessage.CompletedLongPress())
      assert.isTrue(s.model.open)
      assert.strictEqual(s.model.touch, "held")
      s.send(TooltipMessage.ReleasedTouch()).expectExact(WaitForTouchDisplay)
      assert.isTrue(s.model.open)
      s.resolve(WaitForTouchDisplay, TooltipMessage.CompletedTouchDisplay())
      assert.isFalse(s.model.open)
    })
  )

  it.effect("a short tap doesn't open it", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(PlainTooltip, {})
      s.send(TooltipMessage.PressedTouch()).expectExact(WaitForLongPress)
      s.send(TooltipMessage.ReleasedTouch())
      assert.strictEqual(s.pending.length, 0)
      assert.isFalse(s.model.open)
      assert.strictEqual(s.model.touch, "idle")
    })
  )

  it.effect("a scroll that takes the touch over cancels the long press", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(PlainTooltip, {})
      s.send(TooltipMessage.PressedTouch()).expectExact(WaitForLongPress)
      s.send(TooltipMessage.CancelledTouch())
      assert.strictEqual(s.pending.length, 0)
      assert.isFalse(s.model.open)
    })
  )

  it.effect("the system's long press opens it at once", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(RichTooltip, {})
      s.send(TooltipMessage.PressedTouch()).expectExact(WaitForLongPress)
      s.send(TooltipMessage.LongPressedTrigger())
      assert.strictEqual(s.pending.length, 0)
      assert.isTrue(s.model.open)
    })
  )

  it.effect("a disabled tooltip ignores touch", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(PlainTooltip, { disabled: true })
      s.send(TooltipMessage.PressedTouch())
      assert.strictEqual(s.pending.length, 0)
      assert.strictEqual(s.model.touch, "idle")
    })
  )
})
