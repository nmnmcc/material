// Snackbars: sizes, colour roles, placement and motion.
// https://m3.material.io/components/snackbar/specs and md.comp.snackbar tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const demo = (name: string) => `[data-demo="${name}"]`

layer(Gallery.layer)("Snackbar conformance", (it) => {
  it.effect("the container: 344dp, 48 and 68dp tall, extra-small corners, inverse surface, elevation 3", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("snackbar")
      for (const [name, height] of [
        ["one-line", 48],
        ["one-line-close", 48],
        ["one-line-action", 48],
        ["one-line-action-close", 48],
        ["two-lines", 68],
        ["two-lines-close", 68],
        ["two-lines-action", 68],
        ["two-lines-action-close", 68],
        ["longer-action", 112],
        ["longer-action-close", 112]
      ] as const) {
        const box = yield* g.box(demo(name))
        assert.strictEqual(box.width, 344, `${name} width`)
        assert.strictEqual(box.height, height, `${name} height`)
      }
      const s = yield* g.style(demo("one-line"), [
        "border-top-left-radius",
        "background-color",
        "color",
        "box-shadow",
        "padding-left",
        "padding-right",
        "font-size",
        "line-height"
      ])
      assert.strictEqual(px(s["border-top-left-radius"]), 4)
      assert.strictEqual(hex(s["background-color"]), "#322f35")
      assert.strictEqual(hex(s.color), "#f5eff7")
      assert.match(s["box-shadow"], /0px 1px 3px 0px.*0px 4px 8px 3px/)
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-right"]), 16)
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(px(s["line-height"]), 20)
      const text = yield* g.style(`${demo("one-line")} .md-snackbar__message`, ["padding-top", "padding-bottom"])
      assert.strictEqual(px(text["padding-top"]), 14)
      assert.strictEqual(px(text["padding-bottom"]), 14)
    })
  )

  it.effect("the action: a 40dp text button in inverse primary, 8dp from the end", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("snackbar")
      const container = yield* g.box(demo("one-line-action"))
      const action = yield* g.box(`${demo("one-line-action")} .md-snackbar__action`)
      assert.strictEqual(action.height, 40)
      assert.strictEqual(container.x + container.width - (action.x + action.width), 8)
      assert.strictEqual(action.y - container.y, 4)
      const s = yield* g.style(`${demo("one-line-action")} .md-snackbar__action`, [
        "color",
        "padding-left",
        "font-size",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(s.color), "#d0bcff")
      assert.strictEqual(px(s["padding-left"]), 12)
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(px(s["border-top-left-radius"]), 20)
      const message = yield* g.box(`${demo("one-line-action")} .md-snackbar__message`)
      assert.strictEqual(action.x - (message.x + message.width), 4, "message to action")
    })
  )

  it.effect("the close affordance: a 48dp target with a 24dp icon in inverse on-surface, at the end", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("snackbar")
      for (const name of ["one-line-close", "one-line-action-close", "two-lines-close"]) {
        const container = yield* g.box(demo(name))
        const close = yield* g.box(`${demo(name)} .md-snackbar__close`)
        assert.strictEqual(close.width, 48, `${name} target`)
        assert.strictEqual(close.height, 48, `${name} target`)
        assert.strictEqual(Math.round(container.x + container.width - (close.x + close.width)), 0, `${name} end`)
        const icon = yield* g.box(`${demo(name)} .md-snackbar__close .md-icon`)
        assert.strictEqual(icon.width, 24)
      }
      const s = yield* g.style(`${demo("one-line-close")} .md-snackbar__close`, ["color"])
      assert.strictEqual(hex(s.color), "#f5eff7")
      const stateLayer = yield* g.box(`${demo("one-line-close")} .md-snackbar__close .md-ripple`)
      assert.strictEqual(stateLayer.width, 40, "state layer")
      const action = yield* g.box(`${demo("one-line-action-close")} .md-snackbar__action`)
      const close = yield* g.box(`${demo("one-line-action-close")} .md-snackbar__close`)
      assert.strictEqual(close.x - (action.x + action.width), 0, "action next to close")
    })
  )

  it.effect("a longer action sits below the message, its row 4dp from the bottom", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("snackbar")
      for (const [name, end] of [
        ["longer-action", 8],
        ["longer-action-close", 48]
      ] as const) {
        const container = yield* g.box(demo(name))
        const message = yield* g.box(`${demo(name)} .md-snackbar__message`)
        const actions = yield* g.box(`${demo(name)} .md-snackbar__actions`)
        const action = yield* g.box(`${demo(name)} .md-snackbar__action`)
        assert.strictEqual(message.y - container.y, 0, `${name} message box top`)
        assert.strictEqual(actions.y - (message.y + message.height), 6, `${name} gap`)
        assert.strictEqual(actions.height, 48, `${name} action row`)
        assert.strictEqual(
          Math.round(container.x + container.width - (action.x + action.width)),
          end,
          `${name} action end`
        )
        assert.strictEqual(container.y + container.height - (actions.y + actions.height), 4, `${name} bottom`)
        const text = yield* g.style(`${demo(name)} .md-snackbar__message`, ["padding-top"])
        assert.strictEqual(px(text["padding-top"]), 14)
      }
    })
  )

  it.effect("shown live: centred 16dp above the bottom, as a dialog in a polite region", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("snackbar")
      yield* Effect.promise(() => g.page.click(demo("show-archived")))
      const selector = `.md-snackbar-viewport .md-snackbar`
      yield* Effect.promise(() => g.page.waitForSelector(selector))
      yield* Effect.promise(() => g.page.waitForTimeout(300))
      const box = yield* g.box(selector)
      assert.strictEqual(Math.round(box.y + box.height), 1000 - 16)
      assert.strictEqual(Math.round(box.x + box.width / 2), 720)
      const region = yield* g.style(`.md-snackbar-viewport`, ["position"])
      assert.strictEqual(region.position, "fixed")
      const live = yield* Effect.promise(() => g.page.getAttribute(`.md-snackbar-viewport`, "aria-live"))
      assert.strictEqual(live, "polite")
      const role = yield* Effect.promise(() => g.page.getAttribute(selector, "role"))
      assert.strictEqual(role, "dialog")
      yield* Effect.promise(() => g.page.click(`${selector} .md-snackbar__action`))
      yield* Effect.promise(() => g.page.waitForSelector(selector, { state: "detached" }))
      const log = yield* Effect.promise(() => g.page.textContent(demo("snackbar-log")))
      assert.strictEqual(log, "Last event: Action on archived")
    })
  )
})
