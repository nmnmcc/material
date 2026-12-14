// Chart foundations: the spec tokens, the palette (including contrast and CVD
// proofs), scales, number formats and mark geometry. Values from
// spec/extended/charts/specs.md.
import { readFileSync } from "node:fs"
import { assert, describe, it } from "@effect/vitest"
import { hexFromArgb, TonalPalette } from "@material/material-color-utilities"
import { baseline } from "../../src/Color.ts"
import {
  arcPath,
  barPath,
  formatTicks,
  formatValue,
  linePath,
  linearScale,
  morphAttributes,
  niceStep,
  paletteColor,
  paletteRoles,
  polar,
  seriesColor,
  spec
} from "../../src/extended/Chart.ts"
import { bubbleRadius } from "../../src/extended/internal/points.ts"

interface Token {
  readonly reference?: string
  readonly value?: string | number
  readonly dark?: string
  readonly highContrast?: string
  readonly darkHighContrast?: string
}

const tokens: Readonly<Record<string, Token>> = JSON.parse(
  readFileSync(new URL("../../spec/extended/tokens/md.comp.chart.json", import.meta.url), "utf8")
).tokens

const chartCss = readFileSync(new URL("../../src/extended/styles/chart.css", import.meta.url), "utf8")

const token = (name: string) => tokens[`md.comp.chart.${name}`]?.value

// ---------- Color math (WCAG 2.1 + OKLab + Machado 2009 / Viénot 1999 CVD) ----------
const hexToRgb = (hex: string): readonly [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16) / 255,
  Number.parseInt(hex.slice(3, 5), 16) / 255,
  Number.parseInt(hex.slice(5, 7), 16) / 255
]
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}
const contrast = (a: string, b: string) => {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

type Mat3 = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number]
]
const cvdModels: ReadonlyArray<readonly [string, Mat3]> = [
  [
    "normal",
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ]
  ],
  [
    "machado-protanopia",
    [
      [0.152286, 1.052583, -0.204868],
      [0.114503, 0.786281, 0.099216],
      [-0.003882, -0.048116, 1.051998]
    ]
  ],
  [
    "machado-deuteranopia",
    [
      [0.367322, 0.860646, -0.227968],
      [0.280085, 0.672501, 0.047413],
      [-0.01182, 0.04294, 0.968881]
    ]
  ],
  [
    "machado-tritanopia",
    [
      [1.255528, -0.076749, -0.178779],
      [-0.078411, 0.930809, 0.147602],
      [0.004733, 0.691367, 0.3039]
    ]
  ],
  [
    "vienot-protanopia",
    [
      [0.1121, 0.8853, -0.0005],
      [0.1127, 0.8897, -0.0001],
      [0.0045, 0, 1.0019]
    ]
  ],
  [
    "vienot-deuteranopia",
    [
      [0.292, 0.7054, -0.0003],
      [0.2934, 0.7089, 0],
      [-0.0209, 0.0255, 1.0019]
    ]
  ],
  [
    "vienot-tritanopia",
    [
      [0.95, 0.05, 0],
      [0, 0.43333, 0.56667],
      [0, 0.475, 0.525]
    ]
  ]
]

const oklab = (hex: string, mat: Mat3): readonly [number, number, number] => {
  const [sr, sg, sb] = hexToRgb(hex)
  const lr = toLinear(sr)
  const lg = toLinear(sg)
  const lb = toLinear(sb)
  const r = Math.min(1, Math.max(0, mat[0][0] * lr + mat[0][1] * lg + mat[0][2] * lb))
  const g = Math.min(1, Math.max(0, mat[1][0] * lr + mat[1][1] * lg + mat[1][2] * lb))
  const b = Math.min(1, Math.max(0, mat[2][0] * lr + mat[2][1] * lg + mat[2][2] * lb))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ]
}

