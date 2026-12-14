// Progress indicator sizes, gaps and colors (md.comp.progress-indicator):
// https://m3.material.io/components/progress-indicators/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, type GalleryPage, hex, px } from "./Gallery.ts"

const WIDTH = 404

const indicators = [
  ["flat", "4"],
  ["flat", "8"],
  ["wavy", "4"],
  ["wavy", "8"]
] as const

const heights = { "flat-4": 4, "flat-8": 8, "wavy-4": 10, "wavy-8": 14 } as const
// Outer size of a circular indicator.
const sizes = { "flat-4": 40, "flat-8": 44, "wavy-4": 48, "wavy-8": 52 } as const

// The geometry of an SVG shape in its user units, without the stroke: Chrome's client
// rects pad SVG shapes by an estimate of the stroke.
const bbox = (g: GalleryPage, selector: string) =>
  Effect.promise(() =>
    g.page
      .locator(selector)
      .first()
      .evaluate((el) => {
        if (!(el instanceof SVGGraphicsElement)) throw new Error("not an SVG shape")
        const b = el.getBBox()
        return { x: b.x, y: b.y, width: b.width, height: b.height }
      })
  )

// The first number of a computed length list, which Chrome may leave as `calc(0.35px)`.
const lead = (css: string) => Number.parseFloat(css.replace(/^calc\(/, ""))

const near = (actual: number, expected: number, message: string, tolerance = 0.05) =>
  assert.isAtMost(Math.abs(actual - expected), tolerance, `${message}: ${actual} ≠ ${expected}`)

layer(Gallery.layer)("Progress conformance", (it) => {
  it.effect("linear heights, thickness, gap and stop match the tokens", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      for (const [variant, t] of indicators) {
        const key = `${variant}-${t}` as const
        const height = heights[key]
        const thickness = Number(t)
        const cap = thickness / 2
        const demo = `[data-demo="linear-${variant}-${t}-50"]`
        const root = yield* g.box(`${demo} .md-progress`)
        assert.strictEqual(root.width, WIDTH, `${key} width`)
        assert.strictEqual(root.height, height, `${key} height`)

        // The track: from the head (half way) plus the active cap, the 4dp gap and its own cap.
        const track = yield* g.box(`${demo} .md-progress__track`)
        const head = 0.5 * WIDTH
        near(track.x - root.x, head + cap + 4, `${key} track start`)
        near(track.x + track.width - root.x, WIDTH, `${key} track end`)
        near(track.height, thickness, `${key} track thickness`)
        near(track.y + track.height / 2 - root.y, height / 2, `${key} track centred`)
        const trackStyle = yield* g.style(`${demo} .md-progress__track`, ["border-top-left-radius", "background-color"])
        assert.strictEqual(px(trackStyle["border-top-left-radius"]), cap, `${key} track radius`)
        assert.strictEqual(hex(trackStyle["background-color"]), "#e8def8", `${key} track color`)

        // The active indicator ends a cap past the head: a 4dp gap to the track.
        if (variant === "flat") {
          const bar = yield* g.box(`${demo} span.md-progress__indicator`)
          near(bar.x - root.x, 0, `${key} bar start`)
          near(bar.width, head + cap, `${key} bar end`)
          near(bar.height, thickness, `${key} bar thickness`)
          const barStyle = yield* g.style(`${demo} span.md-progress__indicator`, ["background-color"])
          assert.strictEqual(hex(barStyle["background-color"]), "#6750a4", `${key} bar color`)
        } else {
          // The dash runs from one cap in to the head, along the wave's extent.
          const s = yield* g.style(`${demo} path.md-progress__indicator`, [
            "stroke-dasharray",
            "stroke-width",
            "stroke-linecap",
            "stroke"
          ])
          assert.strictEqual(px(s["stroke-dasharray"]), head - cap, `${key} dash length`)
          assert.strictEqual(px(s["stroke-width"]), thickness, `${key} wave thickness`)
          assert.strictEqual(s["stroke-linecap"], "round", `${key} wave ends`)
          assert.strictEqual(hex(s.stroke), "#6750a4", `${key} wave color`)
          // 3dp amplitude: 6dp from crest to trough.
          const wave = yield* bbox(g, `${demo} path.md-progress__indicator`)
          near(wave.height, 6, `${key} wave height`, 0.1)
          near(wave.y + wave.height / 2, height / 2, `${key} wave centred`)
        }

        // The stop: 4dp, centred, at the track's end (2dp before it when thick).
        const stop = yield* g.box(`${demo} .md-progress__stop`)
        near(stop.width, 4, `${key} stop width`)
        near(stop.height, 4, `${key} stop height`)
        near(stop.x + stop.width - root.x, WIDTH - (thickness === 8 ? 2 : 0), `${key} stop end`)
        near(stop.y + stop.height / 2 - root.y, height / 2, `${key} stop centred`)
        const stopStyle = yield* g.style(`${demo} .md-progress__stop`, ["background-color"])
        assert.strictEqual(hex(stopStyle["background-color"]), "#6750a4", `${key} stop color`)
      }
    })
  )

  it.effect("linear ends: nothing at 0%, the full width at 100%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      const empty = yield* g.style(`[data-demo="linear-flat-4-0"] span.md-progress__indicator`, ["opacity"])
      assert.strictEqual(Number(empty.opacity), 0, "no active indicator at 0%")
      const track = yield* g.box(`[data-demo="linear-flat-4-0"] .md-progress__track`)
      assert.strictEqual(track.width, WIDTH, "a full track at 0%")
      const full = yield* g.box(`[data-demo="linear-flat-4-100"] span.md-progress__indicator`)
      assert.strictEqual(full.width, WIDTH, "a full active indicator at 100%")
      const gone = yield* g.box(`[data-demo="linear-flat-4-100"] .md-progress__track`)
      assert.strictEqual(gone.width, 0, "no track at 100%")
      const stop = yield* g.box(`[data-demo="linear-flat-4-100"] .md-progress__stop`)
      assert.strictEqual(stop.width, 0, "the stop is covered at 100%")
    })
  )

  it.effect("a wave is flat up to 10% and from 95%", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      for (const v of [10, 100]) {
        const wave = yield* bbox(g, `[data-demo="linear-wavy-4-${v}"] path.md-progress__indicator`)
        near(wave.height, 0, `flat at ${v}%`, 0.1)
      }
      const root = yield* g.style(`[data-demo="linear-wavy-4-20"] .md-progress`, ["--_progress-value"])
      assert.strictEqual(Number(root["--_progress-value"]), 0.2)
    })
  )

  it.effect("circular sizes, thickness and gaps match the tokens", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      for (const [variant, t] of indicators) {
        const key = `${variant}-${t}` as const
        const size = sizes[key]
        const thickness = Number(t)
        const demo = `[data-demo="circular-${variant}-${t}-50"]`
        const root = yield* g.box(`${demo} .md-progress`)
        assert.strictEqual(root.width, size, `${key} width`)
        assert.strictEqual(root.height, size, `${key} height`)
        // The track's centre line: a circle in the stroke's middle.
        const track = yield* bbox(g, `${demo} .md-progress__track`)
        near(track.width, size - thickness, `${key} track diameter`, 0.1)
        const s = yield* g.style(`${demo} .md-progress__track`, [
          "stroke-width",
          "stroke",
          "stroke-dasharray",
          "stroke-dashoffset"
        ])
        assert.strictEqual(px(s["stroke-width"]), thickness, `${key} thickness`)
        assert.strictEqual(hex(s.stroke), "#e8def8", `${key} track color`)
        // pathLength 1: the gap at each end is a cap, 4dp and a cap of arc.
        const circumference = Math.PI * (size - thickness)
        const spacing = (thickness + 4) / circumference
        near(lead(s["stroke-dasharray"]), 1 - 0.5 - 2 * spacing, `${key} track length`, 1e-4)
        near(lead(s["stroke-dashoffset"]), -(0.5 + spacing), `${key} track start`, 1e-4)
        const a = yield* g.style(`${demo} .md-progress__indicator`, ["stroke", "stroke-dasharray", "stroke-linecap"])
        assert.strictEqual(hex(a.stroke), "#6750a4", `${key} active color`)
        assert.strictEqual(a["stroke-linecap"], "round", `${key} round ends`)
        near(lead(a["stroke-dasharray"]), 0.5, `${key} active length`, 1e-4)
      }
    })
  )

  it.effect("the circular wave reaches the track and dips 3.2dp at most", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      for (const t of [4, 8] as const) {
        const size = sizes[`wavy-${t}`]
        const box = yield* bbox(g, `[data-demo="circular-wavy-${t}-50"] .md-progress__indicator`)
        // Compose fits the star into the box less the stroke.
        assert.isAtMost(box.width, size - t + 0.1, `${t}dp wave within the track`)
        assert.isAtLeast(box.width, size - t - 3.2, `${t}dp wave reaches out`)
      }
    })
  )

  it.effect("the wave's amplitude eases in and out on a change of value, in every engine", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const path = `[data-demo="live-linear-wavy-4"] path.md-progress__indicator`
      const click = (name: string) => Effect.promise(() => g.page.getByRole("button", { name, exact: true }).click())
      // The amplitude is drawn on animation frames, not by an animation the
      // page can hold, so the spec waits for each height it should pass.
      const reaches = (from: number, to: number) =>
        g.until(
          ([selector, low, high]) => {
            const shape = document.querySelector(selector)
            const height = shape instanceof SVGGraphicsElement ? shape.getBBox().height : Number.NaN
            return height >= low && height <= high
          },
          [path, from, to] as const
        )
      yield* click("0%")
      yield* reaches(0, 0.1)
      near((yield* bbox(g, path)).height, 0, "flat at 0%", 0.1)
      yield* click("+10%")
      yield* click("+10%")
      // On its way: some frame draws it part-way up.
      yield* reaches(0.2, 5.8)
      yield* reaches(5.9, 6.1)
      near((yield* bbox(g, path)).height, 6, "full", 0.1)
    })
  )

  it.effect("dark colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("progress", { colorScheme: "dark" })
      const track = yield* g.style(`[data-demo="linear-flat-4-50"] .md-progress__track`, ["background-color"])
      assert.strictEqual(hex(track["background-color"]), "#4a4458")
      const bar = yield* g.style(`[data-demo="linear-flat-4-50"] span.md-progress__indicator`, ["background-color"])
      assert.strictEqual(hex(bar["background-color"]), "#d0bcff")
    })
  )
})
