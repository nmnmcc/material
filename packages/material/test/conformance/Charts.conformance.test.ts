// Chart marks, legend, tooltip, palette, motion and responsive layout against
// spec/extended/charts/specs.md (md.comp.chart, spec/extended/tokens).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, navigate, px } from "./Gallery.ts"

const light = ["#1365cc", "#b26300", "#007665"]
const dark = ["#74a5ff", "#d07400", "#00d3b5"]
const lightHighContrast = ["#00499a", "#814600", "#006052"]

/** The fill box of the first match, before any transform: stroke left out in every engine. */
const bbox = (g: Gallery["Service"], selector: string) =>
  Effect.promise(() =>
    g.page
      .locator(selector)
      .first()
      .evaluate((element) => {
        const box = element instanceof SVGGraphicsElement ? element.getBBox() : element.getBoundingClientRect()
        return { width: box.width, height: box.height }
      })
  )

/** Moves the pointer onto the middle of the first match, scrolled into view. */
const hover = (g: Gallery["Service"], selector: string) =>
  Effect.promise(async () => {
    const element = g.page.locator(selector).first()
    await element.scrollIntoViewIfNeeded()
    const box = await element.boundingBox()
    if (box === null) throw new Error(`${selector} has no box`)
    await g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    // Past the fast spatial spring of the active point.
    await g.page.waitForTimeout(600)
  })

