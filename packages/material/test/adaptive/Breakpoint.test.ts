// Window size classes: the site's widths, margins and pane widths, the height
// classes (Compose's WindowSizeClass bounds, which the breakpoints page
// links), the posture read from viewport segments, Compose's pane scaffold
// directive, the media queries `Adaptive` and every adaptive stylesheet share,
// and `Adaptive` itself.
// https://m3.material.io/foundations/layout/breakpoints
import { assert, describe, it, layer } from "@effect/vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { Effect, Layer, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import {
  Adaptive,
  type Breakpoint,
  breakpointMinWidth,
  breakpointOf,
  breakpoints,
  compactWindow,
  fixedPaneWidth,
  heightBreakpointMinHeight,
  heightBreakpointOf,
  heightBreakpoints,
  heightMediaQuery,
  isAtLeast,
  mediaQuery,
  paneScaffoldDirective,
  paneSpacer,
  panesAt,
  postureOf,
  type WindowInfo,
  windowMargin
} from "../../src/adaptive/Breakpoint.ts"

// A compact window, changed by `patch`.
const windowWith = (patch: Partial<WindowInfo>): WindowInfo => ({ ...compactWindow, ...patch })

describe("Breakpoint", () => {
  it("the five breakpoints start at 0, 600, 840, 1200 and 1600dp", () => {
    assert.deepStrictEqual(
      breakpoints.map((breakpoint) => breakpointMinWidth[breakpoint]),
      [0, 600, 840, 1200, 1600]
    )
    const at: ReadonlyArray<readonly [number, Breakpoint]> = [
      [0, "compact"],
      [599, "compact"],
      [599.5, "compact"],
      [600, "medium"],
      [839, "medium"],
      [840, "expanded"],
      [1199, "expanded"],
      [1200, "large"],
      [1599, "large"],
      [1600, "extraLarge"],
      [3840, "extraLarge"]
    ]
    for (const [width, breakpoint] of at) assert.strictEqual(breakpointOf(width), breakpoint, `${width}dp`)
  })

  it("isAtLeast orders the breakpoints", () => {
    assert.isTrue(isAtLeast("expanded", "medium"))
    assert.isTrue(isAtLeast("medium", "medium"))
    assert.isFalse(isAtLeast("compact", "medium"))
  })

  it("margins are 16dp compact and 24dp from medium; the spacer is 24dp; fixed panes 360 then 412dp", () => {
    assert.deepStrictEqual(breakpoints.map(windowMargin), [16, 24, 24, 24, 24])
    assert.strictEqual(paneSpacer, 24)
    assert.deepStrictEqual(breakpoints.map(fixedPaneWidth), [360, 360, 360, 412, 412])
  })

  it("one pane up to medium, two from expanded and three in extra-large; medium takes two when split", () => {
    assert.deepStrictEqual(
      breakpoints.map((breakpoint) => panesAt(breakpoint)),
      [1, 1, 2, 2, 3]
    )
    assert.deepStrictEqual(
      breakpoints.map((breakpoint) => panesAt(breakpoint, "split")),
      [1, 2, 2, 2, 3]
    )
  })

  it("the three height classes start at 0, 480 and 900dp, each with one media query", () => {
    assert.deepStrictEqual(
      heightBreakpoints.map((height) => heightBreakpointMinHeight[height]),
      [0, 480, 900]
    )
    const at = [
      [479, "compact"],
      [480, "medium"],
      [899, "medium"],
      [900, "expanded"]
    ] as const
    for (const [height, expected] of at) assert.strictEqual(heightBreakpointOf(height), expected, `${height}dp`)
    assert.deepStrictEqual(heightBreakpoints.map(heightMediaQuery), [
      "(height < 480px)",
      "(480px <= height < 900px)",
      "(height >= 900px)"
    ])
  })

  it("two segments side by side are a vertical hinge; stacked and folded, the tabletop posture", () => {
    const bounds = { left: 100, top: 0, width: 900, height: 800 }
    const book = postureOf(
      [
        { left: 0, top: 0, width: 500, height: 800 },
        { left: 520, top: 0, width: 480, height: 800 }
      ],
      true,
      bounds
    )
    assert.deepStrictEqual(book, {
      tabletop: false,
      hinges: [{ offset: 400, thickness: 20, vertical: true, separating: true, occluding: true, flat: false }]
    })
    // Right to left, the hinge is measured from the element's right edge.
    assert.strictEqual(
      postureOf(
        [
          { left: 0, top: 0, width: 500, height: 800 },
          { left: 520, top: 0, width: 480, height: 800 }
        ],
        true,
        bounds,
        true
      ).hinges[0]?.offset,
      480
    )
    const stacked = [
      { left: 0, top: 0, width: 1000, height: 400 },
      { left: 0, top: 400, width: 1000, height: 400 }
    ]
    assert.isTrue(postureOf(stacked, true, bounds).tabletop)
    assert.isFalse(postureOf(stacked, false, bounds).tabletop)
    // Without the Device Posture API, a display split into stacked segments is taken as folded.
    assert.isTrue(postureOf(stacked, undefined, bounds).tabletop)
    // A hinge outside the element does not divide it.
    assert.deepStrictEqual(
      postureOf(
        [
          { left: 0, top: 0, width: 50, height: 800 },
          { left: 50, top: 0, width: 950, height: 800 }
        ],
        false,
        bounds
      ).hinges,
      []
    )
    assert.deepStrictEqual(postureOf([{ left: 0, top: 0, width: 1000, height: 800 }], undefined, bounds), {
      tabletop: false,
      hinges: []
    })
  })

  it("the pane scaffold directive is Compose's calculatePaneScaffoldDirective, with the site's three panes", () => {
    const across = breakpoints.map(
      (breakpoint) => paneScaffoldDirective(windowWith({ breakpoint })).maxHorizontalPartitions
    )
    assert.deepStrictEqual(across, [1, 1, 2, 2, 3])
    const expanded = paneScaffoldDirective(windowWith({ breakpoint: "expanded", height: "medium" }))
    assert.deepStrictEqual(
      [expanded.horizontalPartitionSpacerSize, expanded.maxVerticalPartitions, expanded.defaultPanePreferredWidth],
      [24, 1, 360]
    )
    assert.strictEqual(paneScaffoldDirective(windowWith({ breakpoint: "large" })).defaultPanePreferredWidth, 412)
    assert.strictEqual(paneScaffoldDirective(windowWith({ breakpoint: "medium" })).defaultPanePreferredHeight, 420)
    // Two panes down: one across in a tall window, or the tabletop posture.
    assert.strictEqual(
      paneScaffoldDirective(windowWith({ breakpoint: "medium", height: "expanded" })).maxVerticalPartitions,
      2
    )
    assert.strictEqual(
      paneScaffoldDirective(windowWith({ breakpoint: "expanded", height: "expanded" })).maxVerticalPartitions,
      1
    )
    const tabletop = windowWith({ breakpoint: "expanded", posture: { tabletop: true, hinges: [] } })
    assert.strictEqual(paneScaffoldDirective(tabletop).maxVerticalPartitions, 2)
    // Medium split: two across, one down out of the tabletop posture.
    const split = paneScaffoldDirective(windowWith({ breakpoint: "medium", height: "expanded" }), { medium: "split" })
    assert.deepStrictEqual([split.maxHorizontalPartitions, split.maxVerticalPartitions], [2, 1])
    // HingePolicy: separating vertical hinges by default.
    const hinge = { offset: 400, thickness: 0, vertical: true, separating: true, occluding: false, flat: false }
    const folded = windowWith({ breakpoint: "expanded", posture: { tabletop: false, hinges: [hinge] } })
    assert.strictEqual(paneScaffoldDirective(folded).excludedBounds.length, 1)
    assert.strictEqual(paneScaffoldDirective(folded, { hingePolicy: "avoidOccluding" }).excludedBounds.length, 0)
    assert.strictEqual(paneScaffoldDirective(folded, { hingePolicy: "neverAvoid" }).excludedBounds.length, 0)
  })

  it("one media query per breakpoint, covering every width once", () => {
    assert.deepStrictEqual(breakpoints.map(mediaQuery), [
      "(width < 600px)",
      "(600px <= width < 840px)",
      "(840px <= width < 1200px)",
      "(1200px <= width < 1600px)",
      "(width >= 1600px)"
    ])
  })

  // The stylesheets decide the first paint and `Adaptive` the rest: they must
  // switch at the same widths and heights, or a window between two would be
  // drawn twice.
  it("every adaptive stylesheet switches at a breakpoint or height class and nowhere else", () => {
    const root = new URL("../../src/adaptive/", import.meta.url).pathname
    const files = (dir: string): ReadonlyArray<string> =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? files(path) : path.endsWith(".css") ? [path] : []
      })
    const widths = new Set([
      ...breakpoints.map((breakpoint) => `${breakpointMinWidth[breakpoint]}px`),
      ...heightBreakpoints.map((height) => `${heightBreakpointMinHeight[height]}px`)
    ])
    const queries = files(root).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/@media ([^{]+)\{/g)].map((match) => [file, match[1]!.trim()] as const)
    )
    assert.isAbove(queries.length, 0)
    for (const [file, query] of queries) {
      for (const width of query.match(/[\d.]+px/g) ?? []) {
        assert.isTrue(widths.has(width), `${file}: ${query} switches at ${width}`)
      }
      for (const range of query.split(",").map((text) => text.trim())) {
        if (range === "(forced-colors: active)") continue
        assert.isTrue(
          breakpoints.some(
            (breakpoint) =>
              range === mediaQuery(breakpoint) ||
              range === `(width >= ${breakpointMinWidth[breakpoint]}px)` ||
              range === `(width < ${breakpointMinWidth[breakpoint]}px)`
          ) ||
            heightBreakpoints.some(
              (height) =>
                range === heightMediaQuery(height) ||
                range === `(height >= ${heightBreakpointMinHeight[height]}px)` ||
                range === `(height < ${heightBreakpointMinHeight[height]}px)`
            ),
          `${file}: ${range} is a breakpoint's or height class's range`
        )
      }
    }
  })
})

