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
 *
 * **Accessibility** A dialog named by `label`; a modal one traps focus. The
 * handle is a button: it cycles the detents (also ArrowUp, ArrowDown, Home,
 * End), announced by a status, or closes a sheet without detents. A click on
 * the handle does the same, and a drag from it moves the sheet.
 *
 * **Deviations** Without `snapPoints` a modal sheet opens at its content's
 * height, not capped at half the window: pass `[0.5, 1]` for tall content.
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
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerDismissReason, DrawerSnapPoint } from "effect/ui/kit"

/**
 * What a bottom sheet takes.
 *
 * - `modal`: `true` by default; a standard sheet leaves the page usable.
 * - `snapPoints`, `snapPoint`: the detents from lowest to tallest, and the current one.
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
  ReleasedGrip: { x: Schema.Finite, y: Schema.Finite }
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

/** The index of the detent the sheet rests at, in `snapPoints` order. */
const detentIndex = (props: BottomSheetProps): number => {
  const points = props.snapPoints ?? []
  const index = points.findIndex((point) => Object.is(point, props.snapPoint ?? points[0]))
  return index === -1 ? 0 : index
}

/** The detent a key on the handle moves to, if it moves. */
const detentFor = (props: BottomSheetProps, key: string): DrawerSnapPoint | undefined => {
  const points = props.snapPoints ?? []
  if (points.length < 2) return undefined
  const current = detentIndex(props)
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

const handleKeys = new Set(["ArrowUp", "ArrowDown", "Home", "End"])

const statusOf = (props: BottomSheetProps): string => {
  const points = props.snapPoints ?? []
  const index = detentIndex(props)
  return props.snapLabels?.[index] ?? (index === points.length - 1 ? "Expanded" : "Partially expanded")
}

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
  model: Schema.Struct({ press: Schema.NullOr(Schema.Struct({ x: Schema.Finite, y: Schema.Finite })) }),
  message: BottomSheetMessage,
  events: BottomSheetEvents,
  slots: ["content"]
}).make({
  init: () => ({ press: null }),
  update: {
    RequestedCloseDrawer: ($, { reason }) => $.emit(BottomSheetEvents.RequestedClose({ reason })),
    SnappedDrawer: ($, { snapPoint }) => $.emit(BottomSheetEvents.Snapped({ snapPoint })),
    SettledDrawer: ($, { open }) => $.emit(BottomSheetEvents.Settled({ open })),
    PressedHandleKey: ($, { key }) => {
      const snapPoint = detentFor($.props, key)
      return snapPoint === undefined ? $.model : $.emit(BottomSheetEvents.Snapped({ snapPoint }))
    },
    PressedGrip: ($, { x, y }) => $.evolve({ press: { x, y } }),
    // A release where the press began is a click; anything further was a drag.
    ReleasedGrip: ($, { x, y }) => {
      const press = $.model.press
      const next = $.set({ press: null })
      if (press === null || Math.hypot(x - press.x, y - press.y) > CLICK_SLOP) return next
      const points = $.props.snapPoints ?? []
      return points.length < 2
        ? next.emit(BottomSheetEvents.RequestedClose({ reason: "close-press" }))
        : next.emit(BottomSheetEvents.Snapped({ snapPoint: points[(detentIndex($.props) + 1) % points.length]! }))
    }
  },
  view: (h, model) => {
    const props = h.props
    const modal = props.modal !== false
    const detents = (props.snapPoints?.length ?? 0) >= 2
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
        snapPoints: props.snapPoints,
        snapPoint: props.snapPoint
      },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: ({ reason }) => BottomSheetMessage.RequestedCloseDrawer({ reason }),
        Snapped: ({ snapPoint }) => BottomSheetMessage.SnappedDrawer({ snapPoint }),
        Settled: ({ open }) => BottomSheetMessage.SettledDrawer({ open })
      },
      view: (drawer) => {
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
                detents ? drawer.snapStatus(h.div.class("md-visually-hidden")).children(statusOf(props)) : null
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
                    drawer.content(h.div.class("md-bottom-sheet__content")).children(h.slots.content)
                  )
              )
          )
        )
      }
    })
  }
})
