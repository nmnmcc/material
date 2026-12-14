/**
 * Window size classes: the five widths and three heights Material layouts
 * adapt at, the posture of a foldable, and the headless `Adaptive` component
 * that follows them.
 *
 * @see https://m3.material.io/foundations/layout/breakpoints
 * @see https://m3.material.io/foundations/layout/canonical-examples/list-detail
 *
 * **Anatomy** `Adaptive` draws nothing: its parts are `window` (the
 * breakpoint, height and posture), `breakpoint`, for the caller's closure, and
 * `root`, for the element the closure draws, which reads the window before the
 * first paint.
 *
 * **Behaviour** Widths are the site's breakpoints: compact under 600dp,
 * medium 600–839dp, expanded 840–1199dp, large 1200–1599dp and extra-large
 * from 1600dp (1dp is one CSS pixel). Heights are the window size classes the
 * breakpoints page links, "to adjust the layout when available vertical space
 * is unusually small or large": compact under 480dp, medium 480–899dp and
 * expanded from 900dp, with Compose's `WindowSizeClass` bounds.
 *
 * The posture is Compose's `Posture`, read from the Viewport Segments and
 * Device Posture APIs: two segments side by side are a vertical hinge (book
 * posture), two stacked ones a horizontal hinge, and a horizontal hinge that
 * is folded is the tabletop posture. A segment boundary separates the window,
 * and occludes it where the segments leave a gap. Where an engine reports one
 * segment or none, the window is flat with no hinge, which is what it is to
 * every layout there.
 *
 * `Adaptive` listens to one media query per breakpoint and height class, so it
 * changes exactly when a stylesheet using the same queries does. `root` reads
 * the window when its element is committed, so the first frame a browser
 * paints is already right, and then follows its posture; before that, on the
 * server and in tests without media queries, it reports a compact window with
 * no hinge.
 *
 * `paneScaffoldDirective` is Compose's `calculatePaneScaffoldDirective`: how
 * many panes fit across and down, their spacers and default sizes, and the
 * hinges a layout keeps clear of.
 *
 * **Accessibility** None of its own: it decides what is drawn, not how.
 *
 * **Deviations** The site gives three panes to extra-large windows; Compose's
 * directive gives them from large windows, and the site is followed.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { Adaptive, isAtLeast } from "@nmnmcc/material/adaptive/Breakpoint"
 *
 * export const Greeting = Html.component({ name: "Greeting", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     Adaptive(h, {
 *       view: (adaptive) =>
 *         adaptive
 *           .root(h.p)
 *           .children(
 *             adaptive.window.posture.tabletop
 *               ? "Half open: controls below the fold."
 *               : isAtLeast(adaptive.breakpoint, "expanded")
 *                 ? "Two panes fit here."
 *                 : "One pane at a time."
 *           )
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

// ---------- Breakpoints ----------

/**
 * The five breakpoints, narrowest first.
 *
 * @category schemas
 * @since 0.4.0
 */
export const Breakpoint = Schema.Literals(["compact", "medium", "expanded", "large", "extraLarge"])

/**
 * A window's breakpoint (previously window size class).
 *
 * @category models
 * @since 0.4.0
 */
export type Breakpoint = typeof Breakpoint.Type

/**
 * Every breakpoint, narrowest first.
 *
 * @category utils
 * @since 0.4.0
 */
export const breakpoints: ReadonlyArray<Breakpoint> = Breakpoint.literals

/**
 * The narrowest window width of each breakpoint, in dp (CSS pixels).
 *
 * @category tokens
 * @since 0.4.0
 */
export const breakpointMinWidth: { readonly [B in Breakpoint]: number } = {
  compact: 0,
  medium: 600,
  expanded: 840,
  large: 1200,
  extraLarge: 1600
}

/**
 * The breakpoint of a window `width` wide, in dp.
 *
 * @category utils
 * @since 0.4.0
 */
export const breakpointOf = (width: number): Breakpoint => {
  let found: Breakpoint = "compact"
  for (const breakpoint of breakpoints) if (width >= breakpointMinWidth[breakpoint]) found = breakpoint
  return found
}

/**
 * Whether `breakpoint` is `min` or wider.
 *
 * @category utils
 * @since 0.4.0
 */
export const isAtLeast = (breakpoint: Breakpoint, min: Breakpoint): boolean =>
  breakpointMinWidth[breakpoint] >= breakpointMinWidth[min]

/**
 * The media query that matches a window of `breakpoint` alone. Stylesheets of
 * this subpath use the same ranges, so CSS and `Adaptive` always agree.
 *
 * @category utils
 * @since 0.4.0
 */
