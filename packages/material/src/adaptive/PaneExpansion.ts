/**
 * Pane expansion: the drag handle between two panes, the widths it snaps to,
 * and the arithmetic the pane scaffolds share, as Compose's
 * `PaneExpansionState`, `PaneExpansionAnchor` and `VerticalDragHandle`.
 *
 * @see https://m3.material.io/foundations/layout/scaffold
 *
 * **Anatomy** `PaneDragHandle` is the 24dp spacer between two panes, with the
 * handle drawn centred in it: 4×48dp in the outline colour, full corners; pressed
 * or dragged, 12×52dp in on-surface, medium corners. Its touch target is 48dp
 * wide, over the panes on each side.
 *
 * **Behaviour** "Panes can be resized, expanded, and collapsed using drag
 * handles." A drag moves the boundary between the panes, down to collapsing
 * the first pane (width 0) or the second (the full width); the release snaps
 * to the nearest anchor, or with a fling (200px/s or faster) to the nearest
 * one in its direction, as Compose's `settleToAnchorIfNeeded`. A tap, Enter or
 * Space moves to the next anchor ("the drag handle should also toggle between
 * layout sizes when selected"); the arrow keys move to the anchor on either
 * side and Home and End to the first and last. The default anchors are the
 * recommended widths of the scaffold page: the fixed pane collapsed, 360dp,
 * 412dp, a centred split, and the fixed pane expanded to the full width. The
 * pane widths move on the default spatial spring.
 *
 * `TrackPaneDrag` follows the pointer and draws the boundary under it while
 * it moves (a visual effect: the scaffold's `data-dragging` and
 * `--_drag-width`), then reports the release; the scaffold decides the anchor
 * and draws it, and the drawn boundary springs there from the pointer.
 *
 * **Accessibility** A focusable `separator`, vertical, named "Pane expansion
 * drag handle" with Compose's words: its value is the first pane's share of
 * the width in percent, and its value text the current anchor, such as "Current
 * pane split, 360 DPs from start".
 *
 * **Deviations** Compose snaps with its own spring (damping 0.8, stiffness
 * 380); the motion tokens' default spatial spring is followed, as the site's
 * motion guidance gives every movement a token. Compose decelerates a fling
 * before choosing the anchor; the release velocity chooses it here, which
 * picks the same anchor. The drag handle tokens are Compose's
 * `DragHandleTokens`, which the site's token files leave out.
 *
 * @example
 * ```ts
 * import { anchorWidth, defaultAnchors, settleAnchor } from "@nmnmcc/material/adaptive/PaneExpansion"
 *
 * // A 1000dp wide pair of panes, released at 380dp while moving slowly.
 * const anchors = defaultAnchors("first")
 * const anchor = settleAnchor(anchors, 1000, 380, 0)
 * export const width = anchor === undefined ? 360 : anchorWidth(anchor, 1000) // 360
 * ```
 *
 * @since 0.4.0
 */
