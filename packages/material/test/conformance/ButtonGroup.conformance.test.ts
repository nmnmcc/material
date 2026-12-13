// Button group spacing, corners and press against
// https://m3.material.io/components/button-groups/specs
import { assert, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Standard gap, wide icon button width, height, connected inner, pressed inner
// and square outer corner.
const sizes = {
  extraSmall: { gap: 18, wide: 40, height: 32, inner: 8, pressed: 4, square: 4 },
  small: { gap: 12, wide: 52, height: 40, inner: 8, pressed: 4, square: 8 },
  medium: { gap: 8, wide: 72, height: 56, inner: 8, pressed: 4, square: 8 },
  large: { gap: 8, wide: 128, height: 96, inner: 16, pressed: 12, square: 16 },
  extraLarge: { gap: 8, wide: 184, height: 136, inner: 20, pressed: 16, square: 20 }
} as const

// Waits for the springs under `selector` to settle.
const settle = (page: import("playwright").Page, selector: string) =>
  Effect.promise(() =>
    page
      .locator(selector)
      .first()
      .evaluate((root) =>
        Promise.all(root.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => undefined)
      )
  )

const radii = [
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-right-radius",
  "border-bottom-left-radius"
] as const

layer(Gallery.layer)("ButtonGroup conformance", (it) => {
  it.effect("standard groups space their buttons per size", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      for (const [size, spec] of Object.entries(sizes)) {
        for (const kind of ["icon", "label"] as const) {
          const group = `[data-demo="standard-tonal-round-${size}-${kind}"]`
          const first = yield* g.box(`${group} > :nth-child(1)`)
          const second = yield* g.box(`${group} > :nth-child(2)`)
          assert.strictEqual(Math.round(second.x - (first.x + first.width)), spec.gap, `${size} ${kind} gap`)
          assert.strictEqual(first.height, spec.height, `${size} ${kind} height`)
          if (kind === "icon") assert.strictEqual(first.width, spec.wide, `${size} wide icon button`)
        }
      }
    })
  )

  it.effect("a pressed button grows by 15% and its neighbours make room", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      const press = (selector: string) =>
        Effect.promise(async () => {
          await g.page.locator(selector).first().scrollIntoViewIfNeeded()
          const box = await g.page.locator(selector).first().boundingBox()
          if (box === null) throw new Error(`no box for ${selector}`)
          await g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
          await g.page.mouse.down()
        })
      const release = Effect.promise(() => g.page.mouse.up())
      const widths = (group: string) =>
        Effect.promise(() =>
          g.page
            .locator(`${group} > button`)
            .evaluateAll((elements) => elements.map((e) => e.getBoundingClientRect().width))
        )

      // Icon buttons: 56 | 72 | 56 at medium, the wide middle one pressed.
      const icons = `[data-demo="actions-medium"]`
      const before = yield* widths(icons)
      yield* press(`${icons} > :nth-child(2)`)
      yield* settle(g.page, icons)
      const pressed = yield* widths(icons)
      yield* release
      yield* settle(g.page, icons)
      assert.deepStrictEqual(before, [56, 72, 56])
      assert.closeTo(pressed[1]!, 72 * 1.15, 0.05)
      assert.closeTo(pressed[0]!, 56 - 72 * 0.075, 0.05)
      assert.closeTo(pressed[2]!, 56 - 72 * 0.075, 0.05)
      assert.closeTo(
        pressed.reduce((a, b) => a + b),
        before.reduce((a, b) => a + b),
        0.1
      )

      // Label buttons: the first pressed, its one neighbour gives up all of it.
      const labels = `[data-demo="label-actions-medium"]`
      const resting = yield* widths(labels)
      yield* press(`${labels} > :nth-child(1)`)
      yield* settle(g.page, labels)
      const edge = yield* widths(labels)
      yield* release
      assert.closeTo(edge[0]!, resting[0]! * 1.15, 0.05)
      assert.closeTo(edge[1]!, resting[1]! - resting[0]! * 0.15, 0.05)
      assert.closeTo(edge[2]!, resting[2]!, 0.05)
    })
  )

  it.effect("connected groups: 2dp apart, equal segments, inner and outer corners", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      for (const [size, spec] of Object.entries(sizes)) {
        const round = `[data-demo="connected-round-${size}"]`
        const a = yield* g.box(`${round} > :nth-child(1)`)
        const b = yield* g.box(`${round} > :nth-child(2)`)
        const c = yield* g.box(`${round} > :nth-child(3)`)
        assert.strictEqual(Math.round((b.x - (a.x + a.width)) * 100) / 100, 2, `${size} gap`)
        assert.approximately(a.width, b.width, 0.01, `${size} equal segments`)
        assert.approximately(b.width, c.width, 0.01, `${size} equal segments`)
        assert.strictEqual(a.height, spec.height, `${size} height`)
        // The first is selected: fully round.
        const selected = yield* g.style(`${round} > :nth-child(1)`, radii)
        for (const r of radii) assert.strictEqual(px(selected[r]), spec.height / 2, `${size} selected ${r}`)
        const middle = yield* g.style(`${round} > :nth-child(2)`, radii)
        for (const r of radii) assert.strictEqual(px(middle[r]), spec.inner, `${size} inner ${r}`)
        const end = yield* g.style(`${round} > :nth-child(3)`, radii)
        assert.strictEqual(px(end["border-top-left-radius"]), spec.inner, `${size} end inner`)
        assert.strictEqual(px(end["border-top-right-radius"]), spec.height / 2, `${size} end outer`)
        const square = yield* g.style(`[data-demo="connected-square-${size}"] > :nth-child(3)`, radii)
        assert.strictEqual(px(square["border-top-right-radius"]), spec.square, `${size} square outer`)
        assert.strictEqual(px(square["border-top-left-radius"]), spec.inner, `${size} square inner`)
      }
    })
  )

  it.effect("a pressed connected segment tightens its inner corners", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      for (const [size, spec] of Object.entries(sizes)) {
        const segment = `[data-demo="connected-round-${size}"] > :nth-child(3)`
        yield* Effect.promise(() => g.page.locator(segment).scrollIntoViewIfNeeded())
        const box = yield* g.box(segment)
        yield* Effect.promise(async () => {
          await g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
          await g.page.mouse.down()
        })
        yield* settle(g.page, segment)
        const s = yield* g.style(segment, radii)
        // Released away from the segment, so the press selects nothing.
        yield* Effect.promise(() => g.page.mouse.move(0, 0))
        yield* Effect.promise(() => g.page.mouse.up())
        yield* settle(g.page, segment)
        assert.strictEqual(px(s["border-top-left-radius"]), spec.pressed, `${size} pressed inner`)
        assert.strictEqual(px(s["border-top-right-radius"]), spec.height / 2, `${size} pressed outer`)
      }
    })
  )

  it.effect("connected segments use the tonal toggle colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      yield* settle(g.page, `[data-demo="connected-round-small"]`)
      const selected = yield* g.style(`[data-demo="connected-round-small"] > :nth-child(1)`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(selected["background-color"]), "#625b71")
      assert.strictEqual(hex(selected.color), "#ffffff")
      const unselected = yield* g.style(`[data-demo="connected-round-small"] > :nth-child(2)`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(unselected["background-color"]), "#e8def8")
      assert.strictEqual(hex(unselected.color), "#4a4458")
    })
  )

  it.effect("a quick click or Enter still grows the button before it lets go", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      const button = g.page.locator(`[data-demo="actions-medium"] > :nth-child(2)`)
      for (const press of [() => button.click(), () => button.press("Enter")]) {
        yield* Effect.promise(() =>
          button.evaluate((element) => {
            const times: Array<number> = []
            new MutationObserver(() => times.push(performance.now())).observe(element, {
              attributeFilter: ["data-group-pressed"]
            })
            Object.assign(element, { times })
          })
        )
        yield* Effect.promise(press)
        yield* Effect.promise(() => g.page.waitForTimeout(400))
        const times: unknown = yield* Effect.promise(() => button.evaluate((e): unknown => Reflect.get(e, "times")))
        const [on, off] = yield* Schema.decodeUnknownEffect(Schema.Tuple([Schema.Finite, Schema.Finite]))(times)
        assert.isAtLeast(off - on, 80, "held")
      }
    })
  )

  it.effect("a group is one tab stop with the arrow keys inside", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("button-groups")
      for (const demo of ["actions-small", "connected-round-small"]) {
        const buttons = g.page.locator(`[data-demo="${demo}"] > button`)
        const stops = yield* Effect.promise(() =>
          buttons.evaluateAll((all) => all.filter((b) => b instanceof HTMLElement && b.tabIndex === 0).length)
        )
        assert.strictEqual(stops, 1, demo)
        yield* Effect.promise(() => buttons.first().focus())
        yield* Effect.promise(() => g.page.keyboard.press("ArrowRight"))
        yield* Effect.promise(() => g.page.waitForTimeout(100))
        assert.isTrue(yield* Effect.promise(() => buttons.nth(1).evaluate((b) => b === document.activeElement)), demo)
      }
    })
  )
})