export const mediaQuery = (breakpoint: Breakpoint): string => {
  const index = breakpoints.indexOf(breakpoint)
  const next = breakpoints[index + 1]
  const min = breakpointMinWidth[breakpoint]
  if (next === undefined) return `(width >= ${min}px)`
  const max = breakpointMinWidth[next]
  return min === 0 ? `(width < ${max}px)` : `(${min}px <= width < ${max}px)`
}

// ---------- Spacing ----------

/**
 * The leading and trailing window margin: 16dp in compact windows, 24dp from
 * medium up.
 *
 * @category tokens
 * @since 0.4.0
 */
export const windowMargin = (breakpoint: Breakpoint): number => (breakpoint === "compact" ? 16 : 24)

/**
 * The spacer between two panes, 24dp at every breakpoint that shows two.
 *
 * @category tokens
 * @since 0.4.0
 */
export const paneSpacer = 24

/**
 * The default width of the fixed pane of a fixed-and-flexible layout: 360dp
 * up to expanded windows, 412dp in large and extra-large ones.
 *
 * @category tokens
 * @since 0.4.0
 */
export const fixedPaneWidth = (breakpoint: Breakpoint): number => (isAtLeast(breakpoint, "large") ? 412 : 360)

/**
 * How a layout divides medium windows: one pane, as recommended, or two
 * flexible panes of 50% each (`"split"`), for content of low density such as
 * settings. The navigation follows the choice: a collapsed rail beside one
 * pane, a navigation bar under two, so they keep the full width. Give the
 * same value to the navigation suite and to the pane scaffold inside it.
 *
 * @category schemas
 * @since 0.4.0
 */
export const MediumPanes = Schema.Literals(["single", "split"])

/**
 * The pane layout of medium windows.
 *
 * @category models
 * @since 0.4.0
 */
export type MediumPanes = typeof MediumPanes.Type

/**
 * The panes that fit across a window at `breakpoint`: one up to medium (two
 * there with `medium: "split"`), two in expanded and large windows, and three
 * in extra-large ones, where "a standard side sheet" can be the third, as the
 * breakpoints and scaffold pages give them.
 *
 * @category utils
 * @since 0.4.0
 */
export const panesAt = (breakpoint: Breakpoint, medium: MediumPanes = "single"): 1 | 2 | 3 =>
  breakpoint === "extraLarge"
    ? 3
    : isAtLeast(breakpoint, "expanded") || (breakpoint === "medium" && medium === "split")
      ? 2
      : 1

// ---------- Heights ----------

/**
 * The three window height classes, shortest first.
 *
 * @category schemas
 * @since 0.4.0
 */
export const HeightBreakpoint = Schema.Literals(["compact", "medium", "expanded"])

/**
 * A window's height class.
 *
 * @category models
 * @since 0.4.0
 */
export type HeightBreakpoint = typeof HeightBreakpoint.Type

/**
 * Every height class, shortest first.
 *
 * @category utils
 * @since 0.4.0
 */
export const heightBreakpoints: ReadonlyArray<HeightBreakpoint> = HeightBreakpoint.literals

/**
 * The shortest window height of each height class, in dp: Compose's
 * `HEIGHT_DP_MEDIUM_LOWER_BOUND` (480) and `HEIGHT_DP_EXPANDED_LOWER_BOUND`
 * (900).
 *
 * @category tokens
 * @since 0.4.0
 */
export const heightBreakpointMinHeight: { readonly [B in HeightBreakpoint]: number } = {
  compact: 0,
  medium: 480,
  expanded: 900
}

/**
 * The height class of a window `height` tall, in dp.
 *
 * @category utils
 * @since 0.4.0
 */
export const heightBreakpointOf = (height: number): HeightBreakpoint => {
  let found: HeightBreakpoint = "compact"
  for (const breakpoint of heightBreakpoints) if (height >= heightBreakpointMinHeight[breakpoint]) found = breakpoint
  return found
}

/**
 * The media query that matches a window of the `breakpoint` height class alone.
 *
 * @category utils
 * @since 0.4.0
 */
export const heightMediaQuery = (breakpoint: HeightBreakpoint): string => {
  const index = heightBreakpoints.indexOf(breakpoint)
  const next = heightBreakpoints[index + 1]
  const min = heightBreakpointMinHeight[breakpoint]
  if (next === undefined) return `(height >= ${min}px)`
  const max = heightBreakpointMinHeight[next]
  return min === 0 ? `(height < ${max}px)` : `(${min}px <= height < ${max}px)`
}

// ---------- Posture ----------

