/**
 * Side sheet: supplementary content on the start or end edge of the window.
 *
 * @see https://m3.material.io/components/side-sheets/specs
 *
 * **Anatomy** A 256dp container (at most 400dp) with a header (back button,
 * headline, close button), the `content` slot, which scrolls, and the
 * `actions` slot under a divider. A standard sheet sits in the page's layout;
 * a modal one sits over a scrim, and may be `detached` from the edges.
 *
 * **Behaviour** Built on the kit `Drawer`. The caller owns `open`; the close
 * button, a swipe toward the edge, and for a modal sheet Escape, the scrim and
 * Android's back gesture emit `RequestedClose`, which the caller may refuse.
 * `side` is logical: right to left, an `end` sheet is on the left.
 *
 * **Accessibility** A dialog named by the headline; a modal one traps focus
 * and returns it.
 *
 * **Deviations** The width is the token's 256dp; the measurement diagram
 * draws 320dp. The divider is outline variant, as the colour roles list, not
 * the token's outline.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Button } from "@nmnmcc/material/Button"
 * import { SideSheet } from "@nmnmcc/material/SideSheet"
 *
 * const ResultsMessage = UiSchema.TaggedEnum({ ClickedFilters: {}, ClosedFilters: {} })
 *
 * export const Results = Html.component({
 *   name: "Results",
 *   model: Schema.Struct({ filtering: Schema.Boolean }),
 *   message: ResultsMessage
 * }).make({
 *   init: () => ({ filtering: false }),
 *   update: {
 *     ClickedFilters: ($) => $.evolve({ filtering: true }),
 *     ClosedFilters: ($) => $.evolve({ filtering: false })
 *   },
 *   view: (h, model) =>
 *     h.div(
 *       Button(h, { label: "Filters", icon: "filter_list", onPress: ResultsMessage.ClickedFilters() }),
 *       SideSheet(h, {
 *         props: { open: model.filtering, headline: "Filters" },
 *         slots: {
 *           content: h.p.children("Price, rating and distance"),
 *           actions: [Button(h, { label: "Apply", onPress: ResultsMessage.ClosedFilters() })]
 *         },
 *         onEmit: {
 *           RequestedClose: () => ResultsMessage.ClosedFilters(),
 *           RequestedBack: () => undefined,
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
import { DirectionProvider, Drawer, DrawerDismissReason } from "effect/ui/kit"
import { IconButton } from "../IconButton/IconButton.ts"

/**
 * The edge a side sheet sits on.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SideSheetSide = Schema.Literals(["start", "end"])

/**
 * The edge of the window a side sheet is attached to.
 *
 * @category models
 * @since 0.1.0
 */
export type SideSheetSide = typeof SideSheetSide.Type

/**
 * What a side sheet takes.
 *
 * - `modal`: `true` by default; a standard sheet sits in the page's layout.
 * - `side`: `"end"` (the default) or `"start"`, in the reading direction.
 * - `detached`: a modal sheet floats 16dp from the window edges.
 * - `showBack`: a back button, which emits `RequestedBack`.
 * - `backLabel`, `closeLabel`: `"Back"` and `"Close"` by default.
 * - `disablePointerDismissal`: a press on the scrim asks nothing.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SideSheetProps = Schema.Struct({
  open: Schema.Boolean,
  headline: Schema.String,
  modal: Schema.optional(Schema.Boolean),
  side: Schema.optional(SideSheetSide),
  detached: Schema.optional(Schema.Boolean),
  showBack: Schema.optional(Schema.Boolean),
  backLabel: Schema.optional(Schema.String),
  closeLabel: Schema.optional(Schema.String),
  disablePointerDismissal: Schema.optional(Schema.Boolean)
})

/**
 * What the caller passes a side sheet: its open state, headline and options.
 *
 * @category models
 * @since 0.1.0
 */
export type SideSheetProps = typeof SideSheetProps.Type

/**
 * The kit drawer's reports, the back button, and the CSS direction.
 *
 * @category events
 * @since 0.1.0
 */
export const SideSheetMessage = UiSchema.TaggedEnum({
  RequestedCloseDrawer: { reason: DrawerDismissReason },
  SettledDrawer: { open: Schema.Boolean },
  ClickedBack: {},
  /** The CSS direction where the sheet is drawn. */
  ReadCssDirection: { rtl: Schema.Boolean }
})

/**
 * A fact the side sheet reacts to internally.
 *
 * @category events
 * @since 0.1.0
 */
export type SideSheetMessage = typeof SideSheetMessage.Type

/**
 * Requests to close or go back, and the end of a motion.
 *
 * @category events
 * @since 0.1.0
 */
export const SideSheetEvents = UiSchema.TaggedEnum({
  RequestedClose: { reason: DrawerDismissReason },
  RequestedBack: {},
  Settled: { open: Schema.Boolean }
})