import { Effect, Queue, Schema, Stream } from "effect"
import { Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

// ---------- Anchors ----------

/**
 * A width the first of two panes snaps to, as Compose's `PaneExpansionAnchor`:
 * a share of the width both panes take (`Proportion`), or a distance from the
 * start or the end (`FromStart`, `FromEnd`), in dp.
 *
 * @category schemas
 * @since 0.4.0
 */
export const PaneExpansionAnchor = Schema.TaggedUnion({
  Proportion: { proportion: Schema.Finite },
  FromStart: { offset: Schema.Finite },
  FromEnd: { offset: Schema.Finite }
})

/**
 * A width a pane snaps to.
 *
 * @category models
 * @since 0.4.0
 */
export type PaneExpansionAnchor = typeof PaneExpansionAnchor.Type

/**
 * The width of the first pane at `anchor`, when both panes share `available`
 * dp (the scaffold's width less its margins and spacer).
 *
 * @category utils
 * @since 0.4.0
 */
export const anchorWidth = (anchor: PaneExpansionAnchor, available: number): number => {
  const width =
    anchor._tag === "Proportion"
      ? Math.round(available * anchor.proportion)
      : anchor._tag === "FromStart"
        ? anchor.offset
        : available - anchor.offset
  return Math.min(Math.max(width, 0), Math.max(available, 0))
}

/**
 * The CSS width of the first pane at `anchor`, inside a scaffold whose content
 * box holds both panes and a spacer of `spacer` px.
 *
 * @category utils
 * @since 0.4.0
 */
export const anchorCss = (anchor: PaneExpansionAnchor, spacer: number): string =>
  anchor._tag === "Proportion"
    ? `calc((100% - ${spacer}px) * ${anchor.proportion})`
    : anchor._tag === "FromStart"
      ? `min(${anchor.offset}px, 100% - ${spacer}px)`
      : `max(0px, 100% - ${spacer + anchor.offset}px)`

/**
 * How an anchor reads aloud, in Compose's words: "50 percent", "360 DPs from
 * start", "360 DPs from end".
 *
 * @category utils
 * @since 0.4.0
 */
export const anchorDescription = (anchor: PaneExpansionAnchor): string =>
  anchor._tag === "Proportion"
    ? `${Math.trunc(anchor.proportion * 100)} percent`
    : `${anchor.offset} DPs from ${anchor._tag === "FromStart" ? "start" : "end"}`

/**
 * Which of two panes is the fixed one.
 *
 * @category schemas
 * @since 0.4.0
 */
export const FixedPane = Schema.Literals(["first", "second"])

/**
 * The fixed pane of a fixed-and-flexible layout.
 *
 * @category models
 * @since 0.4.0
 */
export type FixedPane = typeof FixedPane.Type

/**
 * The scaffold page's anchors for a fixed-and-flexible layout whose `fixed`
 * pane is the first or the second: the fixed pane collapsed, 360dp, 412dp,
 * a centred split, and the fixed pane over the full width.
 *
 * @category utils
 * @since 0.4.0
 */
export const defaultAnchors = (fixed: FixedPane): ReadonlyArray<PaneExpansionAnchor> =>
  fixed === "first"
    ? [
        PaneExpansionAnchor.cases.FromStart.make({ offset: 0 }),
        PaneExpansionAnchor.cases.FromStart.make({ offset: 360 }),
        PaneExpansionAnchor.cases.FromStart.make({ offset: 412 }),
        PaneExpansionAnchor.cases.Proportion.make({ proportion: 0.5 }),
        PaneExpansionAnchor.cases.FromEnd.make({ offset: 0 })
      ]
    : [
        PaneExpansionAnchor.cases.FromStart.make({ offset: 0 }),
        PaneExpansionAnchor.cases.Proportion.make({ proportion: 0.5 }),
        PaneExpansionAnchor.cases.FromEnd.make({ offset: 412 }),
        PaneExpansionAnchor.cases.FromEnd.make({ offset: 360 }),
        PaneExpansionAnchor.cases.FromEnd.make({ offset: 0 })
      ]

// The anchors in order of width, without two at the same width.
const positioned = (anchors: ReadonlyArray<PaneExpansionAnchor>, available: number) => {
  const sorted = anchors
    .map((anchor) => ({ anchor, width: anchorWidth(anchor, available) }))
    .toSorted((a, b) => a.width - b.width)
  return sorted.filter((entry, index) => index === 0 || entry.width !== sorted[index - 1]?.width)
}

// Compose's `AnchoringVelocityThreshold`, in px per second.
const FLING = 200

// Compose's VelocityTracker horizon and `AssumePointerMoveStoppedMilliseconds`.
const HORIZON = 100
const STOPPED = 40

/**
 * The anchor a drag released at `width` with `velocity` (px per second, the
 * first pane growing when positive) settles at, as Compose's
 * `getPositionOfTheClosestAnchor`: the nearest one, or with a fling the
 * nearest in its direction, falling back to the nearest.
 *
 * @category utils
 * @since 0.4.0
 */
export const settleAnchor = (
  anchors: ReadonlyArray<PaneExpansionAnchor>,
  available: number,
  width: number,
  velocity: number
): PaneExpansionAnchor | undefined => {
  const distance = (anchorAt: number) => {
    if (velocity >= FLING) return anchorAt - width < 0 ? available - (anchorAt - width) : anchorAt - width
    if (velocity <= -FLING) return width - anchorAt < 0 ? available - (width - anchorAt) : width - anchorAt
    return Math.abs(anchorAt - width)
  }
  let best: { readonly anchor: PaneExpansionAnchor; readonly width: number } | undefined
  for (const entry of positioned(anchors, available))
    if (best === undefined || distance(entry.width) < distance(best.width)) best = entry
  return best?.anchor
}

/**
 * The anchor a tap moves to from `width`, as Compose's `nextAnchor`: the
 * first one wider, or the first one of all after the widest.
 *
 * @category utils
 * @since 0.4.0
 */
export const nextAnchor = (
  anchors: ReadonlyArray<PaneExpansionAnchor>,
  available: number,
  width: number
): PaneExpansionAnchor | undefined => {
  const list = positioned(anchors, available)
  return (list.find((entry) => entry.width > width) ?? list[0])?.anchor
}

/**
 * A move of the drag handle from the keyboard.
 *
 * @category schemas
 * @since 0.4.0
 */
export const PaneStep = Schema.Literals(["narrower", "wider", "narrowest", "widest", "next"])

/**
 * Where a key moves the boundary: to the anchor on either side, to the
 * first or the last, or to the next one, as a tap does.
 *
 * @category models
 * @since 0.4.0
 */
export type PaneStep = typeof PaneStep.Type

/**
 * The anchor `step` moves to from `width`.
 *
 * @category utils
 * @since 0.4.0
 */
export const stepAnchor = (
  anchors: ReadonlyArray<PaneExpansionAnchor>,
  available: number,
  width: number,
  step: PaneStep
): PaneExpansionAnchor | undefined => {
  const list = positioned(anchors, available)
  switch (step) {
    case "narrower":
      return list.findLast((entry) => entry.width < width)?.anchor ?? list[0]?.anchor
    case "wider":
      return list.find((entry) => entry.width > width)?.anchor ?? list.at(-1)?.anchor
    case "narrowest":
      return list[0]?.anchor
    case "widest":
      return list.at(-1)?.anchor
    case "next":
      return nextAnchor(anchors, available, width)
  }
}

/**
 * The step a key asks for, in the reading direction: the arrow towards the
 * end widens the first pane. Other keys ask for none.
 *
 * @category utils
 * @since 0.4.0
 */
export const stepOfKey = (key: string, rtl: boolean): PaneStep | undefined => {
  switch (key) {
    case "ArrowLeft":
      return rtl ? "wider" : "narrower"
    case "ArrowRight":
      return rtl ? "narrower" : "wider"
    case "Home":
      return "narrowest"
    case "End":
      return "widest"
    case "Enter":
    case " ":
      return "next"
    default:
      return undefined
  }
}

// ---------- Tracking ----------

/**
 * What the drag handle reports: the width the panes share and the reading
 * direction, a release after a drag, or a tap.
 *
 * @category schemas
 * @since 0.4.0
 */
export const PaneDragReport = Schema.TaggedUnion({
  Measured: { available: Schema.Finite, rtl: Schema.Boolean },
  Released: { width: Schema.Finite, velocity: Schema.Finite },
  Tapped: {}
})

/**
 * One report of the drag handle.
 *
 * @category models
 * @since 0.4.0
 */
export type PaneDragReport = typeof PaneDragReport.Type

// Compose's `draggable` starts after the touch slop: 8dp.
const SLOP = 8

/**
 * Follows a drag of the handle it is mounted on, whose parent is the scaffold:
 * it measures the width the panes share, draws the boundary under the pointer
 * while it moves, and reports the release or a tap. A new `revision` (drawn
 * after a release) ends the drawing, so the boundary springs from the pointer
 * to the anchor the scaffold chose.
 *
 * @category mounts
 * @since 0.4.0
 */
export const TrackPaneDrag = Mount.makeStream(
  "TrackPaneDrag",
  { args: { revision: Schema.Finite } },
  (node: HTMLElement, _args, changes) =>
    Stream.callback<PaneDragReport>(
      Effect.fnUntraced(function* (queue) {
        const scaffold = node.parentElement
        const view = node.ownerDocument.defaultView
        if (scaffold === null || view === null) return
        const geometry = () => {
          const style = view.getComputedStyle(scaffold)
          const rtl = style.direction === "rtl"
          const box = scaffold.getBoundingClientRect()
          const spacer = node.getBoundingClientRect().width
          const paddingLeft = Number.parseFloat(style.paddingLeft) || 0
          const paddingRight = Number.parseFloat(style.paddingRight) || 0
          const available = Math.max(0, box.width - paddingLeft - paddingRight - spacer)
          const start = rtl ? box.right - paddingRight : box.left + paddingLeft
          return { rtl, available, spacer, start }
        }
        let measured = ""
        const measure = () => {
          const { available, rtl } = geometry()
          const key = `${available}:${rtl}`
          if (key === measured) return
          measured = key
          Queue.offerUnsafe(queue, PaneDragReport.cases.Measured.make({ available, rtl }))
        }
        measure()

        let press: { readonly id: number; readonly x: number } | undefined
        let dragging = false
        let samples: Array<{ readonly time: number; readonly width: number }> = []
        const widthAt = (x: number) => {
          const { rtl, available, spacer, start } = geometry()
          const width = (rtl ? start - x : x - start) - spacer / 2
          return Math.min(Math.max(width, 0), available)
        }
        const draw = (width: number) => {
          scaffold.setAttribute("data-dragging", "")
          scaffold.style.setProperty("--_drag-width", `${width}px`)
        }
        const undraw = () => {
          scaffold.removeAttribute("data-dragging")
          scaffold.style.removeProperty("--_drag-width")
        }
        const down = (event: PointerEvent) => {
          if (event.button !== 0 || press !== undefined) return
          press = { id: event.pointerId, x: event.clientX }
          dragging = false
          samples = [{ time: event.timeStamp, width: widthAt(event.clientX) }]
          node.setPointerCapture(event.pointerId)
        }
        const move = (event: PointerEvent) => {
          if (press === undefined || event.pointerId !== press.id) return
          if (!dragging && Math.abs(event.clientX - press.x) < SLOP) return
          dragging = true
          // The engine may join several moves into one event within a frame.
          const moves = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : []
          for (const moved of moves.length > 0 ? moves : [event])
            samples = [...samples.slice(-19), { time: moved.timeStamp, width: widthAt(moved.clientX) }]
          draw(widthAt(event.clientX))
        }
        const up = (event: PointerEvent) => {
          if (press === undefined || event.pointerId !== press.id) return
          press = undefined
          if (!dragging) {
            Queue.offerUnsafe(queue, PaneDragReport.cases.Tapped.make({}))
            return
          }
          const width = widthAt(event.clientX)
          // As Compose's VelocityTracker: the last 100ms of movement, and none
          // after the pointer has held still for 40ms.
          const recent = samples.filter((sample) => event.timeStamp - sample.time <= HORIZON)
          const first = recent[0]
          const last = recent.at(-1)
          const elapsed = first === undefined ? 0 : event.timeStamp - first.time
          const velocity =
            first === undefined || last === undefined || event.timeStamp - last.time > STOPPED || elapsed <= 0
              ? 0
              : ((width - first.width) / elapsed) * 1000
          draw(width)
          Queue.offerUnsafe(queue, PaneDragReport.cases.Released.make({ width, velocity }))
        }
        const cancel = (event: PointerEvent) => {
          if (press === undefined || event.pointerId !== press.id) return
          press = undefined
          dragging = false
          undraw()
        }
        const resize = typeof view.ResizeObserver === "function" ? new view.ResizeObserver(measure) : undefined
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            node.addEventListener("pointerdown", down)
            node.addEventListener("pointermove", move)
            node.addEventListener("pointerup", up)
            node.addEventListener("pointercancel", cancel)
            resize?.observe(scaffold)
          }),
          () =>
            Effect.sync(() => {
              node.removeEventListener("pointerdown", down)
              node.removeEventListener("pointermove", move)
              node.removeEventListener("pointerup", up)
              node.removeEventListener("pointercancel", cancel)
              resize?.disconnect()
              undraw()
            })
        )
        // The scaffold has drawn the anchor it chose: hand the boundary back.
        yield* changes.pipe(
          Stream.runForEach(() =>
            Effect.sync(() => {
              dragging = false
              undraw()
            })
          ),
          Effect.forkScoped
        )
      })
    )
)