/**
 * A hinge, or the fold of a foldable display, as Compose's `HingeInfo`. Its
 * place is in the coordinates of the element that read it: `offset` is the
 * distance from the element's inline-start edge to a vertical hinge, or from
 * its top edge to a horizontal one, and `thickness` how much of the element it
 * covers.
 *
 * - `vertical`: the hinge separates start and end (book posture).
 * - `separating`: it makes two logical display areas.
 * - `occluding`: it hides part of the display.
 * - `flat`: the device is open flat.
 *
 * @category schemas
 * @since 0.4.0
 */
export const Hinge = Schema.Struct({
  offset: Schema.Finite,
  thickness: Schema.Finite,
  vertical: Schema.Boolean,
  separating: Schema.Boolean,
  occluding: Schema.Boolean,
  flat: Schema.Boolean
})

/**
 * A hinge across an element.
 *
 * @category models
 * @since 0.4.0
 */
export type Hinge = typeof Hinge.Type

/**
 * A window's posture, as Compose's `Posture`: `tabletop` when a horizontal
 * hinge is half open, and the hinges that cross the element that read it.
 *
 * @category schemas
 * @since 0.4.0
 */
export const Posture = Schema.Struct({
  tabletop: Schema.Boolean,
  hinges: Schema.Array(Hinge)
})

/**
 * A window's posture.
 *
 * @category models
 * @since 0.4.0
 */
export type Posture = typeof Posture.Type

/**
 * The posture of a window with one flat display.
 *
 * @category utils
 * @since 0.4.0
 */
export const flatPosture: Posture = { tabletop: false, hinges: [] }

/**
 * A rectangle in window coordinates, such as a viewport segment.
 *
 * @category models
 * @since 0.4.0
 */
