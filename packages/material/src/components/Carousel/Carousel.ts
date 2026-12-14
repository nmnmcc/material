/**
 * Carousel: a scrolling set of items that change size as they move, in the
 * multi-browse, uncontained, multi-aspect, hero, center-aligned hero and
 * full-screen layouts.
 *
 * @see https://m3.material.io/components/carousel/specs
 *
 * **Anatomy** A region holding a scrolling viewport and one slide per item:
 * a mask with 28dp corners whose content keeps the large item's size and
 * stays centred, so it moves more slowly than the mask (the parallax). Small
 * items are 40–56dp; items are 8dp apart (full-screen 16dp) inside 16dp and
 * 8dp padding (full-screen none). Full-screen carousels scroll vertically.
 *
 * **Behaviour** The headless `CarouselBase` owns the measured size, the
 * scroll position and the reduced-motion preference; sizes come from the
 * keyline arrangement of Compose's carousel. Multi-browse, hero and
 * full-screen layouts snap; uncontained ones scroll freely. Under reduced
 * motion every item keeps the large size, unmasked. An item with `onPress`
 * reports its activation. Pressed, by pointer or by Enter and Space, it
 * changes shape slightly: it grows 10dp along the scroll axis, half from the
 * visible neighbour on each side (all of it from a single one), on the fast
 * spatial spring, and keeps its corners and its cross-axis size; the press lasts
 * until the spring is nine tenths of the way, so a quick tap is seen too. A
 * `disabled` item shows its container and content at 38% and is never
 * focused, pressed or activated.
 *
 * **Accessibility** A region with `aria-roledescription="carousel"`; each
 * item a group with `aria-roledescription="slide"` named with its position.
 * Tab reaches the first item, then Tab and the arrow keys of the scroll axis
 * move between items, Home and End to the ends; Enter and Space activate. In
 * a horizontal carousel Up and Down leave it: Down for the next focusable
 * element after it (such as its Show all button), Up for the one before it.
 * A disabled item has `aria-disabled="true"` and is skipped by Tab and the
 * arrow keys. On a vertically scrolling page, put a Show all button below a
 * horizontal carousel, or an arrow icon button by its header, that opens every
 * item on a page of its own, as the example does.
 *
 * **Deviations** The site gives no value for the press's shape change; its
 * touch and cursor videos (accessibility, Interaction & style) show the
 * pressed item 10dp wider with the same corners and height, its neighbours
 * giving way, and Compose's carousel has no pressed state, so the videos'
 * change is what is drawn. The site's Up and Down say nothing of a carousel
 * that scrolls vertically, where they move between items as the site's
 * "Arrows" do.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Button } from "@nmnmcc/material/Button"
 * import { Carousel } from "@nmnmcc/material/Carousel"
 *
 * const places = ["Lake", "Forest", "Desert"]
 *
 * const PlacesMessage = UiSchema.TaggedEnum({ ClickedShowAll: {} })
 *
 * // On a vertically scrolling page, a Show all button 4dp below the carousel
 * // opens every item on a page of its own; Down reaches it from any item.
 * export const Places = Html.component({
 *   name: "Places",
 *   model: Schema.Struct({ showingAll: Schema.Boolean }),
 *   message: PlacesMessage
 * }).make({
 *   init: () => ({ showingAll: false }),
 *   update: { ClickedShowAll: ($) => $.evolve({ showingAll: () => true }) },
 *   view: (h) =>
 *     h.div.style({ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px" }).children(
 *       Carousel(h, {
 *         label: "Places",
 *         layout: "multiBrowse",
 *         items: places.map((place) => ({
 *           key: place,
 *           label: place,
 *           children: [h.img.attrs({ src: `/photos/${place}.jpg`, alt: "" })]
 *         }))
 *       }),
 *       Button(h, { label: "Show all", color: "text", onPress: PlacesMessage.ClickedShowAll() })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Clock, Duration, Effect, Option, Predicate, Queue, Schema, Stream } from "effect"
import { Command, Component, Mount, Renderer, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"
import * as Motion from "../../Motion.ts"
import { Ripple } from "../../Ripple.ts"
import { ListNavigation } from "effect/ui/kit"

// ---------------------------------------------------------------------------
// Layouts
// ---------------------------------------------------------------------------

/**
 * The carousel layouts.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CarouselLayout = Schema.Literals([
  "multiBrowse",
  "uncontained",
  "multiAspect",
  "hero",
  "centeredHero",
  "fullScreen"
])

/**
 * One of the six carousel layouts.
 *
 * @category models
 * @since 0.1.0
 */
export type CarouselLayout = typeof CarouselLayout.Type

/**
 * The axis a carousel scrolls along: full-screen carousels scroll
 * vertically, one edge-to-edge item at a time; the others horizontally.
 *
 * @category utils
 * @since 0.1.0
 */
export const carouselOrientation = (layout: CarouselLayout): "horizontal" | "vertical" =>
  layout === "fullScreen" ? "vertical" : "horizontal"

const GAP = 8
const PADDING = 16
const SMALL_MIN = 40
const SMALL_MAX = 56
// Compose's carousel strategies, where the site gives no numbers.
const MEDIUM_FLEX = 0.1
const MEDIUM_LARGE_THRESHOLD = 0.85

// ---------------------------------------------------------------------------
// Arrangements (Compose's Arrangement; sizes include the gap)
// ---------------------------------------------------------------------------

