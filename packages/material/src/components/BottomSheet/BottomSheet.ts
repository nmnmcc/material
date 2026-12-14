/**
 * Bottom sheet: supplementary content anchored to the bottom of the window.
 *
 * @see https://m3.material.io/components/bottom-sheets/specs
 *
 * **Anatomy** A container (at most 640dp wide) with a header holding the drag
 * handle, and the `content` slot, which scrolls. A modal sheet has a scrim.
 *
 * **Behaviour** Built on the kit `Drawer`. The caller owns `open` and
 * `snapPoint`; a swipe, Escape, the scrim, the handle and Android's back
 * gesture emit `RequestedClose` or `Snapped`, which the caller may refuse.
 * A modal sheet without `snapPoints` opens at its content's height while that
 * is at most half the window. Taller, it opens at half the window and can be
 * pulled up to its full height, where the content scrolls: the sheet then
 * keeps its own two detents, `0.5` and `1`, reports a move with `Snapped`,
 * and opens at `0.5` again next time (guidelines, Visibility; Compose's
 * `ModalBottomSheet`, whose `PartiallyExpanded` exists only for a sheet taller
 * than half the window).
 *
 * **Accessibility** A dialog named by `label`; a modal one traps focus. The
 * handle is a button: it cycles the detents (also ArrowUp, ArrowDown, Home,
 * End), announced by a status, or closes a sheet without detents. A click on
 * the handle does the same, and a drag from it moves the sheet.
 *
 * @example
 * ```ts
 * import { BottomSheet } from "@nmnmcc/material/BottomSheet"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const ShareMessage = UiSchema.TaggedEnum({ ClickedShare: {}, RequestedCloseSheet: {} })
 *
 * export const Share = Html.component({
 *   name: "Share",
 *   model: Schema.Struct({ open: Schema.Boolean }),
 *   message: ShareMessage
 * }).make({
 *   init: () => ({ open: false }),
 *   update: {
 *     ClickedShare: ($) => $.evolve({ open: true }),
 *     RequestedCloseSheet: ($) => $.evolve({ open: false })
 *   },
 *   view: (h, model) =>
 *     h.div.children(
 *       h.button.on("click", ShareMessage.ClickedShare()).children("Share"),
 *       BottomSheet(h, {
 *         props: { open: model.open, label: "Share" },
 *         slots: { content: h.p.children("Send to a contact") },
 *         onEmit: {
 *           RequestedClose: () => ShareMessage.RequestedCloseSheet(),
 *           Snapped: () => undefined,
 *           Settled: () => undefined
 *         }
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerDismissReason, DrawerSnapPoint } from "effect/ui/kit"

/**
 * What a bottom sheet takes.
 *
 * - `modal`: `true` by default; a standard sheet leaves the page usable.
 * - `snapPoints`, `snapPoint`: the detents from lowest to tallest, and the
 *   current one. Left out, a modal sheet taller than half the window keeps
 *   its own, `0.5` and `1`.
 * - `snapLabels`: what the status announces at each detent.
 * - `handleLabel`: the handle's name, `"Drag handle"` by default.
 * - `showDragHandle`: `true` by default.
 * - `disablePointerDismissal`: a press on the scrim asks nothing.
 *
 * @category schemas
 * @since 0.1.0
 */
export const BottomSheetProps = Schema.Struct({
  open: Schema.Boolean,
  label: Schema.String,
  modal: Schema.optional(Schema.Boolean),
  snapPoints: Schema.optional(Schema.Array(DrawerSnapPoint)),
  snapPoint: Schema.optional(Schema.NullOr(DrawerSnapPoint)),
  snapLabels: Schema.optional(Schema.Array(Schema.String)),
  handleLabel: Schema.optional(Schema.String),
  showDragHandle: Schema.optional(Schema.Boolean),
  disablePointerDismissal: Schema.optional(Schema.Boolean)
})

/**
 * The props of `BottomSheet`, as its caller passes them.
 *
 * @category models
 * @since 0.1.0
 */
export type BottomSheetProps = typeof BottomSheetProps.Type

/**
 * The kit drawer's reports, and input on the handle.
 *
 * @category events
 * @since 0.1.0
 */
export const BottomSheetMessage = UiSchema.TaggedEnum({
  RequestedCloseDrawer: { reason: DrawerDismissReason },
  SnappedDrawer: { snapPoint: DrawerSnapPoint },
  SettledDrawer: { open: Schema.Boolean },
  PressedHandleKey: { key: Schema.String },
  PressedGrip: { x: Schema.Finite, y: Schema.Finite },
  ReleasedGrip: { x: Schema.Finite, y: Schema.Finite },
  MeasuredSheet: { tall: Schema.Boolean }
})

/**
 * A message of the bottom sheet.
 *
 * @category events
 * @since 0.1.0
 */
export type BottomSheetMessage = typeof BottomSheetMessage.Type

/**
 * Requests to close or to rest at another detent, and the end of a motion.
 *
 * @category events
 * @since 0.1.0
 */
export const BottomSheetEvents = UiSchema.TaggedEnum({
  RequestedClose: { reason: DrawerDismissReason },
  Snapped: { snapPoint: DrawerSnapPoint },
  Settled: { open: Schema.Boolean }
})

