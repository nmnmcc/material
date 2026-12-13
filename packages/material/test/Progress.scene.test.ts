// Progress: ARIA, values and the wave geometry.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import {
  AnimateWaveAmplitude,
  CircularProgress,
  circlePath,
  circularSize,
  circularWaveCount,
  circularWavePaths,
  LinearProgress,
  linearHeight,
  linearWaveExtent,
  linearWavePath,
  waveAmplitude
} from "../src/components/Progress/Progress.ts"

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ value: Schema.NullOr(Schema.Finite) }),
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      LinearProgress(h, { key: "upload", label: "Uploading", value: h.props.value, variant: "wavy" }),
      CircularProgress(h, { key: "sync", label: "Syncing", value: h.props.value, thickness: 8 }),
      LinearProgress(h, { key: "files", label: "Copying", value: 3, max: 5, valueText: "3 of 5 files" })
    )
})

const upload = HtmlLocator.role("progressbar", { name: "Uploading" })
const sync = HtmlLocator.role("progressbar", { name: "Syncing" })
const files = HtmlLocator.role("progressbar", { name: "Copying" })

/** The mount of one line of the wavy upload indicator. */
const wave = (amplitude: number, size = 40) => AnimateWaveAmplitude({ circular: false, size, thickness: 5, amplitude })

describe("Progress", () => {
  it.effect("reports a known value as a named progressbar", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { value: 40 })
      s.expectMount(wave(1))
        .expect(upload)
        .toHaveAttributes({
          "aria-valuemin": "0",
          "aria-valuemax": "100",
          "aria-valuenow": "40",
          "aria-valuetext": "40%"
        })
        .expect(upload)
        .toHaveAttribute("data-progressing", "")
        .expect(upload)
        .toHaveAttribute("data-wave", "full")
        .expect(sync)
        .toHaveAttribute("aria-valuenow", "40")
        .expect(sync)
        .toHaveAttribute("class", /md-progress--circular.*md-progress--thick/)
    })
  )

  it.effect("leaves the value out while indeterminate", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { value: null })
      s.expectMount(Locator.attr("data-line", "1"), wave(1, 20))
        .expectMount(Locator.attr("data-line", "2"), wave(1, 20))
        .expect(upload)
        .toHaveAttribute("aria-valuenow", false)
        .expect(upload)
        .toHaveAttribute("aria-valuetext", false)
        .expect(upload)
        .toHaveAttribute("data-indeterminate", "")
        .expect(sync)
        .toHaveAttribute("aria-valuenow", false)
        // An indeterminate line has no stop and two lines over three tracks.
        .expect(Locator.className("md-progress__stop").pipe(Locator.inside(upload)))
        .toBeAbsent()
        .expect(Locator.className("md-progress__track").pipe(Locator.inside(upload)))
        .toHaveCount(3)
        .expect(Locator.className("md-progress__indicator").pipe(Locator.inside(upload)))
        .toHaveCount(2)
    })
  )

  it.effect("reads a custom value text and range", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { value: 100 })
      s.expectMount(wave(0))
        .expect(files)
        .toHaveAttributes({ "aria-valuemax": "5", "aria-valuenow": "3", "aria-valuetext": "3 of 5 files" })
        .expect(upload)
        .toHaveAttribute("data-complete", "")
        // A complete wave is flat.
        .expect(upload)
        .toHaveAttribute("data-wave", "none")
    })
  )
})

const commands = (d: string) => d.replace(/[^A-Za-z]/g, "")

const points = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)

describe("Progress geometry", () => {
  it("flattens the wave at the ends of the range", () => {
    assert.deepStrictEqual([0, 0.1, 0.11, 0.5, 0.94, 0.95, 1].map(waveAmplitude), [0, 0, 1, 1, 1, 0, 0])
  })

  it("sizes follow the tokens", () => {
    assert.deepStrictEqual(
      [circularSize("flat", 4), circularSize("flat", 8), circularSize("wavy", 4), circularSize("wavy", 8)],
      [40, 44, 48, 52]
    )
    assert.deepStrictEqual(
      [linearHeight("flat", 4), linearHeight("flat", 8), linearHeight("wavy", 4), linearHeight("wavy", 8)],
      [4, 8, 10, 14]
    )
  })

  it("plots a linear wave as quadratic half-waves", () => {
    const d = linearWavePath({ wavelength: 40, amplitude: 3, centerY: 6 })
    assert.isTrue(d.startsWith("M0 6Q10 12 20 6t20 0"))
    const halves = (d.match(/t/g)?.length ?? 0) + 1
    assert.strictEqual(halves * 20, linearWaveExtent(40))
    assert.strictEqual(linearWaveExtent(40) % 40, 0)
    assert.strictEqual(linearWaveExtent(20) % 20, 0)
    assert.isAtLeast(linearWaveExtent(40), 4000 + 80)
    // Flat, it has the same commands, so the two interpolate.
    const flat = linearWavePath({ wavelength: 40, amplitude: 0, centerY: 6 })
    assert.isTrue(flat.startsWith("M0 6Q10 6 20 6t20 0"))
    assert.strictEqual(flat.replace(/[^A-Za-z]/g, ""), d.replace(/[^A-Za-z]/g, ""))
  })

  it("counts the circular waves from the circumference and the wavelength", () => {
    // 2π × 22 / 15 ≈ 9.2.
    assert.strictEqual(circularWaveCount(48, 4), 9)
    assert.strictEqual(circularWaveCount(52, 8), 9)
    assert.strictEqual(circularWaveCount(10, 4), 5)
  })

  it("draws the circle from 12 o'clock", () => {
    assert.strictEqual(circlePath(40, 4), "M20 2A18 18 0 1 1 20 38A18 18 0 1 1 20 2Z")
  })

  it("morphs the circular wave between two outlines of the same commands", () => {
    const { flat, wavy } = circularWavePaths(48, 4)
    assert.strictEqual(commands(flat), commands(wavy))
    // Twice round: one `L` back to the start between two loops.
    assert.strictEqual(commands(flat).split("L").length, 2)
    const radii = (d: string) => {
      // The first loop, M then three points a curve: every third point an anchor.
      const n = points(d.split("L")[0]!)
      const out: Array<number> = []
      for (let i = 0; i < n.length; i += 2) out.push(Math.hypot(n[i]! - 24, n[i + 1]! - 24))
      return out
    }
    // Flat, every anchor is on the track's circle, radius 22, starting at 12 o'clock.
    const [x0, y0] = points(flat)
    assert.closeTo(x0!, 24, 0.05)
    assert.closeTo(y0!, 2, 0.05)
    const flatAnchors = radii(flat).filter((_, i) => i % 3 === 0)
    for (const r of flatAnchors) assert.closeTo(r, 22, 0.05)
    // Wavy, the outline stays inside the track and dips by about two amplitudes.
    const wavyRadii = radii(wavy)
    assert.isAtMost(Math.max(...wavyRadii.filter((_, i) => i % 3 === 0)), 22.05)
    const dip = 22 - Math.min(...wavyRadii.filter((_, i) => i % 3 === 0))
    assert.isAtLeast(dip, 2)
    assert.isAtMost(dip, 5)
  })
})