layer(Gallery.layer)("Chart conformance", (it) => {
  it.effect("line: 2dp lines, 8dp points in a 2dp surface ring, palette in order, primary for single series", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      for (const [i, color] of light.entries()) {
        const series = `[data-demo="line"] .md-chart__series:nth-of-type(${i + 1})`
        const line = yield* g.style(`${series} .md-chart__line`, ["stroke", "stroke-width", "fill"])
        assert.strictEqual(hex(line.stroke), color, `series ${i + 1}`)
        assert.strictEqual(px(line["stroke-width"]), 2)
        assert.strictEqual(line.fill, "none")
        // The ring is a 2dp stroke centred on the edge of a 10dp circle: 8dp
        // of color in a 2dp ring.
        const point = yield* bbox(g, `${series} .md-chart__point`)
        assert.strictEqual(point.width, 10)
        const ring = yield* g.style(`${series} .md-chart__point`, ["stroke", "stroke-width"])
        assert.strictEqual(hex(ring.stroke), "#fef7ff")
        assert.strictEqual(px(ring["stroke-width"]), 2)
      }
      // Single-series chart wears primary (#6750a4 in baseline light).
      const single = yield* g.style(`[data-demo="line-smooth"] .md-chart__line`, ["stroke"])
      assert.strictEqual(hex(single.stroke), "#6750a4")
    })
  )

  it.effect("line: the active category grows its points to 12dp under a 1dp outline crosshair", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      yield* hover(g, `[data-demo="line"] .md-chart__target:nth-of-type(4)`)
      // Scaled by 1.5: a 12dp dot in a 3dp ring.
      const point = yield* bbox(g, `[data-demo="line"] .md-chart__point[data-active]`)
      const scale = yield* g.style(`[data-demo="line"] .md-chart__point[data-active]`, ["scale"])
      assert.strictEqual((point.width - 2) * Number(scale.scale), 12)
      const crosshair = yield* g.style(`[data-demo="line"] .md-chart__crosshair`, ["stroke", "stroke-width"])
      assert.strictEqual(hex(crosshair.stroke), "#79747e")
      assert.strictEqual(px(crosshair["stroke-width"]), 1)
    })
  )

  it.effect("area: 12% wash, 38% when stacked", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      const wash = yield* g.style(`[data-demo="area"] .md-chart__area`, ["fill-opacity"])
      assert.strictEqual(Number(wash["fill-opacity"]), 0.12)
      const stacked = yield* g.style(`[data-demo="area-stacked"] .md-chart__area`, ["fill-opacity"])
      assert.strictEqual(Number(stacked["fill-opacity"]), 0.38)
    })
  )

  it.effect("bar: at most 24dp thick, 2dp apart, within 64% of the category", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      const bars = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="bar"] .md-chart__bar`).evaluateAll((elements) =>
          elements.map((element) => {
            const { x, width } = element.getBoundingClientRect()
            return { x, width }
          })
        )
      )
      const plot = yield* g.box(`[data-demo="bar"] .md-chart__plot`)
      const band = plot.width / 4
      // Q1's three bars, one per series, in order.
      const q1 = [bars[0]!, bars[4]!, bars[8]!]
      for (const bar of q1) assert.closeTo(bar.width, 24, 0.5)
      assert.closeTo(q1[1]!.x - (q1[0]!.x + q1[0]!.width), 2, 0.5)
      assert.closeTo(q1[2]!.x - (q1[1]!.x + q1[1]!.width), 2, 0.5)
      const group = q1[2]!.x + q1[2]!.width - q1[0]!.x
      assert.isAtMost(group, band * 0.64)
      // Centred in its category.
      assert.closeTo(q1[0]!.x - plot.x + group / 2, band / 2, 0.5)
    })
  )

  it.effect(
    "bar: stacked segments 2dp apart, data end rounded 4dp, and legend toggle springs smoothly without plot shift",
    () =>
      Effect.gen(function* () {
        const g = yield* Gallery
        yield* g.open("charts")
        const d = yield* Effect.promise(() =>
          g.page.locator(`[data-demo="bar"] .md-chart__bar`).first().getAttribute("d")
        )
        // Quadratic corners of radius 4 at the top only; the base is square.
        const corners = d?.match(/Q/g)?.length
        assert.strictEqual(corners, 2)
        // Jan's App segment sits on its Web segment.
        const [bottom, top] = yield* Effect.promise(() =>
          g.page.locator(`[data-demo="bar-stacked"] .md-chart__series`).evaluateAll((series) =>
            series.map((element) => {
              const { y, height } = element.querySelector(".md-chart__bar")?.getBoundingClientRect() ?? new DOMRect()
              return { y, height }
            })
          )
        )
        assert.closeTo(bottom!.y - (top!.y + top!.height), 2, 0.5)

        // Toggling Web (Y ticks 2,000 -> 800) must keep plot width steady and animate bars smoothly.
        // The gallery reduces motion, which settles marks at once.
        yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
        const beforePlot = yield* g.box(`[data-demo="bar-stacked"] .md-chart__plot`)
        // The spring is paused 70ms in, well before it overshoots, so the
        // sample does not depend on how long the click takes to land.
        const heights = yield* Effect.promise(() =>
          g.page.locator(`[data-demo="bar-stacked"]`).evaluate(async (demo) => {
            const bars = demo.querySelectorAll(".md-chart__series:nth-of-type(2) .md-chart__bar")
            const bar = bars[bars.length - 1]!
            const height = () => bar.getBoundingClientRect().height
            const before = height()
            demo.querySelector<HTMLElement>(".md-chart__legend-item")!.click()
            await new Promise((resolve) => requestAnimationFrame(resolve))
            await new Promise((resolve) => requestAnimationFrame(resolve))
            const animations = demo.getAnimations({ subtree: true })
            for (const animation of animations) {
              animation.pause()
              animation.currentTime = 70
            }
            await new Promise((resolve) => requestAnimationFrame(resolve))
            const mid = height()
            for (const animation of animations) animation.finish()
            await new Promise((resolve) => requestAnimationFrame(resolve))
            await new Promise((resolve) => requestAnimationFrame(resolve))
            return { before, mid, after: height() }
          })
        )
        const afterPlot = yield* g.box(`[data-demo="bar-stacked"] .md-chart__plot`)
        assert.closeTo(afterPlot.width, beforePlot.width, 0.5)
        // Mid-flight height should be strictly between initial and final height.
        assert.isAbove(heights.mid, heights.before)
        assert.isBelow(heights.mid, heights.after)
      })
  )

  it.effect("legend: 32dp items, 12dp keys, label large on-surface-variant", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      const item = yield* g.box(`[data-demo="line"] .md-chart__legend-item`)
      assert.strictEqual(item.height, 32)
      const key = yield* g.box(`[data-demo="line"] .md-chart__legend-key`)
      assert.strictEqual(key.width, 12)
      const label = yield* g.style(`[data-demo="line"] .md-chart__legend-label`, ["color", "font-size", "font-weight"])
      assert.strictEqual(hex(label.color), "#49454f")
      assert.strictEqual(px(label["font-size"]), 14)
      assert.strictEqual(label["font-weight"], "500")
      const pressed = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="line"] .md-chart__legend-item`).first().getAttribute("aria-pressed")
      )
      assert.strictEqual(pressed, "true")
    })
  )

  it.effect("tooltip: surface container, 12/16dp padding, medium corners, values in on-surface", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      yield* hover(g, `[data-demo="line"] .md-chart__target:nth-of-type(4)`)
      const tooltip = yield* g.style(`[data-demo="line"] .md-chart__tooltip`, [
        "background-color",
        "padding-top",
        "padding-left",
        "border-top-left-radius",
        "max-width"
      ])
      assert.strictEqual(hex(tooltip["background-color"]), "#f3edf7")
      assert.strictEqual(px(tooltip["padding-top"]), 12)
      assert.strictEqual(px(tooltip["padding-left"]), 16)
      assert.strictEqual(px(tooltip["border-top-left-radius"]), 12)
      assert.strictEqual(px(tooltip["max-width"]), 312)
      const value = yield* g.style(`[data-demo="line"] .md-chart__tooltip-value`, ["color", "font-size"])
      assert.strictEqual(hex(value.color), "#1d1b20")
      assert.strictEqual(px(value["font-size"]), 14)
      const rows = yield* Effect.promise(() => g.page.locator(`[data-demo="line"] .md-chart__tooltip-item`).count())
      assert.strictEqual(rows, 3)
    })
  )

  it.effect("scatter and bubble: 24dp targets, largest bubbles drawn first, active bubble ring 3dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      const scatterTarget = yield* bbox(g, `[data-demo="scatter"] .md-chart__target`)
      assert.strictEqual(scatterTarget.width, 24)
      // Bubbles are sorted largest first: first bubble has r = 24 (diameter 48), last is smaller.
      const radii = yield* Effect.promise(() =>
        g.page
          .locator(`[data-demo="bubble"] .md-chart__bubble`)
          .evaluateAll((els) => els.map((el) => Number(el.getAttribute("r"))))
      )
      assert.strictEqual(radii[0], 24)
      for (let i = 1; i < radii.length; i++) assert.isAtMost(radii[i]!, radii[i - 1]!)
      // Activate first bubble via keyboard and check 3dp active ring + tooltip subhead key.
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="bubble"] .md-chart__plot`).focus()
        await g.page.keyboard.press("ArrowRight")
        await g.page.waitForTimeout(450)
      })
      const activeBubble = yield* g.style(`[data-demo="bubble"] .md-chart__bubble[data-active]`, ["stroke-width"])
      assert.strictEqual(px(activeBubble["stroke-width"]), 3)
      const subheadKey = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="bubble"] .md-chart__tooltip-subhead .md-chart__tooltip-key`).count()
      )
      assert.strictEqual(subheadKey, 1)
    })
  )

  it.effect("pie, doughnut and polar area: 2dp slice gap, 8dp active offset, doughnut tooltip clears center", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      const slice = yield* g.style(`[data-demo="pie"] .md-chart__slice`, ["stroke", "stroke-width"])
      assert.strictEqual(hex(slice.stroke), "#fef7ff")
      assert.strictEqual(px(slice["stroke-width"]), 2)
      yield* hover(g, `[data-demo="pie"] .md-chart__slice:nth-of-type(2)`)
      const offset = yield* g.style(`[data-demo="pie"] .md-chart__slice[data-active]`, ["translate"])
      const [x = 0, y = 0] = offset.translate.split(" ").map(px)
      assert.closeTo(Math.hypot(x, y), 8, 0.01)

      // Doughnut: activating a slice keeps the tooltip clear of the center label.
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="doughnut"] .md-chart__plot`).focus()
        await g.page.keyboard.press("ArrowRight")
        await g.page.waitForTimeout(300)
      })
      const centerBox = yield* g.box(`[data-demo="doughnut"] .md-chart__center`)
      const tooltipBox = yield* g.box(`[data-demo="doughnut"] .md-chart__tooltip`)
      const overlaps =
        tooltipBox.x < centerBox.x + centerBox.width &&
        tooltipBox.x + tooltipBox.width > centerBox.x &&
        tooltipBox.y < centerBox.y + centerBox.height &&
        tooltipBox.y + tooltipBox.height > centerBox.y
      assert.isFalse(overlaps, "doughnut tooltip should not overlap center label")

      // Polar area renders radial grid rings and centered radial ticks.
      const rings = yield* Effect.promise(() => g.page.locator(`[data-demo="polar-area"] .md-chart__grid`).count())
      assert.isAtLeast(rings, 2)
    })
  )

  it.effect("radar: active spoke darkens to outline, and tooltip stays inside the plot at 375px width", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts")
      yield* Effect.promise(() => g.page.setViewportSize({ width: 375, height: 1000 }))
      yield* Effect.promise(() => g.page.waitForTimeout(150))
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="radar"] .md-chart__plot`).focus()
        await g.page.keyboard.press("ArrowRight")
        await g.page.keyboard.press("ArrowRight")
        await g.page.waitForTimeout(300)
      })
      const spoke = yield* g.style(`[data-demo="radar"] .md-chart__spoke[data-active]`, ["stroke"])
      assert.strictEqual(hex(spoke.stroke), "#79747e")
      const plotBox = yield* g.box(`[data-demo="radar"] .md-chart__plot`)
      const tipBox = yield* g.box(`[data-demo="radar"] .md-chart__tooltip`)
      assert.isAtLeast(tipBox.x, plotBox.x - 1)
      assert.isAtMost(tipBox.x + tipBox.width, plotBox.x + plotBox.width + 1)
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
    })
  )

  it.effect("dark and high contrast: palette adapts to dark tones and prefers-contrast: more", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("charts", { colorScheme: "dark" })
      for (const [i, color] of dark.entries()) {
        const line = yield* g.style(`[data-demo="line"] .md-chart__series:nth-of-type(${i + 1}) .md-chart__line`, [
          "stroke"
        ])
        assert.strictEqual(hex(line.stroke), color, `dark series ${i + 1}`)
      }
      const ring = yield* g.style(`[data-demo="line"] .md-chart__point`, ["stroke"])
      assert.strictEqual(hex(ring.stroke), "#141218")

      // High contrast (light) shifts --md-chart-color-1..3 to high-contrast tones.
      // Firefox under Playwright reports the new contrast to matchMedia but
      // restyles only on load, even for the system tokens, so reload.
      yield* Effect.promise(() => g.page.emulateMedia({ colorScheme: "light", contrast: "more" }))
      yield* Effect.promise(() => navigate(g.page))
      for (const [i, color] of lightHighContrast.entries()) {
        const line = yield* g.style(`[data-demo="line"] .md-chart__series:nth-of-type(${i + 1}) .md-chart__line`, [
          "stroke"
        ])
        assert.strictEqual(hex(line.stroke), color, `light HC series ${i + 1}`)
      }
      yield* Effect.promise(() => g.page.emulateMedia({ contrast: "no-preference" }))
    })
  )
})