/**
 * An event the bottom sheet reports to its caller.
 *
 * @category events
 * @since 0.1.0
 */
export type BottomSheetEvents = typeof BottomSheetEvents.Type

/**
 * The detents a modal sheet without `snapPoints` keeps for content taller
 * than half the window: half the window, then its full height.
 */
const OWN_DETENTS: ReadonlyArray<DrawerSnapPoint> = [0.5, 1]

/** The detents the sheet rests at, and the current one: the caller's, or its own. */
interface Detents {
  readonly points: ReadonlyArray<DrawerSnapPoint>
  readonly current: DrawerSnapPoint | null
}

const detentsOf = (props: BottomSheetProps, model: BottomSheetModel): Detents =>
  props.snapPoints !== undefined
    ? { points: props.snapPoints, current: props.snapPoint ?? null }
    : props.modal !== false && model.tall
      ? { points: OWN_DETENTS, current: model.detent }
      : { points: [], current: null }

/** The index of the detent the sheet rests at, in `points` order. */
const detentIndex = ({ current, points }: Detents): number => {
  const index = points.findIndex((point) => Object.is(point, current ?? points[0]))
  return index === -1 ? 0 : index
}

/** The detent a key on the handle moves to, if it moves. */
const detentFor = (detents: Detents, key: string): DrawerSnapPoint | undefined => {
  const points = detents.points
  if (points.length < 2) return undefined
  const current = detentIndex(detents)
  const next =
    key === "ArrowUp"
      ? Math.min(current + 1, points.length - 1)
      : key === "ArrowDown"
        ? Math.max(current - 1, 0)
        : key === "Home"
          ? 0
          : key === "End"
            ? points.length - 1
            : current
  return next === current ? undefined : points[next]
}

/** The detent the sheet stores after a move: only one it keeps itself. */
const ownDetent = (props: BottomSheetProps, snapPoint: DrawerSnapPoint): DrawerSnapPoint | null =>
  props.snapPoints === undefined ? snapPoint : null

const handleKeys = new Set(["ArrowUp", "ArrowDown", "Home", "End"])

const statusOf = (props: BottomSheetProps, detents: Detents): string => {
  const index = detentIndex(detents)
  return props.snapLabels?.[index] ?? (index === detents.points.length - 1 ? "Expanded" : "Partially expanded")
}

/**
 * What the sheet keeps: a press on the handle, whether it is taller than half
 * the window, and the detent it rests at when it keeps its own.
 *
 * @category models
 * @since 0.1.0
 */
export const BottomSheetModel = Schema.Struct({
  press: Schema.NullOr(Schema.Struct({ x: Schema.Finite, y: Schema.Finite })),
  tall: Schema.Boolean,
  detent: Schema.NullOr(DrawerSnapPoint)
})

/**
 * The state of a bottom sheet.
 *
 * @category models
 * @since 0.1.0
 */
export type BottomSheetModel = typeof BottomSheetModel.Type

/**
 * Reports whether the sheet is taller than half its viewport, the window, and
 * again whenever either resizes. A modal sheet without `snapPoints` carries
 * it on its content.
 *
 * @category mounts
 * @since 0.1.0
 */
export const MeasureBottomSheet = Mount.makeStream("MeasureBottomSheet", {}, (node: HTMLElement) =>
  Stream.callback<BottomSheetMessage>(
    Effect.fnUntraced(function* (queue) {
      const sheet = node.closest<HTMLElement>(".md-bottom-sheet")
      const viewport = sheet?.parentElement ?? null
      const view = node.ownerDocument.defaultView
      if (sheet === null || viewport === null || view === null) return
      let last: boolean | null = null
      const report = () => {
        const tall = sheet.offsetHeight > viewport.offsetHeight / 2
        if (tall === last) return
        last = tall
        Queue.offerUnsafe(queue, BottomSheetMessage.MeasuredSheet({ tall }))
      }
      report()
      if (view.ResizeObserver === undefined) return
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new view.ResizeObserver(report)
          observer.observe(sheet)
          observer.observe(viewport)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect())
      )
    })
  )
)

/** How far a pointer may move on the handle and still count as a click, in pixels. */
const CLICK_SLOP = 4

/**
 * The bottom sheet, with a `content` slot; give it a `key` when the parent
 * draws more than one.
 *
 * @category components
 * @since 0.1.0
 */