export interface WindowRect {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

/**
 * The posture that viewport `segments` and the device posture describe, with
 * the hinges that cross `bounds` (an element's box in window coordinates) in
 * its own coordinates; `rtl` measures vertical hinges from the right.
 * `folded` is `undefined` where the Device Posture API is missing: a display
 * split into stacked segments is then taken as folded, since a flat one
 * reports a single segment.
 *
 * @category utils
 * @since 0.4.0
 */
export const postureOf = (
  segments: ReadonlyArray<WindowRect>,
  folded: boolean | undefined,
  bounds: WindowRect,
  rtl = false
): Posture => {
  const hinges: Array<Hinge> = []
  let tabletop = false
  for (let index = 1; index < segments.length; index++) {
    const before = segments[index - 1]
    const after = segments[index]
    if (before === undefined || after === undefined) continue
    const vertical = after.left >= before.left + before.width - 0.5 && Math.abs(after.top - before.top) < 0.5
    const start = vertical ? before.left + before.width : before.top + before.height
    const thickness = Math.max(0, (vertical ? after.left : after.top) - start)
    if (!vertical) tabletop ||= folded !== false
    const local = vertical ? start - bounds.left : start - bounds.top
    const size = vertical ? bounds.width : bounds.height
    // Only a hinge inside the element divides it.
    if (local <= 0 || local + thickness >= size) continue
    hinges.push({
      offset: vertical && rtl ? size - local - thickness : local,
      thickness,
      vertical,
      separating: true,
      occluding: thickness > 0,
      flat: folded !== true
    })
  }
  return { tabletop, hinges }
}

// ---------- Window ----------

/**
 * What a layout adapts to, as Compose's `WindowAdaptiveInfo`: the window's
 * breakpoint, its height class and its posture.
 *
 * @category schemas
 * @since 0.4.0
 */
export const WindowInfo = Schema.Struct({
  breakpoint: Breakpoint,
  height: HeightBreakpoint,
  posture: Posture
})

/**
 * The window a layout adapts to.
 *
 * @category models
 * @since 0.4.0
 */
export type WindowInfo = typeof WindowInfo.Type

/**
 * A compact window of compact height with no hinge: what a layout assumes
 * before it has read the window.
 *
 * @category utils
 * @since 0.4.0
 */
export const compactWindow: WindowInfo = { breakpoint: "compact", height: "compact", posture: flatPosture }

/**
 * How a layout treats hinges, as Compose's `HingePolicy`: keep clear of every
 * hinge, of separating ones (the default), of occluding ones, or of none.
 *
 * @category schemas
 * @since 0.4.0
 */
export const HingePolicy = Schema.Literals(["alwaysAvoid", "avoidSeparating", "avoidOccluding", "neverAvoid"])

/**
 * Which hinges a layout keeps clear of.
 *
 * @category models
 * @since 0.4.0
 */
export type HingePolicy = typeof HingePolicy.Type

/**
 * How a pane scaffold is arranged, as Compose's `PaneScaffoldDirective`: the
 * panes that fit across and down, the spacers between them, the default
 * width of a fixed pane and height of a reflowed one, and the vertical hinges
 * to keep clear of (`excludedBounds`).
 *
 * @category models
 * @since 0.4.0
 */
export interface PaneScaffoldDirective {
  readonly maxHorizontalPartitions: 1 | 2 | 3
  readonly horizontalPartitionSpacerSize: number
  readonly maxVerticalPartitions: 1 | 2
  readonly verticalPartitionSpacerSize: number
  readonly defaultPanePreferredWidth: number
  readonly defaultPanePreferredHeight: number
  readonly excludedBounds: ReadonlyArray<Hinge>
}

const avoids = (policy: HingePolicy, hinge: Hinge) =>
  policy === "alwaysAvoid" ||
  (policy === "avoidSeparating" && hinge.separating) ||
  (policy === "avoidOccluding" && hinge.occluding)

/**
 * The directive for `window`, as Compose's `calculatePaneScaffoldDirective`:
 * panes across as `panesAt` gives them, 24dp apart; two panes down in the
 * tabletop posture, or with one pane across in a window of expanded height;
 * fixed panes of `fixedPaneWidth`, reflowed panes 420dp tall. With
 * `medium: "split"`, medium windows take two panes across and, out of the
 * tabletop posture, one down, as Compose's
 * `calculatePaneScaffoldDirectiveWithTwoPanesOnMediumWidth`.
 *
 * @category utils
 * @since 0.4.0
 */
export const paneScaffoldDirective = (
  window: WindowInfo,
  options: { readonly medium?: MediumPanes | undefined; readonly hingePolicy?: HingePolicy | undefined } = {}
): PaneScaffoldDirective => {
  const across = panesAt(window.breakpoint, options.medium)
  const down = window.posture.tabletop || (across === 1 && window.height === "expanded") ? 2 : 1
  const policy = options.hingePolicy ?? "avoidSeparating"
  return {
    maxHorizontalPartitions: across,
    horizontalPartitionSpacerSize: across === 1 ? 0 : paneSpacer,
    maxVerticalPartitions: down,
    verticalPartitionSpacerSize: down === 1 ? 0 : paneSpacer,
    defaultPanePreferredWidth: fixedPaneWidth(window.breakpoint),
    defaultPanePreferredHeight: 420,
    excludedBounds: window.posture.hinges.filter((hinge) => hinge.vertical && avoids(policy, hinge))
  }
}

// ---------- Following the window ----------

/**
 * Subscriptions that send `handler(breakpoint)` with the window's breakpoint
 * when they start and each time it changes.
 *
 * @category utils
 * @since 0.4.0
 */
export const onBreakpoint = <M>(handler: (breakpoint: Breakpoint) => M) =>
  breakpoints.map((breakpoint) =>
    HtmlSubscription.onMediaQuery(mediaQuery(breakpoint), (matches) => (matches ? handler(breakpoint) : undefined))
  )

/**
 * Subscriptions that send `handler(height)` with the window's height class
 * when they start and each time it changes.
 *
 * @category utils
 * @since 0.4.0
 */
export const onHeightBreakpoint = <M>(handler: (height: HeightBreakpoint) => M) =>
  heightBreakpoints.map((height) =>
    HtmlSubscription.onMediaQuery(heightMediaQuery(height), (matches) => (matches ? handler(height) : undefined))
  )

// The posture media features change when a device folds, unfolds or turns.
const postureQueries = [
  "(horizontal-viewport-segments: 2)",
  "(vertical-viewport-segments: 2)",
  "(device-posture: folded)"
]

const isElement = (node: unknown): node is Element =>
  typeof node === "object" && node !== null && "getBoundingClientRect" in node && "ownerDocument" in node

const isRect = (value: unknown): value is DOMRectReadOnly =>
  typeof value === "object" &&
  value !== null &&
  "left" in value &&
  "top" in value &&
  "width" in value &&
  "height" in value &&
  typeof value.left === "number"

// `window.viewport.segments`, where the Viewport Segments API is.
const segmentsOf = (view: Window): ReadonlyArray<WindowRect> => {
  const viewport: unknown = "viewport" in view ? view.viewport : undefined
  const segments: unknown =
    typeof viewport === "object" && viewport !== null && "segments" in viewport ? viewport.segments : undefined
  return Array.isArray(segments) ? segments.filter(isRect) : []
}

// `navigator.devicePosture`, where the Device Posture API is.
const devicePostureOf = (view: Window): (EventTarget & { readonly type: unknown }) | undefined => {
  const posture: unknown = "devicePosture" in view.navigator ? view.navigator.devicePosture : undefined
  return posture instanceof EventTarget && "type" in posture ? posture : undefined
}

const readWindow = (element: Element, view: Window): WindowInfo => {
  const devicePosture = devicePostureOf(view)
  const folded = devicePosture === undefined ? undefined : devicePosture.type === "folded"
  const box = element.getBoundingClientRect()
  return {
    breakpoint: breakpoints.find((breakpoint) => view.matchMedia(mediaQuery(breakpoint)).matches) ?? "compact",
    height: heightBreakpoints.find((height) => view.matchMedia(heightMediaQuery(height)).matches) ?? "compact",
    posture: postureOf(
      segmentsOf(view),
      folded,
      { left: box.left, top: box.top, width: box.width, height: box.height },
      view.getComputedStyle(element).direction === "rtl"
    )
  }
}

/**
 * Reads the window when its element is committed, before the browser paints
 * it, and again each time the breakpoint, the height class or the posture
 * changes, or the element resizes over a hinge. The hinges are given in the
 * element's coordinates. It only measures: it reads the same media queries as
 * the stylesheets, and the Viewport Segments and Device Posture APIs.
 *
 * @category mounts
 * @since 0.4.0
 */
export const ReadWindow = Mount.makeStream("ReadWindow", {}, (node: unknown) =>
  Stream.callback<WindowInfo>(
    Effect.fnUntraced(function* (queue) {
      if (!isElement(node)) return
      const view = node.ownerDocument.defaultView
      if (view === null || typeof view.matchMedia !== "function") return
      let last = ""
      const read = () => {
        const info = readWindow(node, view)
        const key = JSON.stringify(info)
        if (key === last) return
        last = key
        Queue.offerUnsafe(queue, info)
      }
      read()
      const queries = [
        ...breakpoints.map(mediaQuery),
        ...heightBreakpoints.map(heightMediaQuery),
        ...postureQueries
      ].map((query) => view.matchMedia(query))
      const devicePosture = devicePostureOf(view)
      // A hinge's place in the element moves when the element resizes.
      const resize = typeof view.ResizeObserver === "function" ? new view.ResizeObserver(read) : undefined
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          for (const query of queries) query.addEventListener("change", read)
          devicePosture?.addEventListener("change", read)
          resize?.observe(node)
        }),
        () =>
          Effect.sync(() => {
            for (const query of queries) query.removeEventListener("change", read)
            devicePosture?.removeEventListener("change", read)
            resize?.disconnect()
          })
      )
    })
  )
)