interface Arrangement {
  readonly smallSize: number
  readonly smallCount: number
  readonly mediumSize: number
  readonly mediumCount: number
  readonly largeSize: number
  readonly largeCount: number
  readonly cost: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const lerp = (from: number, to: number, t: number) => from + (to - from) * t

const arrangement = (
  priority: number,
  space: number,
  targetSmall: number,
  minSmall: number,
  maxSmall: number,
  smallCount: number,
  targetMedium: number,
  mediumCount: number,
  targetLarge: number,
  largeCount: number
): Arrangement => {
  let smallSize = clamp(targetSmall, minSmall, maxSmall)
  let mediumSize = targetMedium
  let largeSize = targetLarge
  // Fit the space by resizing the small items within their range.
  const delta = space - (largeSize * largeCount + mediumSize * mediumCount + smallSize * smallCount)
  if (smallCount > 0 && delta > 0) smallSize += Math.min(delta / smallCount, maxSmall - smallSize)
  else if (smallCount > 0 && delta < 0) smallSize += Math.max(delta / smallCount, minSmall - smallSize)
  smallSize = smallCount > 0 ? smallSize : 0
  // Medium is the mean of large and small; solve for large.
  largeSize = (space - (smallCount + mediumCount / 2) * smallSize) / (largeCount + mediumCount / 2)
  mediumSize = (largeSize + smallSize) / 2
  // Medium items flex by up to 10% to bring large closer to its target.
  if (mediumCount > 0 && largeSize !== targetLarge) {
    const adjustment = (targetLarge - largeSize) * largeCount
    const distribute = Math.min(Math.abs(adjustment), mediumSize * MEDIUM_FLEX * mediumCount)
    if (adjustment > 0) {
      mediumSize -= distribute / mediumCount
      largeSize += distribute / largeCount
    } else {
      mediumSize += distribute / mediumCount
      largeSize -= distribute / largeCount
    }
  }
  const valid =
    largeCount > 0 && smallCount > 0 && mediumCount > 0
      ? largeSize > mediumSize && mediumSize > smallSize
      : largeCount > 0 && smallCount > 0
        ? largeSize > smallSize
        : true
  return {
    smallSize,
    smallCount,
    mediumSize,
    mediumCount,
    largeSize,
    largeCount,
    cost: valid ? Math.abs(targetLarge - largeSize) * priority : Number.POSITIVE_INFINITY
  }
}

const lowestCost = (
  space: number,
  targetSmall: number,
  minSmall: number,
  maxSmall: number,
  smallCounts: ReadonlyArray<number>,
  targetMedium: number,
  mediumCounts: ReadonlyArray<number>,
  targetLarge: number,
  largeCounts: ReadonlyArray<number>
): Arrangement => {
  let best: Arrangement | undefined
  let priority = 1
  for (const large of largeCounts) {
    for (const medium of mediumCounts) {
      for (const small of smallCounts) {
        const candidate = arrangement(
          priority,
          space,
          targetSmall,
          minSmall,
          maxSmall,
          small,
          targetMedium,
          medium,
          targetLarge,
          large
        )
        if (best === undefined || candidate.cost < best.cost) {
          best = candidate
          if (best.cost === 0) return best
        }
        priority++
      }
    }
  }
  return best!
}

// ---------------------------------------------------------------------------
// Keyline states (Compose's KeylineList and its start and end steps)
// ---------------------------------------------------------------------------

interface Keyline {
  /** Where the centre of an item laid out at full size would be. */
  readonly loc: number
  /** Where the centre of the masked item is. */
  readonly offset: number
  /** The masked item's size, gap included. */
  readonly size: number
  readonly focal: boolean
  readonly anchor: boolean
}

interface KeylineState {
  readonly keylines: ReadonlyArray<Keyline>
  readonly firstFocal: number
  readonly lastFocal: number
}

interface Entry {
  readonly size: number
  readonly focal: boolean
  readonly anchor: boolean
}

/** Lays entries end to end from `start`; `loc`s step by the large size from the first focal keyline. */
const placeKeylines = (large: number, entries: ReadonlyArray<Entry>, start: number): KeylineState => {
  let x = start
  const offsets = entries.map((entry) => {
    const offset = x + entry.size / 2
    x += entry.size
    return offset
  })
  const firstFocal = entries.findIndex((entry) => entry.focal)
  let lastFocal = firstFocal
  while (lastFocal + 1 < entries.length && entries[lastFocal + 1]!.focal) lastFocal++
  const focalOffset = offsets[firstFocal]!
  return {
    keylines: entries.map((entry, i) => ({
      loc: focalOffset + (i - firstFocal) * large,
      offset: offsets[i]!,
      size: entry.size,
      focal: entry.focal,
      anchor: entry.anchor
    })),
    firstFocal,
    lastFocal
  }
}

const keylineLeft = (state: KeylineState) => state.keylines[0]!.offset - state.keylines[0]!.size / 2

/**
 * Moves the non-focal keyline at `from` to the other side of the focal
 * range, keeping sizes growing towards the focal range, and lays the
 * keylines out again from the same left edge.
 */
const moveKeyline = (large: number, state: KeylineState, from: number): KeylineState => {
  const entries: Array<Entry> = state.keylines.map(({ anchor, focal, size }) => ({ size, focal, anchor }))
  const [moved] = entries.splice(from, 1)
  const firstFocal = entries.findIndex((entry) => entry.focal)
  let lastFocal = firstFocal
  while (lastFocal + 1 < entries.length && entries[lastFocal + 1]!.focal) lastFocal++
  if (from < state.firstFocal) {
    // Into the end group (between the focal range and the tail anchor), largest first.
    let at = lastFocal + 1
    while (at < entries.length - 1 && entries[at]!.size >= moved!.size) at++
    entries.splice(at, 0, moved!)
  } else {
    // Into the start group (between the head anchor and the focal range), smallest first.
    let at = 1
    while (at < firstFocal && entries[at]!.size <= moved!.size) at++
    entries.splice(at, 0, moved!)
  }
  return placeKeylines(large, entries, keylineLeft(state))
}

const lerpState = (from: KeylineState, to: KeylineState, t: number): KeylineState => ({
  keylines: from.keylines.map((a, i) => {
    const b = to.keylines[i]!
    return {
      loc: lerp(a.loc, b.loc, t),
      offset: lerp(a.offset, b.offset, t),
      size: lerp(a.size, b.size, t),
      focal: t < 0.5 ? a.focal : b.focal,
      anchor: a.anchor
    }
  }),
  firstFocal: t < 0.5 ? from.firstFocal : to.firstFocal,
  lastFocal: t < 0.5 ? from.lastFocal : to.lastFocal
})

interface Steps {
  readonly states: ReadonlyArray<KeylineState>
  readonly points: ReadonlyArray<number>
  readonly range: number
}

const steps = (large: number, initial: KeylineState, side: "start" | "end"): Steps => {
  const states: Array<KeylineState> = [initial]
  const count = side === "start" ? initial.firstFocal - 1 : initial.keylines.length - 2 - initial.lastFocal
  for (let i = 0; i < count; i++) {
    const previous = states[states.length - 1]!
    states.push(moveKeyline(large, previous, side === "start" ? 1 : previous.keylines.length - 2))
  }
  const first = (s: KeylineState) => s.keylines[0]!.loc
  const last = (s: KeylineState) => s.keylines[s.keylines.length - 1]!.loc
  const final = states[states.length - 1]!
  const range = side === "start" ? first(final) - first(initial) : last(initial) - last(final)
  const points = [0]
  for (let i = 1; i < states.length; i++) {
    const distance =
      side === "start" ? first(states[i]!) - first(states[i - 1]!) : last(states[i - 1]!) - last(states[i]!)
    points.push(i === states.length - 1 ? 1 : points[i - 1]! + (range === 0 ? 1 : distance / range))
  }
  return { states, points, range }
}

const stepAt = (s: Steps, interpolation: number): KeylineState => {
  for (let i = 1; i < s.states.length; i++) {
    const lower = s.points[i - 1]!
    const upper = s.points[i]!
    if (interpolation <= upper) {
      return lerpState(s.states[i - 1]!, s.states[i]!, upper === lower ? 1 : (interpolation - lower) / (upper - lower))
    }
  }
  return s.states[s.states.length - 1]!
}

const repeat = (count: number, size: number, focal: boolean): Array<Entry> =>
  Array.from({ length: count }, () => ({ size, focal, anchor: false }))

const defaultState = (
  layoutName: CarouselLayout,
  space: number,
  itemWidth: number,
  itemCount: number,
  available: number,
  gap: number
): { readonly large: number; readonly state: KeylineState } | undefined => {
  if (space <= gap) return undefined
  const xs = gap // a zero-width anchor, gap included
  const smallMin = SMALL_MIN + gap
  const smallMax = SMALL_MAX + gap
  const anchor: Entry = { size: xs, focal: false, anchor: true }

  switch (layoutName) {
    case "fullScreen":
      return { large: space, state: placeKeylines(space, [anchor, ...repeat(1, space, true), anchor], -xs) }
    case "hero":
    case "centeredHero": {
      const smallCount = layoutName === "centeredHero" ? 2 : 1
      const small = space - smallCount * smallMax >= smallMax ? smallMax : 0
      const large = space - (small > 0 ? smallCount : 0) * small
      const entries =
        small === 0
          ? [anchor, ...repeat(1, large, true), anchor]
          : layoutName === "centeredHero"
            ? [anchor, ...repeat(1, small, false), ...repeat(1, large, true), ...repeat(1, small, false), anchor]
            : [anchor, ...repeat(1, large, true), ...repeat(1, small, false), anchor]
      return { large, state: placeKeylines(large, entries, -xs) }
    }
    case "uncontained": {
      const large = Math.min(itemWidth + gap, space)
      const largeCount = Math.max(1, Math.floor(space / large))
      const remaining = space - largeCount * large
      let medium = Math.max(1.5 * remaining, xs)
      if (medium > MEDIUM_LARGE_THRESHOLD * large) medium = Math.max(MEDIUM_LARGE_THRESHOLD * large, remaining * 1.2)
      medium = Math.min(large, medium)
      const entries =
        remaining > 0
          ? [anchor, ...repeat(largeCount, large, true), ...repeat(1, medium, false), anchor]
          : [anchor, ...repeat(largeCount, large, true), anchor]
      return { large, state: placeKeylines(large, entries, -xs) }
    }
    case "multiBrowse": {
      const targetLarge = Math.min(itemWidth + gap, space)
      const targetSmall = clamp(itemWidth / 3 + gap, smallMin, smallMax)
      const targetMedium = (targetLarge + targetSmall) / 2
      const smallCounts = available < SMALL_MIN * 2 ? [0] : [1]
      const mediumCounts = [1, 0]
      const minLargeSpace = space - targetMedium * 1 - smallMax * Math.max(...smallCounts)
      const largeMin = Math.max(1, Math.floor(minLargeSpace / targetLarge))
      const largeMax = Math.ceil(space / targetLarge)
      const largeCounts = Array.from({ length: Math.max(1, largeMax - largeMin + 1) }, (_, i) => largeMax - i)
      let best = lowestCost(
        space,
        targetSmall,
        smallMin,
        smallMax,
        smallCounts,
        targetMedium,
        mediumCounts,
        targetLarge,
        largeCounts
      )
      // Fewer items than keylines: drop small, then medium keylines, and fit again.
      let surplus = best.largeCount + best.mediumCount + best.smallCount - itemCount
      if (surplus > 0 && (best.smallCount > 0 || best.mediumCount > 1)) {
        let small = best.smallCount
        let medium = best.mediumCount
        while (surplus > 0) {
          if (small > 0) small--
          else if (medium > 1) medium--
          surplus--
        }
        best = lowestCost(space, targetSmall, smallMin, smallMax, [small], targetMedium, [medium], targetLarge, [
          best.largeCount
        ])
      }
      const entries = [
        anchor,
        ...repeat(best.largeCount, best.largeSize, true),
        ...repeat(best.mediumCount, best.mediumSize, false),
        ...repeat(best.smallCount, best.smallSize, false),
        anchor
      ]
      return { large: best.largeSize, state: placeKeylines(best.largeSize, entries, -xs) }
    }
  }
}

/**
 * Where one item is drawn, in pixels from the start of the content box.
 *
 * - `start`, `size`: the visible mask.
 * - `contentSize`, `contentOffset`: the content inside the mask.
 * - `expansion`: from small (0) to large (1).
 *
 * @category models
 * @since 0.1.0
 */
export interface CarouselItemGeometry {
  readonly start: number
  readonly size: number
  readonly contentSize: number
  readonly contentOffset: number
  readonly expansion: number
  readonly focal: boolean
  readonly visible: boolean
}

/**
 * The geometry of a whole carousel at one scroll position.
 *
 * - `padding`: the leading padding along the scroll axis.
 * - `snaps`: the scroll position that brings each item into place, clamped.
 *
 * @category models
 * @since 0.1.0
 */
export interface CarouselGeometry {
  readonly padding: number
  readonly maxScroll: number
  readonly snaps: ReadonlyArray<number>
  readonly items: ReadonlyArray<CarouselItemGeometry>
}

// Items one after another at fixed sizes: the multi-aspect layout, and every
// layout under reduced motion. Only the leading padding is kept.
const sequential = (
  sizes: ReadonlyArray<number>,
  width: number,
  padding: number,
  gap: number,
  scroll: number
): CarouselGeometry => {
  const starts: Array<number> = []
  let x = 0
  for (const size of sizes) {
    starts.push(x)
    x += size + gap
  }
  const total = Math.max(0, x - gap)
  const maxScroll = Math.max(0, padding + total - width)
  const s = clamp(scroll, 0, maxScroll)
  return {
    padding,
    maxScroll,
    snaps: starts.map((start) => clamp(start, 0, maxScroll)),
    items: sizes.map((size, i) => {
      const start = starts[i]! - s
      return {
        start,
        size,
        contentSize: size,
        contentOffset: 0,
        expansion: 1,
        focal: start >= -0.5 && start + size <= width - padding + 0.5,
        visible: start + size > -padding && start < width - padding
      }
    })
  }
}

/**
 * The geometry of a carousel whose main axis (its width, or its height when
 * it scrolls vertically) is `width` long, scrolled by `scroll`.
 *
 * - `itemSizes`: each item's width for the `multiAspect` layout.
 * - `reducedMotion`: items keep the large size, unmasked, one after another.
 *
 * @category utils
 * @since 0.1.0
 */
export const carouselGeometry = (options: {
  readonly layout: CarouselLayout
  readonly width: number
  readonly itemCount: number
  readonly itemWidth?: number | undefined
  readonly itemSizes?: ReadonlyArray<number> | undefined
  readonly reducedMotion?: boolean | undefined
  readonly scroll: number
}): CarouselGeometry => {
  const padding = options.layout === "fullScreen" ? 0 : PADDING
  // Full-screen items are 16dp apart, the others 8dp.
  const gap = options.layout === "fullScreen" ? 16 : GAP
  const available = options.width - 2 * padding
  const empty: CarouselGeometry = { padding, maxScroll: 0, snaps: [], items: [] }
  if (options.itemCount === 0 || available <= 0) return empty
  if (options.layout === "multiAspect") {
    const sizes = Array.from(
      { length: options.itemCount },
      (_, i) => options.itemSizes?.[i] ?? options.itemWidth ?? 188
    )
    return sequential(sizes, options.width, padding, gap, options.scroll)
  }
  const initial = defaultState(
    options.layout,
    available + gap,
    options.itemWidth ?? 188,
    options.itemCount,
    available,
    gap
  )
  if (initial === undefined) return empty
  const { large, state } = initial
  if (options.reducedMotion === true) {
    return sequential(
      Array.from({ length: options.itemCount }, () => large - gap),
      options.width,
      padding,
      gap,
      options.scroll
    )
  }
  const start = steps(large, state, "start")
  const end = steps(large, state, "end")
  const startState = start.states[start.states.length - 1]!
  const endState = end.states[end.states.length - 1]!
  // Item i's unmasked centre is i * large + large / 2 - scroll + base; at
  // scroll 0 the first item sits on the start state's first focal keyline.
  const base = startState.keylines[startState.firstFocal]!.loc - large / 2
  const maxScroll = Math.max(
    0,
    (options.itemCount - 1) * large + large / 2 + base - endState.keylines[endState.lastFocal]!.loc
  )
  const scroll = clamp(options.scroll, 0, maxScroll)
  const startShift = start.range
  const endShift = maxScroll - end.range
  const current =
    maxScroll === 0
      ? startState
      : scroll < startShift
        ? stepAt(start, 1 - scroll / startShift)
        : scroll > endShift && end.range > 0
          ? stepAt(end, (scroll - endShift) / end.range)
          : state
  const focalLoc = state.keylines[state.firstFocal]!.loc
  const snaps = Array.from({ length: options.itemCount }, (_, i) =>
    clamp(i * large + large / 2 + base - focalLoc, 0, maxScroll)
  )
  const keylines = current.keylines
  const firstKeyline = keylines[0]!
  const lastKeyline = keylines[keylines.length - 1]!
  const smallest = Math.min(...keylines.filter((k) => !k.anchor).map((k) => k.size))
  const items = Array.from({ length: options.itemCount }, (_, i): CarouselItemGeometry => {
    const loc = i * large + large / 2 - scroll + base
    if (loc <= firstKeyline.loc || loc >= lastKeyline.loc) {
      const edge = loc <= firstKeyline.loc ? firstKeyline : lastKeyline
      return {
        start: edge.offset - edge.size / 2,
        size: 0,
        contentSize: large - gap,
        contentOffset: -(large - gap) / 2,
        expansion: 0,
        focal: false,
        visible: false
      }
    }
    let after = 1
    while (after < keylines.length - 1 && keylines[after]!.loc <= loc) after++
    const before = keylines[after - 1]!
    const next = keylines[after]!
    const t = (loc - before.loc) / (next.loc - before.loc)
    const offset = lerp(before.offset, next.offset, t)
    const size = lerp(before.size, next.size, t)
    return {
      // The gap sits after each mask.
      start: offset - size / 2,
      size: Math.max(0, size - gap),
      contentSize: large - gap,
      contentOffset: (size - large) / 2,
      expansion: large === smallest ? 1 : clamp((size - smallest) / (large - smallest), 0, 1),
      focal: Math.abs(size - large) < 0.5,
      visible: size - gap > 0.5
    }
  })
  return { padding, maxScroll, snaps, items }
}

// ---------------------------------------------------------------------------
// The headless carousel
// ---------------------------------------------------------------------------

/**
 * The messages of a carousel.
 *
 * @category events
 * @since 0.1.0
 */
export const CarouselMessage = UiSchema.TaggedEnum({
  MeasuredViewport: { width: Schema.Finite, height: Schema.Finite, rtl: Schema.Boolean },
  ScrolledViewport: { left: Schema.Finite, top: Schema.Finite },
  ChangedReducedMotion: { reduce: Schema.Boolean },
  FocusedItem: { index: Schema.Finite },
  ClickedItem: { index: Schema.Finite },
  PressedItemKey: { index: Schema.Finite, key: Schema.String }
})

/**
 * One internal message of a carousel.
 *
 * @category events
 * @since 0.1.0
 */
export type CarouselMessage = typeof CarouselMessage.Type

/**
 * What a carousel tells its parent: an item was activated by click, Enter or Space.
 *
 * @category events
 * @since 0.1.0
 */
export const CarouselEvents = UiSchema.TaggedEnum({
  Activated: { index: Schema.Finite }
})

/**
 * An event a carousel reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type CarouselEvents = typeof CarouselEvents.Type

/**
 * The props of a carousel.
 *
 * - `aspectRatios`: width over height of each item, for `multiAspect`.
 * - `disabled`: which items are disabled: skipped by Tab and the arrow keys,
 *   and never activated.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CarouselProps = Schema.Struct({
  layout: CarouselLayout,
  itemCount: Schema.Finite,
  itemWidth: Schema.optional(Schema.Finite),
  aspectRatios: Schema.optional(Schema.Array(Schema.Finite)),
  disabled: Schema.optional(Schema.Array(Schema.Boolean))
})

/**
 * The decoded props of `CarouselBase`.
 *
 * @category models
 * @since 0.1.0
 */
export type CarouselProps = typeof CarouselProps.Type

/**
 * What a carousel owns: the viewport's size and direction, the scroll
 * position, the reduced-motion preference and the last focused item.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CarouselModel = Schema.Struct({
  width: Schema.Finite,
  height: Schema.Finite,
  rtl: Schema.Boolean,
  scroll: Schema.Finite,
  reducedMotion: Schema.Boolean,
  active: Schema.Finite
})

/**
 * The measured viewport and scroll state a carousel owns.
 *
 * @category models
 * @since 0.1.0
 */
export type CarouselModel = typeof CarouselModel.Type

/**
 * Measures the viewport, and again whenever it resizes.
 *
 * @category mounts
 * @since 0.1.0
 */
export const MeasureCarousel = Mount.makeStream("MeasureCarousel", {}, (node: HTMLElement) =>
  Stream.callback<CarouselMessage>(
    Effect.fnUntraced(function* (queue) {
      const report = () => {
        const rect = node.getBoundingClientRect()
        const view = node.ownerDocument.defaultView
        Queue.offerUnsafe(
          queue,
          CarouselMessage.MeasuredViewport({
            width: node.clientWidth,
            height: node.clientHeight || rect.height,
            rtl: view?.getComputedStyle(node).direction === "rtl"
          })
        )
      }
      report()
      const view = node.ownerDocument.defaultView
      if (view === null || view.ResizeObserver === undefined) return
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new view.ResizeObserver(report)
          observer.observe(node)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect())
      )
    })
  )
)

