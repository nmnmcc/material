// List: roles, keys, selection, accordion, swipe and reordering.
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { ListSwipeItem, ListSwipeItemEvents, ListSwipeItemMessage } from "../src/components/List/List.ts"

const props = {
  actions: [
    { id: "star", icon: "star", label: "Star" },
    { id: "archive", icon: "archive", label: "Archive" }
  ]
}

const swipe = (report: "started" | "cancelled" | "revealed" | "closed" | "swipedThrough") =>
  ListSwipeItemMessage.ReportedSwipe({ report })

describe("ListSwipeItem", () => {
  it.effect("a swipe reveals the actions and a swipe back closes them", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ListSwipeItem, props)
      s.send(swipe("started"))
      assert.deepStrictEqual(s.model, { revealed: false, swiping: true })
      s.send(swipe("cancelled"))
      assert.deepStrictEqual(s.model, { revealed: false, swiping: false })
      s.send(swipe("started")).send(swipe("revealed"))
      assert.deepStrictEqual(s.model, { revealed: true, swiping: false })
      s.send(swipe("started")).send(swipe("closed"))
      assert.deepStrictEqual(s.model, { revealed: false, swiping: false })
      assert.strictEqual(s.current.emitted.length, 0)
    })
  )

  it.effect("pressing an action reports it and closes the row", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ListSwipeItem, props)
      s.send(swipe("revealed")).send(ListSwipeItemMessage.ClickedAction({ id: "star" }))
      s.emitted(ListSwipeItemEvents.PressedAction({ id: "star" }))
      assert.isFalse(s.model.revealed)
    })
  )

  it.effect("a swipe all the way through runs the primary (last) action", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ListSwipeItem, props)
      s.send(swipe("started")).send(swipe("swipedThrough"))
      s.emitted(ListSwipeItemEvents.PressedAction({ id: "archive" }))
      assert.deepStrictEqual(s.model, { revealed: false, swiping: false })
    })
  )

  it.effect("Escape and a press on the row close revealed actions", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(ListSwipeItem, props)
      s.send(swipe("revealed")).send(ListSwipeItemMessage.PressedEscape())
      assert.isFalse(s.model.revealed)
      s.send(swipe("revealed")).send(ListSwipeItemMessage.ClickedRow())
      assert.isFalse(s.model.revealed)
      s.send(ListSwipeItemMessage.ClickedRow())
      assert.isFalse(s.model.revealed)
    })
  )
})