export const BottomSheet = Html.component({
  name: "BottomSheet",
  props: BottomSheetProps,
  model: BottomSheetModel,
  message: BottomSheetMessage,
  events: BottomSheetEvents,
  slots: ["content"]
}).make({
  init: () => ({ press: null, tall: false, detent: null }),
  update: {
    RequestedCloseDrawer: ($, { reason }) => $.emit(BottomSheetEvents.RequestedClose({ reason })),
    // A detent the sheet keeps itself it stores; either way the caller hears it.
    SnappedDrawer: ($, { snapPoint }) =>
      $.evolve({ detent: ownDetent($.props, snapPoint) }).emit(BottomSheetEvents.Snapped({ snapPoint })),
    // A sheet that keeps its own detents opens at the lowest again.
    SettledDrawer: ($, { open }) =>
      $.evolve({ detent: open ? $.model.detent : null }).emit(BottomSheetEvents.Settled({ open })),
    PressedHandleKey: ($, { key }) => {
      const snapPoint = detentFor(detentsOf($.props, $.model), key)
      return snapPoint === undefined
        ? $.model
        : $.evolve({ detent: ownDetent($.props, snapPoint) }).emit(BottomSheetEvents.Snapped({ snapPoint }))
    },
    PressedGrip: ($, { x, y }) => $.evolve({ press: { x, y } }),
    // A release where the press began is a click; anything further was a drag.
    ReleasedGrip: ($, { x, y }) => {
      const press = $.model.press
      if (press === null || Math.hypot(x - press.x, y - press.y) > CLICK_SLOP) return $.evolve({ press: null })
      const detents = detentsOf($.props, $.model)
      const points = detents.points
      if (points.length < 2) {
        return $.evolve({ press: null }).emit(BottomSheetEvents.RequestedClose({ reason: "close-press" }))
      }
      const next = points[(detentIndex(detents) + 1) % points.length]!
      return $.evolve({ press: null, detent: ownDetent($.props, next) }).emit(
        BottomSheetEvents.Snapped({ snapPoint: next })
      )
    },
    // Content that no longer fills half the window gives up the detents; grown
    // again, the sheet starts at half.
    MeasuredSheet: ($, { tall }) => $.evolve({ tall, detent: tall ? $.model.detent : null })
  },
  view: (h, model) => {
    const props = h.props
    const modal = props.modal !== false
    const own = detentsOf(props, model)
    const detents = own.points.length >= 2
    // Only a modal sheet without the caller's detents needs to know its height.
    const measured = modal && props.snapPoints === undefined
    return Drawer(h, {
      props: {
        open: props.open,
        swipeDirection: "down",
        modal,
        // Opening or closing a standard sheet leaves focus where it is.
        initialFocus: modal,
        finalFocus: modal,
        // A standard sheet coexists with the page: neither presses outside
        // nor focus leaving it ask to close.
        disablePointerDismissal: !modal || props.disablePointerDismissal === true,
        snapPoints: own.points.length === 0 ? undefined : own.points,
        snapPoint: own.current
      },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: ({ reason }) => BottomSheetMessage.RequestedCloseDrawer({ reason }),
        Snapped: ({ snapPoint }) => BottomSheetMessage.SnappedDrawer({ snapPoint }),
        Settled: ({ open }) => BottomSheetMessage.SettledDrawer({ open })
      },
      view: (drawer) => {
        const content = drawer.content(h.div.class("md-bottom-sheet__content"))
        const bar = h.span.class("md-bottom-sheet__handle-bar").attr("aria-hidden", "true")
        const button = h.button.class("md-bottom-sheet__handle")
        // The grip takes the pointer: a mouse can't drag from a button, but can from a span over it.
        const grip = h.span
          .class("md-bottom-sheet__grip")
          .attr("aria-hidden", "true")
          .on("pointerdown", ({ button: mouseButton, x, y }) =>
            mouseButton === 0 ? BottomSheetMessage.PressedGrip({ x, y }) : undefined
          )
        const handle =
          props.showDragHandle === false
            ? null
            : [
                (detents ? drawer.snapTrigger(button) : drawer.close(button))
                  .attr("aria-label", props.handleLabel ?? "Drag handle")
                  .on(
                    "keydown",
                    ({ key }) => (handleKeys.has(key) ? BottomSheetMessage.PressedHandleKey({ key }) : undefined),
                    {
                      preventDefault: true
                    }
                  )
                  .children(bar),
                grip,
                detents ? drawer.snapStatus(h.div.class("md-visually-hidden")).children(statusOf(props, own)) : null
              ]
        return h.div.class("md-bottom-sheet-host").children(
          drawer.portal(h.div.class("md-bottom-sheet-portal"))?.children(
            modal
              ? drawer.backdrop(
                  h.div.class("md-bottom-sheet__scrim", detents ? "md-bottom-sheet__scrim--detents" : null)
                )
              : null,
            drawer
              .viewport(h.div.class("md-bottom-sheet__viewport", modal ? null : "md-bottom-sheet__viewport--standard"))
              .children(
                drawer
                  .popup(
                    h.div
                      .class("md-bottom-sheet", modal ? "md-bottom-sheet--modal" : "md-bottom-sheet--standard")
                      .attr("aria-label", props.label)
                      // The drawer captures the pointer on the sheet, so the grip's release arrives here.
                      .on("pointerup", ({ x, y }) =>
                        model.press === null ? undefined : BottomSheetMessage.ReleasedGrip({ x, y })
                      )
                  )
                  .children(
                    h.div
                      .class("md-bottom-sheet__header", detents && "md-bottom-sheet__header--resizable")
                      .children(handle),
                    (measured ? content.onMount(MeasureBottomSheet()) : content).children(h.slots.content)
                  )
              )
          )
        )
      }
    })
  }
})