const Root = Html.ref("CarouselRoot", "div")
const Item = Html.ref("CarouselItem", "div")
const Snap = Html.ref("CarouselSnap", "div")
const silent = () => Component.noop
const px = (n: number) => `${Math.round(n * 100) / 100}px`
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
// Items fill the cross axis inside 8dp padding.
const CROSS_PADDING = 8

const snapping = (layout: CarouselLayout) => layout !== "uncontained" && layout !== "multiAspect"

// What sequential focus navigation stops at, before the checks below.
const FOCUSABLE =
  'a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [tabindex], [contenteditable]:not([contenteditable="false"])'

const tabbable = (element: Element): element is HTMLElement | SVGElement =>
  "tabIndex" in element &&
  typeof element.tabIndex === "number" &&
  element.tabIndex >= 0 &&
  !element.matches(":disabled") &&
  element.closest("[inert]") === null &&
  // Hidden elements take no focus; `checkVisibility` is newer than the floor.
  (typeof element.checkVisibility === "function"
    ? element.checkVisibility({ visibilityProperty: true })
    : element.getClientRects().length > 0)

// A document, a shadow root or a detached subtree's top element.
const isParentNode = (node: Node): node is Node & ParentNode => "querySelectorAll" in node

const isElement = (node: unknown): node is Element =>
  Predicate.hasProperty(node, "nodeType") && node.nodeType === 1 && Predicate.hasProperty(node, "closest")