// ---------- Handle ----------

/**
 * What a drag handle takes.
 *
 * - `width`, `available`: the first pane's width and the width both share,
 *   for its value.
 * - `anchor`: the anchor the boundary rests at, if any, for its value text.
 * - `revision`: changes after each release (see `TrackPaneDrag`).
 * - `label`: its name, "Pane expansion drag handle" by default.
 * - `onReport`, `onKey`: what the scaffold hears.
 *
 * @category models
 * @since 0.4.0
 */
export interface PaneDragHandleOptions<M> {
  readonly width: number
  readonly available: number
  readonly anchor: PaneExpansionAnchor | null
  readonly revision: number
  readonly label?: string | undefined
  readonly onReport: (report: PaneDragReport) => M
  readonly onKey: (key: string) => M | undefined
}

/**
 * The attributes of a drag handle: a vertical `separator` with its name, its
 * value (the first pane's share of the width, in percent) and its value text
 * (the anchor it rests at, in Compose's words).
 *
 * @category utils
 * @since 0.4.0
 */
export const dragHandleAttrs = (options: {
  readonly width: number
  readonly available: number
  readonly anchor: PaneExpansionAnchor | null
  readonly label?: string | undefined
}) =>
  ({
    role: "separator",
    tabindex: "0",
    "aria-orientation": "vertical",
    "aria-label": options.label ?? "Pane expansion drag handle",
    "aria-valuemin": "0",
    "aria-valuemax": "100",
    "aria-valuenow": String(
      options.available <= 0 ? 0 : Math.round((Math.min(options.width, options.available) / options.available) * 100)
    ),
    "aria-valuetext": options.anchor === null ? undefined : `Current pane split, ${anchorDescription(options.anchor)}`
  }) as const

/**
 * The drag handle between two panes, which is also their spacer; its parent
 * is the scaffold. The pane scaffolds of this subpath draw it themselves.
 *
 * @category components
 * @since 0.4.0
 */
export const PaneDragHandle = <M>(h: Html.H<M>, options: PaneDragHandleOptions<M>) =>
  h.div
    .key("drag-handle")
    .class("md-pane-drag-handle")
    .attrs(dragHandleAttrs(options))
    .onMount(TrackPaneDrag({ revision: options.revision }).pipe(Mount.map(options.onReport)))
    .on("keydown", ({ key }) => options.onKey(key), { preventDefault: true })
