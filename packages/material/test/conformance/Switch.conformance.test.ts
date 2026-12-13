// Switch: sizes, positions and colors against
// https://m3.material.io/components/switch/specs and the md.comp.switch tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const at = (demo: string) => `[data-demo="${demo}"] .md-switch`

// The handle's size and its centre relative to the track.
const handle = (g: Gallery["Service"], demo: string) =>
  Effect.gen(function* () {
    const track = yield* g.box(at(demo))
    const knob = yield* g.box(`${at(demo)} .md-switch__handle`)
    // The handle is a 28dp disc, scaled.
    const disc = yield* g.style(`${at(demo)} .md-switch__handle`, ["width", "height", "scale"], "::before")
    assert.deepStrictEqual([disc.width, disc.height, knob.width, knob.height], ["28px", "28px", 28, 28])
    return {
      size: Math.round(Number(disc.scale) * 28 * 100) / 100,
      x: knob.x + knob.width / 2 - track.x,
      y: knob.y + knob.height / 2 - track.y
    }
  })

layer(Gallery.layer)("Switch conformance", (it) => {
  it.effect("track, handle sizes and positions match the spec", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      const track = yield* g.box(at("none-off"))
      assert.strictEqual(track.width, 52)
      assert.strictEqual(track.height, 32)
      const radius = yield* g.style(at("none-off"), ["border-top-left-radius"])
      assert.isAtLeast(px(radius["border-top-left-radius"]), 16)
      assert.deepStrictEqual(yield* handle(g, "none-off"), { size: 16, x: 16, y: 16 })
      assert.deepStrictEqual(yield* handle(g, "none-on"), { size: 24, x: 36, y: 16 })
      assert.deepStrictEqual(yield* handle(g, "selected-off"), { size: 16, x: 16, y: 16 })
      assert.deepStrictEqual(yield* handle(g, "both-off"), { size: 24, x: 16, y: 16 })
      assert.deepStrictEqual(yield* handle(g, "both-on"), { size: 24, x: 36, y: 16 })
      const stateLayer = yield* g.box(`${at("none-on")} .md-switch__handle-container`)
      assert.strictEqual(stateLayer.width, 40, "40dp state layer")
      const icon = yield* g.box(`${at("both-on")} .md-switch__icon--selected`)
      assert.strictEqual(icon.width, 16)
      const target = yield* g.box(`${at("none-off")} .md-touch-target`)
      assert.deepStrictEqual([target.width, target.height, target.x, target.y - track.y], [52, 48, track.x, -8])
    })
  )

  it.effect("the handle grows to 28dp while pressed", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      const track = yield* g.box(at("none-off"))
      yield* Effect.promise(() => g.page.mouse.move(track.x + 26, track.y + 16))
      yield* Effect.promise(() => g.page.mouse.down())
      const pressed = yield* handle(g, "none-off")
      yield* Effect.promise(() => g.page.mouse.up())
      assert.strictEqual(pressed.size, 28)
    })
  )

  it.effect("the handle resizes by scaling, so it is round at every frame", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const disc = yield* g.style(`${at("none-off")} .md-switch__handle`, ["transition-property"], "::before")
      assert.strictEqual(disc["transition-property"], "scale, background-color")
    })
  )

  it.effect("forced colors keep the track, its outline and the handle visible", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "active" }))
      const off = yield* g.style(at("none-off"), ["box-shadow", "forced-color-adjust"])
      const supported = yield* Effect.promise(() => g.page.evaluate(() => CSS.supports("forced-color-adjust", "none")))
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "none" }))
      if (supported) assert.strictEqual(off["forced-color-adjust"], "none")
      assert.include(off["box-shadow"], "2px")
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      yield* Effect.promise(() => g.page.mouse.move(0, 0))
      // The pointer may have been resting on a handle: let its colour settle.
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      const track = (demo: string) =>
        g
          .style(at(demo), ["background-color", "box-shadow"])
          .pipe(Effect.map((s) => ({ track: hex(s["background-color"]), outline: s["box-shadow"] })))
      const knob = (demo: string) =>
        g
          .style(`${at(demo)} .md-switch__handle`, ["background-color"], "::before")
          .pipe(Effect.map((s) => hex(s["background-color"])))
      const off = yield* track("none-off")
      assert.strictEqual(off.track, "#e6e0e9", "surface-container-highest")
      assert.include(off.outline, "rgb(121, 116, 126)", "2dp outline")
      assert.include(off.outline, "2px")
      assert.strictEqual((yield* track("none-on")).track, "#6750a4")
      assert.strictEqual(yield* knob("none-off"), "#79747e")
      assert.strictEqual(yield* knob("none-on"), "#ffffff")
      const icon = yield* g.style(`${at("both-on")} .md-switch__icon--selected`, ["color"])
      assert.strictEqual(hex(icon.color), "#6750a4", "primary")
      const shadow = yield* g.style(`${at("none-on")} .md-switch__handle`, ["box-shadow"], "::before")
      assert.notStrictEqual(shadow["box-shadow"], "none", "handle at level 1")
      const offIcon = yield* g.style(`${at("both-off")} .md-switch__icon--unselected`, ["color"])
      assert.strictEqual(hex(offIcon.color), "#e6e0e9")
      assert.strictEqual((yield* track("none-disabled-on")).track, "#1d1b201f")
      assert.strictEqual(yield* knob("none-disabled-on"), "#fef7ff")
      assert.strictEqual(yield* knob("none-disabled-off"), "#1d1b2061")
    })
  )

  it.effect("a click or the label toggles it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      const bluetooth = g.page.getByRole("switch", { name: "Bluetooth" })
      assert.strictEqual(yield* Effect.promise(() => bluetooth.getAttribute("aria-checked")), "false")
      yield* Effect.promise(() => g.page.getByText("Bluetooth").click())
      yield* Effect.promise(() =>
        g.page.waitForFunction(
          () =>
            document.querySelector('[data-demo="label-bluetooth"] .md-switch')?.getAttribute("aria-checked") === "true"
        )
      )
      yield* Effect.promise(() => bluetooth.press("Enter"))
      yield* Effect.promise(() =>
        g.page.waitForFunction(
          () =>
            document.querySelector('[data-demo="label-bluetooth"] .md-switch')?.getAttribute("aria-checked") === "false"
        )
      )
    })
  )

  // https://m3.material.io/components/switch/accessibility: tap or drag.
  it.effect("the handle drags across, and a drag back to its side changes nothing", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      const control = g.page.getByRole("switch", { name: "Bluetooth" })
      const drag = (...xs: ReadonlyArray<number>) =>
        Effect.promise(async () => {
          await control.scrollIntoViewIfNeeded()
          const box = (await control.boundingBox())!
          await g.page.mouse.move(box.x + xs[0]!, box.y + 16)
          await g.page.mouse.down()
          for (const x of xs.slice(1)) await g.page.mouse.move(box.x + x, box.y + 16, { steps: 4 })
          await g.page.mouse.up()
          await g.page.waitForTimeout(100)
        })
      const checked = Effect.promise(() => control.getAttribute("aria-checked"))
      yield* drag(16, 40)
      assert.strictEqual(yield* checked, "true")
      yield* drag(36, 4, 40)
      assert.strictEqual(yield* checked, "true")
      yield* drag(36, -20)
      assert.strictEqual(yield* checked, "false")
    })
  )

  // The motion of the spec's video.
  it.effect("a change of side stretches the handle on its way, then lets go", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("switch")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const control = at("none-off")
      const travel = Effect.promise(() => g.page.locator(control).getAttribute("data-travel"))
      assert.isNull(yield* travel, "none on load")
      yield* Effect.promise(() => g.page.locator(control).click())
      const during = yield* g.style(`${control} .md-switch__handle`, ["animation-name"], "::before")
      assert.strictEqual(during["animation-name"], "md-switch-travel-on")
      yield* Effect.promise(() => g.page.waitForTimeout(900))
      assert.isNull(yield* travel, "cleared once there")
    })
  )
})