/**
 * The focusable element just outside `root` in document order: the first
 * after it, or the last before it.
 */
const outside = (root: Element, direction: "previous" | "next"): HTMLElement | SVGElement | undefined => {
  const scope = root.getRootNode()
  const all = isParentNode(scope) ? [...scope.querySelectorAll(FOCUSABLE)] : []
  const candidates = all.filter(
    (element) =>
      !root.contains(element) &&
      !element.contains(root) &&
      (root.compareDocumentPosition(element) &
        (direction === "next" ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)) !==
        0
  )
  const ordered = direction === "next" ? candidates : candidates.toReversed()
  return ordered.find(tabbable)
}

/**
 * Moves focus out of a horizontal carousel, for Up and Down: to the next
 * focusable element after its root, or the previous one before it. With none
 * there, focus stays.
 *
 * @category utils
 * @since 0.1.0
 */
export const LeaveCarousel = Command.make(
  "LeaveCarousel",
  { args: { ref: Renderer.Ref, direction: Schema.Literals(["previous", "next"]) } },
  ({ direction, ref }) =>
    Renderer.Refs.use((refs) => refs.lookup(ref)).pipe(
      Effect.flatMap((root) =>
        Html.Host.useSync((host) => {
          const target = Option.isSome(root) && isElement(root.value) ? outside(root.value, direction) : undefined
          if (target !== undefined) host.focus(target, {})
          return Component.noop
        })
      )
    )
)