/**
 * A report from the side sheet to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type SideSheetEvents = typeof SideSheetEvents.Type

/**
 * Reads the CSS `direction` where the sheet is drawn, at once and on every
 * `dir` change: the swipe needs a physical edge.
 *
 * @category mounts
 * @since 0.1.0
 */
export const ReadDirection = Mount.makeStream("ReadSideSheetDirection", {}, (node: Element) =>
  Stream.callback<SideSheetMessage>(
    Effect.fnUntraced(function* (queue) {
      const view = node.ownerDocument.defaultView
      if (view === null) return
      const read = () =>
        Queue.offerUnsafe(
          queue,
          SideSheetMessage.ReadCssDirection({ rtl: view.getComputedStyle(node).direction === "rtl" })
        )
      read()
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new view.MutationObserver(read)
          observer.observe(node.ownerDocument.documentElement, { subtree: true, attributeFilter: ["dir"] })
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect())
      )
    })
  )
)

/**
 * The side sheet, with `content` and `actions` slots; give it a `key` when the
 * parent draws more than one.
 *
 * @category components
 * @since 0.1.0
 */
export const SideSheet = Html.component({
  name: "SideSheet",
  props: SideSheetProps,
  model: Schema.Struct({ rtl: Schema.Boolean }),
  message: SideSheetMessage,
  events: SideSheetEvents,
  slots: ["content", "actions"],
  reads: { direction: { provider: DirectionProvider, optional: true } }
}).make({
  init: () => ({ rtl: false }),
  update: {
    ReadCssDirection: ($, { rtl }) => $.evolve({ rtl }),
    RequestedCloseDrawer: ($, { reason }) => $.emit(SideSheetEvents.RequestedClose({ reason })),
    SettledDrawer: ($, { open }) => $.emit(SideSheetEvents.Settled({ open })),
    ClickedBack: ($) => $.emit(SideSheetEvents.RequestedBack())
  },
  view: (h, model) => {
    const props = h.props
    const modal = props.modal !== false
    const side = props.side ?? "end"
    const provided = h.reads.direction
    const rtl = provided === undefined ? model.rtl : provided.direction === "rtl"
    return Drawer(h, {
      props: {
        open: props.open,
        // The swipe needs the physical edge.
        swipeDirection: (side === "end") !== rtl ? "right" : "left",
        modal,
        // A standard sheet is part of the page: drawn in place, and neither
        // presses outside nor focus leaving it ask to close.
        topLayer: modal,
        // Opening or closing a standard sheet leaves focus where it is.
        initialFocus: modal,
        finalFocus: modal,
        disablePointerDismissal: !modal || props.disablePointerDismissal === true
      },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: ({ reason }) => SideSheetMessage.RequestedCloseDrawer({ reason }),
        Snapped: () => undefined,
        Settled: ({ open }) => SideSheetMessage.SettledDrawer({ open })
      },
      view: (drawer) =>
        h.div
          .class("md-side-sheet-host")
          .onMount(ReadDirection())
          .children(
            drawer
              .portal(h.div.class("md-side-sheet-portal", modal ? null : "md-side-sheet-portal--standard"))
              ?.children(
                modal ? drawer.backdrop(h.div.class("md-side-sheet__scrim")) : null,
                drawer
                  .viewport(
                    h.div.class(
                      "md-side-sheet__viewport",
                      `md-side-sheet__viewport--${side}`,
                      modal ? null : "md-side-sheet__viewport--standard"
                    )
                  )
                  .children(
                    drawer
                      .popup(
                        h.div.class(
                          "md-side-sheet",
                          modal ? "md-side-sheet--modal" : "md-side-sheet--standard",
                          `md-side-sheet--${side}`,
                          modal && props.detached === true && "md-side-sheet--detached"
                        )
                      )
                      .children(
                        h.div
                          .class("md-side-sheet__header", props.showBack === true && "md-side-sheet__header--back")
                          .children(
                            props.showBack === true
                              ? IconButton(h, {
                                  icon: "arrow_back",
                                  ariaLabel: props.backLabel ?? "Back",
                                  width: "narrow",
                                  onPress: SideSheetMessage.ClickedBack()
                                }).class("md-side-sheet__back")
                              : null,
                            drawer.title(h.h2.class("md-side-sheet__headline")).children(props.headline),
                            // The accessibility guidance requires a close affordance.
                            drawer.close(
                              IconButton(h, { icon: "close", ariaLabel: props.closeLabel ?? "Close" }).class(
                                "md-side-sheet__close"
                              )
                            )
                          ),
                        drawer.content(h.div.class("md-side-sheet__content")).children(h.slots.content),
                        h.div.class("md-side-sheet__actions").children(h.slots.actions)
                      )
                  )
              )
          )
    })
  }
})