/**
 * What `Adaptive` hears: the window entered a breakpoint or height class, or
 * was read whole.
 *
 * @category events
 * @since 0.4.0
 */
export const AdaptiveMessage = UiSchema.TaggedEnum({
  ChangedBreakpoint: { breakpoint: Breakpoint },
  ChangedHeight: { height: HeightBreakpoint },
  ReadWindow: { window: WindowInfo }
})

/**
 * One message of `Adaptive`.
 *
 * @category events
 * @since 0.4.0
 */
export type AdaptiveMessage = typeof AdaptiveMessage.Type

/**
 * Follows the window and hands it to the caller's `view` as `window`, with
 * its `breakpoint` alone for short tests. Apply `root` to the element the
 * closure draws around what depends on it, so the first frame is already
 * drawn for the window and hinges are measured across it; without it, the
 * breakpoint and height arrive with the first media query event and the
 * posture stays flat. Every adaptive wrapper of this subpath is built on the
 * same reading.
 *
 * @category components
 * @since 0.4.0
 */
export const Adaptive = Html.component({
  name: "Adaptive",
  model: WindowInfo,
  message: AdaptiveMessage
}).make({
  init: (): WindowInfo => compactWindow,
  update: {
    ChangedBreakpoint: ($, { breakpoint }) => $.evolve({ breakpoint }),
    ChangedHeight: ($, { height }) => $.evolve({ height }),
    ReadWindow: (_, { window }) => window
  },
  subscriptions: () => [
    ...onBreakpoint((breakpoint) => AdaptiveMessage.ChangedBreakpoint({ breakpoint })),
    ...onHeightBreakpoint((height) => AdaptiveMessage.ChangedHeight({ height }))
  ],
  parts: (p, window) => ({
    window,
    breakpoint: window.breakpoint,
    root: p.part((b) => b.onMount(ReadWindow().pipe(Mount.map((read) => AdaptiveMessage.ReadWindow({ window: read })))))
  })
})