/**
 * The headless carousel. Its parts place the root, viewport, track, one snap
 * point and one item per index, and each item's content; `Carousel` draws it.
 *
 * @category components
 * @since 0.1.0
 */
export const CarouselBase = Html.component({
  name: "Carousel",
  props: CarouselProps,
  model: CarouselModel,
  message: CarouselMessage,
  events: CarouselEvents
}).make({
  init: () => ({ width: 0, height: 0, rtl: false, scroll: 0, reducedMotion: false, active: 0 }),
  update: {
    MeasuredViewport: ($, { height, rtl, width }) => $.evolve({ width, height, rtl }),
    ScrolledViewport: ($, { left, top }) =>
      $.evolve({ scroll: carouselOrientation($.props.layout) === "vertical" ? top : Math.abs(left) }),
    ChangedReducedMotion: ($, { reduce }) => $.evolve({ reducedMotion: reduce }),
    FocusedItem: ($, { index }) => $.evolve({ active: index }),
    ClickedItem: ($, { index }) =>
      $.props.disabled?.[index] === true ? $.model : $.emit(CarouselEvents.Activated({ index })),
    PressedItemKey: ($, { index, key }) => {
      if ($.props.disabled?.[index] === true) return $.model
      if (key === "Enter" || key === " ") return $.emit(CarouselEvents.Activated({ index }))
      const orientation = carouselOrientation($.props.layout)
      // https://m3.material.io/components/carousel/accessibility: "Use the up
      // and down arrow keys to leave the carousel".
      if (orientation === "horizontal" && (key === "ArrowUp" || key === "ArrowDown")) {
        return $.run(LeaveCarousel.make({ ref: Root, direction: key === "ArrowDown" ? "next" : "previous" }))
      }
      // The keys move among the enabled items only.
      const enabled = Array.from({ length: $.props.itemCount }, (_, i) => i).filter(
        (i) => $.props.disabled?.[i] !== true
      )
      const step = ListNavigation.target(key, {
        at: enabled.indexOf(index),
        last: enabled.length - 1,
        orientation,
        rtl: orientation === "horizontal" && $.model.rtl,
        loop: "none"
      })
      const target = step === undefined || step < 0 ? undefined : enabled[step]
      if (target === undefined || target === index) return $.model
      return (
        $.evolve({ active: target })
          .run(HtmlCommand.focus(Item.at(target), silent, { preventScroll: true }))
          // A snap marker spans the viewport, so "nearest" aligns it exactly
          // without scrolling the page unless the carousel is out of view.
          .run(HtmlCommand.scrollIntoView(Snap.at(target), silent, { block: "nearest", inline: "nearest" }))
      )
    }
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(REDUCED_MOTION, (reduce) => CarouselMessage.ChangedReducedMotion({ reduce }))
  ],
  parts: (p, model) => {
    const orientation = carouselOrientation(p.props.layout)
    const vertical = orientation === "vertical"
    const main = vertical ? model.height : model.width
    const cross = (vertical ? model.width : model.height) - 2 * CROSS_PADDING
    const geometry = carouselGeometry({
      layout: p.props.layout,
      width: main,
      itemCount: p.props.itemCount,
      itemWidth: p.props.itemWidth,
      itemSizes: p.props.aspectRatios?.map((ratio) => Math.max(0, cross) * ratio),
      reducedMotion: model.reducedMotion,
      scroll: model.scroll
    })
    const measured = main > 0
    const along = vertical
      ? ({ start: "insetBlockStart", end: "insetBlockEnd", size: "height" } as const)
      : ({ start: "insetInlineStart", end: "insetInlineEnd", size: "width" } as const)
    const scroll = clamp(model.scroll, 0, geometry.maxScroll)
    const trackSize = geometry.maxScroll + main
    return {
      geometry,
      active: clamp(model.active, 0, Math.max(0, p.props.itemCount - 1)),
      root: p.part("div", (b) =>
        b.ref(Root).attrs({
          role: "region",
          "aria-roledescription": "carousel",
          "data-layout": p.props.layout,
          "data-orientation": orientation,
          "data-snap": snapping(p.props.layout) ? "" : undefined,
          "data-reduced-motion": model.reducedMotion ? "" : undefined,
          "data-measured": measured ? "" : undefined
        })
      ),
      viewport: p.part("div", (b) =>
        b.onMount(MeasureCarousel()).on("scroll", ({ left, top }) => CarouselMessage.ScrolledViewport({ left, top }))
      ),
      track: p.part("div", (b) => b.style({ [along.size]: px(trackSize) })),
      snap: p.part("div", (b, index: number) =>
        b
          .ref(Snap.at(index))
          .attr("aria-hidden", "true")
          .style({ [along.start]: px(geometry.snaps[index] ?? 0), [along.size]: px(main) })
      ),
      item: p.part("div", (b, index: number, label?: string) => {
        const item = geometry.items[index]
        return (
          b
            .ref(Item.at(index))
            .attrs({
              role: "group",
              "aria-roledescription": "slide",
              "aria-label":
                label === undefined
                  ? `${index + 1} of ${p.props.itemCount}`
                  : `${label}, ${index + 1} of ${p.props.itemCount}`,
              // Tab and the arrow keys both move between the enabled items; a
              // disabled one takes no focus at all, not even from a click,
              // where the keys would have no enabled item to start from.
              tabindex: p.props.disabled?.[index] === true ? undefined : "0",
              "aria-disabled": p.props.disabled?.[index] === true ? "true" : undefined,
              "data-focal": item?.focal === true ? "" : undefined,
              "data-visible": item?.visible === true ? "" : undefined
            })
            // Both edges, not a size, so a margin can move either one (the press).
            .style({
              [along.start]: px(scroll + geometry.padding + (item?.start ?? 0)),
              [along.end]: px(trackSize - (scroll + geometry.padding + (item?.start ?? 0)) - (item?.size ?? 0)),
              "--md-carousel-item-expansion": String(Math.round((item?.expansion ?? 0) * 1000) / 1000)
            })
            .on("focus", CarouselMessage.FocusedItem({ index }))
            .on("click", CarouselMessage.ClickedItem({ index }))
            .on(
              "keydown",
              (key) =>
                ListNavigation.isKey(key, orientation) ||
                ((key.key === "Enter" || key.key === " ") && !key.repeat && !key.ctrl && !key.meta && !key.alt) ||
                (orientation === "horizontal" &&
                  (key.key === "ArrowUp" || key.key === "ArrowDown") &&
                  !key.shift &&
                  !key.ctrl &&
                  !key.meta &&
                  !key.alt)
                  ? CarouselMessage.PressedItemKey({ index, key: key.key })
                  : undefined,
              { preventDefault: true }
            )
        )
      }),
      // The content keeps its size, or the item's when the item is larger,
      // centred in the item: the parallax, and a press that widens the item.
      content: p.part("div", (b, index: number) => {
        const size = `max(${px(geometry.items[index]?.contentSize ?? 0)}, 100%)`
        return b.style({ [along.size]: size, [along.start]: `calc((100% - ${size}) / 2)` })
      })
    }
  }
})

