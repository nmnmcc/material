// Slider sizes, gaps, corners and colors (md.comp.slider):
// https://m3.material.io/components/sliders/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Handle height, track height and outer track corner per size.
const sizes = {
  extraSmall: { handle: 44, track: 16, radius: 8 },
  small: { handle: 44, track: 24, radius: 8 },
  medium: { handle: 52, track: 40, radius: 12 },
  large: { handle: 68, track: 56, radius: 16 },
  extraLarge: { handle: 108, track: 96, radius: 28 }
} as const

const near = (actual: number, expected: number, message: string, tolerance = 0.51) =>
  assert.isAtMost(Math.abs(actual - expected), tolerance, `${message}: ${actual} ≠ ${expected}`)

layer(Gallery.layer)("Slider conformance", (it) => {
  it.effect("sizes, gaps and corners match the specs", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      for (const [size, spec] of Object.entries(sizes)) {
        const demo = `[data-demo="standard-${size}"]`
        const root = yield* g.box(`${demo} .md-slider`)
        assert.strictEqual(root.height, spec.handle, `${size} height`)
        assert.strictEqual(root.width, 354, `${size} width`)
        const handle = yield* g.box(`${demo} .md-slider__handle`)
        assert.strictEqual(handle.width, 4, `${size} handle width`)
        assert.strictEqual(handle.height, spec.handle, `${size} handle height`)
        const active = yield* g.box(`${demo} .md-slider__segment--active`)
        const inactive = yield* g.box(`${demo} .md-slider__segment--end`)
        assert.strictEqual(active.height, spec.track, `${size} track height`)
        near(active.y - root.y, (spec.handle - spec.track) / 2, `${size} track centred`)
        // Value 50 on a 354dp slider: the handle centre at 6 + 0.5 × 342 = 177.
        near(handle.x + 2 - root.x, 177, `${size} handle position`)
        near(active.x, root.x, `${size} active start`)
        near(handle.x - (active.x + active.width), 6, `${size} gap before the handle`)
        near(inactive.x - (handle.x + handle.width), 6, `${size} gap after the handle`)
        near(inactive.x + inactive.width, root.x + 354, `${size} inactive end`)
        const a = yield* g.style(`${demo} .md-slider__segment--active`, [
          "border-top-left-radius",
          "border-top-right-radius"
        ])
        assert.strictEqual(px(a["border-top-left-radius"]), spec.radius, `${size} outer corner`)
        assert.strictEqual(px(a["border-top-right-radius"]), 2, `${size} inner corner`)
        const i = yield* g.style(`${demo} .md-slider__segment--end`, [
          "border-top-left-radius",
          "border-bottom-right-radius"
        ])
        assert.strictEqual(px(i["border-top-left-radius"]), 2, `${size} inactive inner corner`)
        assert.strictEqual(px(i["border-bottom-right-radius"]), spec.radius, `${size} inactive outer corner`)
      }
    })
  )

  it.effect("the handle travels from 6dp inside each end", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const root = yield* g.box(`[data-demo="standard-min"] .md-slider`)
      const min = yield* g.box(`[data-demo="standard-min"] .md-slider__handle`)
      near(min.x - root.x, 4, "handle at 0")
      const inactive = yield* g.box(`[data-demo="standard-min"] .md-slider__segment--end`)
      near(inactive.x - root.x, 14, "inactive track at 0")
      const max = yield* g.box(`[data-demo="standard-max"] .md-slider__handle`)
      const maxRoot = yield* g.box(`[data-demo="standard-max"] .md-slider`)
      near(maxRoot.x + 354 - (max.x + max.width), 4, "handle at 100")
      const active = yield* g.box(`[data-demo="standard-max"] .md-slider__segment--active`)
      near(active.width, 340, "active track at 100")
    })
  )

  it.effect("colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="standard-small"]`
      const active = yield* g.style(`${demo} .md-slider__segment--active`, ["background-color"])
      assert.strictEqual(hex(active["background-color"]), "#6750a4")
      const inactive = yield* g.style(`${demo} .md-slider__segment--end`, ["background-color"])
      assert.strictEqual(hex(inactive["background-color"]), "#e8def8")
      const handle = yield* g.style(`${demo} .md-slider__handle`, ["background-color"])
      assert.strictEqual(hex(handle["background-color"]), "#6750a4")
    })
  )

  it.effect("disabled sliders use on-surface at 38% and 12%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="disabled-small"]`
      const active = yield* g.style(`${demo} .md-slider__segment--active`, ["background-color", "opacity"])
      assert.strictEqual(hex(active["background-color"]), "#1d1b20")
      assert.strictEqual(Number(active.opacity), 0.38)
      const inactive = yield* g.style(`${demo} .md-slider__segment--end`, ["background-color"])
      assert.strictEqual(hex(inactive["background-color"]), "#1d1b201f")
      const handle = yield* g.style(`${demo} .md-slider__handle`, ["background-color"])
      assert.strictEqual(hex(handle["background-color"]), "#1d1b2061")
      const handleBox = yield* g.box(`${demo} .md-slider__handle`)
      assert.strictEqual(handleBox.width, 4)
    })
  )

  it.effect("the inset icon sits its padding into the track it falls on", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      for (const [size, icon, pad] of [
        ["medium", 24, 6],
        ["large", 24, 6],
        ["extraLarge", 32, 8]
      ] as const) {
        const root = yield* g.box(`[data-demo="icon-${size}"] .md-slider`)
        const onActive = yield* g.box(`[data-demo="icon-${size}"] .md-slider__segment--active .md-slider__icon`)
        assert.strictEqual(onActive.width, icon, `${size} icon size`)
        near(onActive.x - root.x, pad, `${size} icon on the active track`)
        near(onActive.y + icon / 2 - root.y, sizes[size].handle / 2, `${size} icon centred`)
        const color = yield* g.style(`[data-demo="icon-${size}"] .md-slider__segment--active .md-slider__icon`, [
          "color"
        ])
        assert.strictEqual(hex(color.color), "#ffffff", `${size} icon on primary`)
        // Near the start, it moves 8dp into the inactive track.
        const low = `[data-demo="icon-low-${size}"]`
        const inactive = yield* g.box(`${low} .md-slider__segment--end`)
        const onInactive = yield* g.box(`${low} .md-slider__segment--end .md-slider__icon`)
        near(onInactive.x - inactive.x, pad, `${size} icon on the inactive track`)
        const lowColor = yield* g.style(`${low} .md-slider__segment--end .md-slider__icon`, ["color"])
        assert.strictEqual(hex(lowColor.color), "#4a4458", `${size} icon on secondary container`)
      }
    })
  )

  it.effect("a centered slider's active track ends 2dp from the middle", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="centered-small"]`
      const root = yield* g.box(`${demo} .md-slider`)
      const start = yield* g.box(`${demo} .md-slider__segment--start`)
      const active = yield* g.box(`${demo} .md-slider__segment--active`)
      near(start.x + start.width - root.x, 175, "inactive ends 2dp before the middle")
      near(active.x - root.x, 179, "active starts 2dp after the middle")
      const middle = yield* g.box(`[data-demo="centered-middle"] .md-slider__segment--end`)
      const middleRoot = yield* g.box(`[data-demo="centered-middle"] .md-slider`)
      near(middle.x - middleRoot.x, 185, "at the middle, 6dp from the handle")
      const radius = yield* g.style(`${demo} .md-slider__segment--active`, [
        "border-top-left-radius",
        "border-top-right-radius"
      ])
      assert.strictEqual(px(radius["border-top-left-radius"]), 2)
      assert.strictEqual(px(radius["border-top-right-radius"]), 2)
    })
  )

  it.effect("a focused handle narrows to 2dp and shows the value indicator clear of the focus ring", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="indicator-medium"]`
      yield* Effect.promise(() => g.page.locator(`${demo} input`).focus())
      yield* Effect.promise(() => g.page.keyboard.press("ArrowRight"))
      yield* Effect.promise(() => g.page.waitForTimeout(500))
      const handle = yield* g.box(`${demo} .md-slider__handle`)
      assert.strictEqual(handle.width, 2)
      const active = yield* g.box(`${demo} .md-slider__segment--active`)
      near(handle.x - (active.x + active.width), 6, "gap stays 6dp")
      const bubble = yield* g.box(`${demo} .md-slider__value-indicator`)
      // 48dp: 16dp of padding either side of "50".
      near(bubble.width, 48, "indicator width")
      assert.strictEqual(bubble.height, 44)
      near(handle.y - (bubble.y + bubble.height), 6, "1dp clear of the focus ring")
      near(bubble.x + bubble.width / 2, handle.x + 1, "centred on the handle")
      const s = yield* g.style(`${demo} .md-slider__value-indicator`, [
        "background-color",
        "color",
        "font-size",
        "line-height",
        "opacity"
      ])
      assert.strictEqual(hex(s["background-color"]), "#322f35")
      assert.strictEqual(hex(s.color), "#f5eff7")
      assert.strictEqual(px(s["font-size"]), 14)
      assert.strictEqual(px(s["line-height"]), 20)
      assert.strictEqual(Number(s.opacity), 1)
    })
  )

  it.effect("a vertical slider grows from the bottom with the indicator on its left", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="vertical-small"]`
      const root = yield* g.box(`${demo} .md-slider`)
      assert.strictEqual(root.width, 44)
      assert.strictEqual(root.height, 300)
      const handle = yield* g.box(`${demo} .md-slider__handle`)
      assert.strictEqual(handle.width, 44)
      assert.strictEqual(handle.height, 4)
      near(root.y + root.height - (handle.y + 2), 150, "handle at 50")
      const active = yield* g.box(`${demo} .md-slider__segment--active`)
      assert.strictEqual(active.width, 24)
      near(active.y + active.height, root.y + root.height, "active from the bottom")
      near(active.y - (handle.y + handle.height), 6, "gap above the active track")
      yield* Effect.promise(() => g.page.locator(`${demo} input`).focus())
      yield* Effect.promise(() => g.page.keyboard.press("ArrowUp"))
      yield* Effect.promise(() => g.page.waitForTimeout(500))
      const narrow = yield* g.box(`${demo} .md-slider__handle`)
      assert.strictEqual(narrow.height, 2)
      const bubble = yield* g.box(`${demo} .md-slider__value-indicator`)
      near(narrow.x - (bubble.x + bubble.width), 6, "1dp clear of the focus ring")
    })
  )

  it.effect("a dragged handle has the value indicator 4dp above it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const demo = `[data-demo="indicator-medium"]`
      yield* Effect.promise(async () => {
        await g.page.locator(`${demo} .md-slider__handle`).hover()
        await g.page.mouse.down()
        await g.page.waitForTimeout(500)
      })
      const handle = yield* g.box(`${demo} .md-slider__handle`)
      const bubble = yield* g.box(`${demo} .md-slider__value-indicator`)
      near(handle.y - (bubble.y + bubble.height), 4, "4dp above the handle")
      yield* Effect.promise(() => g.page.mouse.up())
    })
  )

  it.effect("near the ends, no hairline of track and no half a stop indicator", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const press = (demo: string, ...keys: Array<string>) =>
        Effect.promise(async () => {
          await g.page.locator(`[data-demo="${demo}"] input`).focus()
          for (const key of keys) await g.page.keyboard.press(key)
          await g.page.waitForTimeout(500)
        })
      yield* press("standard-min", "ArrowRight")
      const active = yield* g.box(`[data-demo="standard-min"] .md-slider__segment--active`)
      assert.strictEqual(active.width, 0, "a 1dp active track is left out")
      yield* press("standard-max", "ArrowLeft", "ArrowLeft")
      const s = yield* g.style(`[data-demo="standard-max"] .md-slider__segment--end`, ["background-size"])
      assert.match(s["background-size"], /^(0px|clamp\(0px)/)
      const end = yield* g.box(`[data-demo="standard-max"] .md-slider__segment--end`)
      assert.isBelow(end.width, 9)
    })
  )

  it.effect("Space with an arrow takes the larger step", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("sliders")
      const input = g.page.locator(`[data-demo="standard-small"] input`)
      yield* Effect.promise(async () => {
        await input.focus()
        await g.page.keyboard.down("Space")
        await g.page.keyboard.press("ArrowRight")
        await g.page.keyboard.up("Space")
        await g.page.keyboard.press("ArrowRight")
      })
      assert.strictEqual(yield* Effect.promise(() => input.inputValue()), "61", "one large step, then one small")
    })
  )
})