const deltaE = (a: readonly [number, number, number], b: readonly [number, number, number]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100

describe("Chart spec", () => {
  it("matches every measurement token", () => {
    const pairs: ReadonlyArray<readonly [string, number]> = [
      ["plot.height", spec.plotHeight],
      ["radial.size", spec.radialSize],
      ["spacing", spec.spacing],
      ["line.width", spec.lineWidth],
      ["point.size", spec.pointSize],
      ["point.active.size", spec.pointActiveSize],
      ["point.ring.width", spec.ringWidth],
      ["point.active.ring.width", spec.activeRingWidth],
      ["point.target.size", spec.pointTargetSize],
      ["area.opacity", spec.areaOpacity],
      ["area.stacked.opacity", spec.stackedAreaOpacity],
      ["bar.category.fraction", spec.barCategoryFraction],
      ["bar.max-thickness", spec.barMaxThickness],
      ["bar.shape", spec.barCorner],
      ["gap", spec.gap],
      ["bubble.min-radius", spec.bubbleMinRadius],
      ["bubble.max-radius", spec.bubbleMaxRadius],
      ["doughnut.hole", spec.doughnutHole],
      ["slice.active.offset", spec.sliceOffset],
      ["tooltip.max-width", spec.tooltipMaxWidth]
    ]
    for (const [name, value] of pairs) assert.strictEqual(token(name), value, name)
  })

  it("derives each palette role from its HCT hue, chroma and tones and mirrors them in chart.css", () => {
    assert.strictEqual(paletteRoles.length, 8)
    paletteRoles.forEach((role, i) => {
      const palette = TonalPalette.fromHueAndChroma(role.hue, role.chroma)
      const light = hexFromArgb(palette.tone(role.light))
      const dark = hexFromArgb(palette.tone(role.dark))
      const highContrast = hexFromArgb(palette.tone(role.highContrast))
      const darkHighContrast = hexFromArgb(palette.tone(role.darkHighContrast))
      const entry = tokens[`md.comp.chart.color.${i + 1}`]
      assert.deepStrictEqual(
        {
          reference: entry?.reference,
          value: entry?.value,
          dark: entry?.dark,
          highContrast: entry?.highContrast,
          darkHighContrast: entry?.darkHighContrast
        },
        {
          reference: `hct(${role.hue}, ${role.chroma}, ${role.light} / ${role.dark}; hc ${role.highContrast} / ${role.darkHighContrast})`,
          value: light,
          dark,
          highContrast,
          darkHighContrast
        }
      )
      assert.strictEqual(seriesColor(i), `var(--md-chart-color-${i + 1}, light-dark(${light}, ${dark}))`)
      assert.include(chartCss, `--md-chart-color-${i + 1}: light-dark(${light}, ${dark});`)
      assert.include(chartCss, `--md-chart-color-${i + 1}: light-dark(${highContrast}, ${darkHighContrast});`)
    })
  })

  it("meets contrast minimums on every Material surface role in standard and high contrast", () => {
    const slots = [1, 2, 3, 4, 5, 6, 7, 8] as const
    const lightSurfaces = [
      baseline("light").surface,
      baseline("light").surfaceContainerLow,
      baseline("light").surfaceContainer,
      baseline("light").surfaceContainerHigh,
      baseline("light").surfaceContainerHighest,
      baseline("light").surfaceDim
    ]
    const darkSurfaces = [
      baseline("dark").surface,
      baseline("dark").surfaceContainerLow,
      baseline("dark").surfaceContainer,
      baseline("dark").surfaceContainerHigh,
      baseline("dark").surfaceContainerHighest,
      baseline("dark").surfaceBright
    ]
    for (const slot of slots) {
      const colors = paletteColor(slot)
      for (const bg of lightSurfaces) {
        assert.isAtLeast(contrast(colors.light, bg), 3, `light slot ${slot} on ${bg}`)
        assert.isAtLeast(contrast(colors.highContrast, bg), 5, `light HC slot ${slot} on ${bg}`)
      }
      assert.isAtLeast(contrast(colors.highContrast, baseline("light").surface), 7, `light HC slot ${slot} on surface`)
      for (const bg of darkSurfaces) {
        assert.isAtLeast(contrast(colors.dark, bg), 3, `dark slot ${slot} on ${bg}`)
        assert.isAtLeast(contrast(colors.darkHighContrast, bg), 5, `dark HC slot ${slot} on ${bg}`)
      }
      assert.isAtLeast(
        contrast(colors.darkHighContrast, baseline("dark").surface),
        7,
        `dark HC slot ${slot} on surface`
      )
    }
  })

  it("keeps adjacent and wrap-around palette roles at least OKLab deltaE 8 apart under CVD", () => {
    const slots = [1, 2, 3, 4, 5, 6, 7, 8] as const
    const sets = [
      ["light", slots.map((s) => paletteColor(s).light)],
      ["dark", slots.map((s) => paletteColor(s).dark)],
      ["lightHighContrast", slots.map((s) => paletteColor(s).highContrast)],
      ["darkHighContrast", slots.map((s) => paletteColor(s).darkHighContrast)]
    ] as const
    for (const [schemeName, colors] of sets) {
      for (const [modelName, mat] of cvdModels) {
        const labs = colors.map((hex) => oklab(hex, mat))
        for (let i = 0; i < labs.length; i++) {
          const next = (i + 1) % labs.length
          const d = deltaE(labs[i]!, labs[next]!)
          assert.isAtLeast(d, 8, `${schemeName} ${modelName} pair ${i + 1}-${next + 1}: ${d.toFixed(2)}`)
        }
      }
    }
  })

  it("wears primary for single-series charts, keeps a series' slot when another hides, and takes a role when asked", () => {
    assert.strictEqual(seriesColor(0, undefined, 1), "var(--md-sys-color-primary)")
    assert.strictEqual(seriesColor(0, 1, 1), seriesColor(0))
    assert.strictEqual(seriesColor(2, undefined, 3), seriesColor(2))
    assert.strictEqual(seriesColor(0, 4), seriesColor(3))
    assert.strictEqual(seriesColor(0, "tertiary"), "var(--md-sys-color-tertiary)")
  })
})

describe("Chart scales", () => {
  it("picks steps of 1, 2, 2.5 or 5 times a power of ten", () => {
    assert.deepStrictEqual([niceStep(87, 4), niceStep(1, 5), niceStep(1600, 4), niceStep(45, 4)], [25, 0.2, 500, 20])
  })

  it("starts at zero and rounds the ends out to ticks", () => {
    const scale = linearScale([12, 87, 40])
    assert.deepStrictEqual(scale.ticks, [0, 25, 50, 75, 100])
    assert.deepStrictEqual([scale.min, scale.max], [0, 100])
  })

  it("fits the data without zero, honours fixed ends and handles tiny or equal domains", () => {
    assert.deepStrictEqual(linearScale([212, 562], { zero: false }).ticks, [200, 300, 400, 500, 600])
    assert.deepStrictEqual(linearScale([3, 7], { min: 0, max: 10 }).ticks.at(-1), 10)
    assert.deepStrictEqual(linearScale([-4, 35]).ticks, [-10, 0, 10, 20, 30, 40])
    const equal = linearScale([5], { min: 10, max: 10 })
    assert.isAbove(equal.max, equal.min)
    const tiny = linearScale([1e-10, 2e-10], { zero: false })
    assert.strictEqual(new Set(tiny.ticks).size, tiny.ticks.length)
  })

  it("draws an empty scale from 0 to 1", () => {
    const scale = linearScale([])
    assert.deepStrictEqual([scale.min, scale.max], [0, 1])
  })

  it("groups digits and turns ticks compact past 10,000", () => {
    const plain = [0, 500, 1000]
    const large = [0, 10000, 20000]
    assert.deepStrictEqual(plain.map(formatTicks(plain, "en-US")), ["0", "500", "1,000"])
    assert.deepStrictEqual(large.map(formatTicks(large, "en-US")), ["0", "10K", "20K"])
    assert.strictEqual(formatValue("de-DE")(1234.5), "1.234,5")
  })
})

/** Where `polar` puts an angle on a circle of radius 10 around (50, 50), rounded. */
const at = (angle: number) => {
  const p = polar(50, 50, 10, angle)
  return [Math.round(p.x), Math.round(p.y)]
}

describe("Chart geometry", () => {
  it("joins points with one cubic segment each, and breaks at gaps", () => {
    const path = linePath([{ x: 0, y: 10 }, { x: 10, y: 0 }, null, { x: 30, y: 5 }, { x: 40, y: 5 }], false)
    assert.strictEqual(path, "M0 10C3.333 6.667 6.667 3.333 10 0M30 5C33.333 5 36.667 5 40 5")
  })

  it("keeps a monotone curve within its data", () => {
    const path = linePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 20, y: 10 },
        { x: 30, y: 0 }
      ],
      true
    )
    const ys = (path.match(/-?\d*\.?\d+/g) ?? []).map(Number).filter((_, i) => i % 2 === 1)
    assert.isTrue(
      ys.every((y) => y >= 0 && y <= 10),
      path
    )
  })

  it("rounds a bar's data end and keeps its base square", () => {
    assert.strictEqual(
      barPath({ from: 0, to: 10, base: 100, end: 40, corner: 4, horizontal: false }),
      "M0 100L0 44Q0 40 4 40L6 40Q10 40 10 44L10 100Z"
    )
    // A bar shorter than its corner rounds only as far as its length.
    assert.match(barPath({ from: 0, to: 10, base: 100, end: 98, corner: 4, horizontal: false }), /Q0 98 2 98/)
  })

  it("measures angles clockwise from 12 o'clock", () => {
    assert.deepStrictEqual(
      [at(0), at(90), at(180)],
      [
        [50, 40],
        [60, 50],
        [50, 60]
      ]
    )
  })

  it("closes a partial slice through its inner radius, and draws a full 360° circle without a radial seam", () => {
    assert.strictEqual(arcPath(50, 50, 20, 40, 0, 90), "M50 10A40 40 0 0 1 90 50L70 50A20 20 0 0 0 50 30Z")
    assert.strictEqual(arcPath(50, 50, 0, 40, 0, 90), "M50 10A40 40 0 0 1 90 50L50 50A0 0 0 0 0 50 50Z")
    // Full 360° circle has no radial L command cutting to the center.
    const fullPie = arcPath(50, 50, 0, 40, 0, 360)
    assert.notInclude(fullPie, "L")
    const fullRing = arcPath(50, 50, 20, 40, 0, 360)
    assert.notInclude(fullRing, "L")
  })

  it("sizes bubbles by area, between 4 and 24", () => {
    assert.strictEqual(bubbleRadius(100, 100), 24)
    assert.strictEqual(bubbleRadius(0, 100), 4)
    assert.closeTo(bubbleRadius(25, 100), 12, 0.01)
  })

  it("writes a mark's geometry as attributes and as data for the morph", () => {
    const attributes = morphAttributes({ x: "4", arc: "50 50 0 40 0 90" }, { x: "0" })
    assert.strictEqual(attributes["data-geometry"], "x=4;arc=50 50 0 40 0 90")
    assert.strictEqual(attributes["data-enter"], "x=0")
    assert.strictEqual(attributes["x"], "4")
    assert.strictEqual(attributes["d"], arcPath(50, 50, 0, 40, 0, 90))
  })
})