// ---------------------------------------------------------------------------
// The Material carousel
// ---------------------------------------------------------------------------

const PRESSED = "data-pressed"

/**
 * How long a press lasts at least: until the fast spatial spring is nine
 * tenths of the way, as in the site's touch video, where a tap's item grows
 * fully before it shrinks back. A CSS transition that reverses earlier would
 * cut the change short.
 */
const MINIMUM_PRESS_MS = (() => {
  let ms = 0
  while (Motion.position(Motion.expressive.fastSpatial, ms / 1000) < 0.9) ms++
  return ms
})()

const isPressKey = (event: KeyboardEvent) => event.key === " " || event.key === "Enter"

const listen = <E extends Event>(target: EventTarget, type: string) =>
  Stream.fromEventListener<E>(target, type, { passive: true })

/** The pressable item of `track` that holds `target`, if any. */
const pressableOf = (track: HTMLElement, target: EventTarget | null): HTMLElement | undefined => {
  let element = target instanceof Element ? target : null
  while (element !== null && element.parentElement !== track) element = element.parentElement
  return element instanceof HTMLElement &&
    element.classList.contains("md-interactive") &&
    element.getAttribute("aria-disabled") !== "true"
    ? element
    : undefined
}

/**
 * Follows the presses on a carousel's track and marks the pressed item with
 * `data-pressed`, where the stylesheet widens it and narrows its neighbours.
 * The mark outlasts a quick tap, so the spring is seen.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AnimateCarouselPress = Mount.make("AnimateCarouselPress", {}, (track: HTMLElement) =>
  Effect.gen(function* () {
    let pressed: { readonly item: HTMLElement; readonly at: number } | undefined

    const press = Effect.fnUntraced(function* (target: EventTarget | null) {
      const item = pressableOf(track, target)
      if (item === undefined) return
      const at = yield* Clock.currentTimeMillis
      pressed?.item.removeAttribute(PRESSED)
      item.setAttribute(PRESSED, "")
      pressed = { item, at }
    })

    const release = Effect.fnUntraced(function* () {
      const current = pressed
      if (current === undefined) return
      const elapsed = (yield* Clock.currentTimeMillis) - current.at
      if (elapsed < MINIMUM_PRESS_MS) yield* Effect.sleep(Duration.millis(MINIMUM_PRESS_MS - elapsed))
      if (pressed !== current) return
      current.item.removeAttribute(PRESSED)
      pressed = undefined
    })

    const presses = Stream.merge(
      listen<PointerEvent>(track, "pointerdown").pipe(
        Stream.filter((event) => event.isPrimary && (event.pointerType !== "mouse" || event.button === 0)),
        Stream.map((event) => event.target)
      ),
      listen<KeyboardEvent>(track, "keydown").pipe(
        Stream.filter((event) => isPressKey(event) && !event.repeat),
        Stream.map((event) => event.target)
      )
    )
    // The pointer may lift, or the key, anywhere; a swipe cancels the
    // pointer, and a pointer that leaves the item lets go too.
    const document = track.ownerDocument
    const releases = Stream.mergeAll(
      [
        listen<Event>(document, "pointerup"),
        listen<Event>(document, "pointercancel"),
        listen<KeyboardEvent>(document, "keyup").pipe(Stream.filter(isPressKey)),
        // Focus leaving the pressed item lets go; focus that a press on an
        // item moves to that item, from another, does not.
        listen<FocusEvent>(track, "focusout").pipe(
          Stream.filter(
            (event) =>
              pressed !== undefined &&
              event.target instanceof Node &&
              pressed.item.contains(event.target) &&
              !(event.relatedTarget instanceof Node && pressed.item.contains(event.relatedTarget))
          )
        ),
        listen<PointerEvent>(track, "pointerout").pipe(
          Stream.filter(
            (event) =>
              pressed !== undefined &&
              pressableOf(track, event.target) === pressed.item &&
              pressableOf(track, event.relatedTarget) !== pressed.item
          )
        )
      ],
      { concurrency: "unbounded" }
    )

    yield* presses.pipe(Stream.runForEach(press), Effect.forkScoped)
    yield* releases.pipe(
      Stream.runForEach(() => Effect.forkScoped(release())),
      Effect.forkScoped
    )
    yield* Effect.addFinalizer(() => Effect.sync(() => pressed?.item.removeAttribute(PRESSED)))
    return Component.noop
  })
)

/**
 * One item; its children fill it and move with its parallax.
 *
 * - `label`: the accessible name, announced with the position ("Lake, 3 of 8").
 * - `onPress`: makes the item interactive: state layer, ripple, the press's
 *   change of shape, Enter and Space.
 * - `aspectRatio`: width over height, for the `multiAspect` layout.
 * - `disabled`: shows the item at 38% and takes it out of focus, presses and
 *   activation.
 *
 * @category models
 * @since 0.1.0
 */