const Shows = Html.component({ name: "Shows", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Adaptive(h, {
      view: (adaptive) => h.output(`breakpoint: ${adaptive.breakpoint}, height: ${adaptive.window.height}`)
    })
})

layer(Layer.merge(TestHost.layer(), TestMediaQueries.layer), { buildPerTest: true })("Adaptive", (hosted) => {
  hosted.effect("is compact until a media query matches", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Shows, {})
      yield* play.expect(Locator.text("breakpoint: compact, height: compact")).toExist()
    })
  )

  hosted.effect("follows the window from its first match and through every change", () =>
    Effect.gen(function* () {
      yield* TestMediaQueries.set(mediaQuery("large"), true)
      yield* TestMediaQueries.set(heightMediaQuery("medium"), true)
      const play = yield* HtmlPlay.make(Shows, {})
      yield* play.expect(Locator.text("breakpoint: large, height: medium")).toExist()
      for (const [from, to] of [
        ["large", "medium"],
        ["medium", "extraLarge"],
        ["extraLarge", "compact"]
      ] as const) {
        yield* TestMediaQueries.set(mediaQuery(from), false)
        yield* TestMediaQueries.set(mediaQuery(to), true)
        yield* TestHost.settle
        yield* play.expect(Locator.text(`breakpoint: ${to}, height: medium`)).toExist()
      }
      yield* TestMediaQueries.set(heightMediaQuery("medium"), false)
      yield* TestMediaQueries.set(heightMediaQuery("compact"), true)
      yield* TestHost.settle
      yield* play.expect(Locator.text("breakpoint: compact, height: compact")).toExist()
    })
  )
})