export interface CarouselItem<M, C> {
  readonly key: string
  readonly label?: string | undefined
  readonly onPress?: M | undefined
  readonly aspectRatio?: number | undefined
  readonly disabled?: boolean | undefined
  readonly children: C
}

/**
 * What a carousel takes.
 *
 * - `itemWidth`: the large item's preferred width (multi-browse, hero) or
 *   every item's width (uncontained); 188dp by default.
 * - `outlined`: items get a 1dp outline.
 * - `key`: tells two carousels of one view apart.
 *
 * @category models
 * @since 0.1.0
 */
export interface CarouselOptions<M, C> {
  readonly label: string
  readonly items: ReadonlyArray<CarouselItem<M, C>>
  readonly layout?: CarouselLayout | undefined
  readonly itemWidth?: number | undefined
  readonly outlined?: boolean | undefined
  readonly key?: string | undefined
}

/**
 * A carousel.
 *
 * @category components
 * @since 0.1.0
 */
export const Carousel = <M, C extends View.Children<M>>(h: Html.H<M>, options: CarouselOptions<M, C>) => {
  const layout = options.layout ?? "multiBrowse"
  return CarouselBase(h, {
    key: options.key,
    props: {
      layout,
      itemCount: options.items.length,
      itemWidth: options.itemWidth,
      aspectRatios: layout === "multiAspect" ? options.items.map((item) => item.aspectRatio ?? 1) : undefined,
      disabled: options.items.some((item) => item.disabled === true)
        ? options.items.map((item) => item.disabled === true)
        : undefined
    },
    onEmit: { Activated: ({ index }) => options.items[index]?.onPress },
    view: (carousel) =>
      carousel
        .root(
          h.div
            .class("md-carousel", `md-carousel--${layout}`, options.outlined === true && "md-carousel--outlined")
            .attr("aria-label", options.label)
        )
        .children(
          carousel.viewport(h.div.class("md-carousel__viewport")).children(
            carousel.track(h.div.class("md-carousel__track").onMount(AnimateCarouselPress())).children(
              options.items.map((_, index) =>
                carousel.snap(h.div.key(`snap-${index}`).class("md-carousel__snap"), index)
              ),
              options.items.map((item, index) =>
                carousel
                  .item(
                    h.div
                      .key(item.key)
                      .class("md-carousel__item", "md-focus-ring", item.onPress !== undefined && "md-interactive"),
                    index,
                    item.label
                  )
                  .children(
                    item.onPress === undefined ? null : Ripple(h),
                    carousel.content(h.div.class("md-carousel__content"), index).children(item.children)
                  )
              )
            )
          )
        )
  })
}

/**
 * An item's text: a title-medium label and optional label-small supporting
 * text over a scrim, fading as the item narrows.
 *
 * @category components
 * @since 0.1.0
 */
export const CarouselCaption = <M>(
  h: Html.H<M>,
  options: { readonly label: string; readonly supportingText?: string | undefined }
) =>
  h.div
    .class("md-carousel__caption")
    .attr("aria-hidden", "true")
    .children(
      h.span.class("md-carousel__label").children(options.label),
      options.supportingText === undefined
        ? null
        : h.span.class("md-carousel__supporting-text").children(options.supportingText)
    )
