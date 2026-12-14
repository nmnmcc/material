/**
 * Dialog: a modal window that asks for a decision, basic or full-screen.
 *
 * @see https://m3.material.io/components/dialogs/specs
 *
 * **Anatomy** A container on a scrim: a header (hero icon, headline,
 * supporting text), a body holding the `content` slot, which scrolls between
 * dividers, and the `actions` slot at the end. A full-screen dialog has a top
 * bar (close button, headline, `actions`) over the body and, when the
 * `actionBar` slot has buttons, a 56dp bottom action bar across its width.
 *
 * **Behaviour** Built on the kit `Dialog` or `AlertDialog`. The caller owns
 * `open`; Escape, the scrim, the close button and Android's back gesture emit
 * `RequestedClose` with the reason, which the caller may refuse.
 *
 * **Accessibility** A basic dialog is an `alertdialog`, as the site asks on the
 * web; a full-screen one is a `dialog`. It is named by the headline and
 * described by the supporting text. Focus moves in, stays in and returns: put
 * `autofocus` on the least destructive action.
 *
 * **Deviations** The specs give no motion values; the enter and exit follow
 * material-web. The specs give the bottom action bar's height and width
 * alone: its buttons sit at the end, 8dp apart and 24dp from the edges, as
 * the dialog's other actions and padding do.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Button } from "@nmnmcc/material/Button"
 * import { Dialog } from "@nmnmcc/material/Dialog"
 *
 * const DraftMessage = UiSchema.TaggedEnum({ ClickedDelete: {}, ClosedDialog: {}, ClickedDiscard: {} })
 *
 * export const Draft = Html.component({
 *   name: "Draft",
 *   model: Schema.Struct({ confirming: Schema.Boolean }),
 *   message: DraftMessage
 * }).make({
 *   init: () => ({ confirming: false }),
 *   update: {
 *     ClickedDelete: ($) => $.evolve({ confirming: true }),
 *     ClosedDialog: ($) => $.evolve({ confirming: false }),
 *     ClickedDiscard: ($) => $.evolve({ confirming: false })
 *   },
 *   view: (h, model) =>
 *     h.div.children(
 *       Button(h, { label: "Delete", onPress: DraftMessage.ClickedDelete() }),
 *       Dialog(h, {
 *         props: { open: model.confirming, headline: "Discard draft?" },
 *         slots: {
 *           content: [],
 *           actions: [
 *             Button(h, { label: "Cancel", color: "text", onPress: DraftMessage.ClosedDialog() }),
 *             Button(h, { label: "Discard", color: "text", onPress: DraftMessage.ClickedDiscard() })
 *           ]
 *         },
 *         onEmit: { RequestedClose: () => DraftMessage.ClosedDialog(), Settled: () => undefined }
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog, Dialog as KitDialog, DialogDismissReason } from "effect/ui/kit"
import { Icon } from "../../Icon.ts"
import { IconButton } from "../IconButton/IconButton.ts"

/**
 * A floating `basic` dialog, or a `fullScreen` one.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DialogVariant = Schema.Literals(["basic", "fullScreen"])

/**
 * A dialog form: basic or full-screen.
 *
 * @category models
 * @since 0.1.0
 */
export type DialogVariant = typeof DialogVariant.Type

/**
 * What a dialog takes.
 *
 * - `supportingText`: describes the dialog; longer text belongs in the `content` slot.
 * - `icon`: a hero icon above the headline (basic only).
 * - `alert`: a press on the scrim asks nothing.
 * - `flush`: the content spans the full width, for lists.
 * - `label`: the accessible name when there is no headline.
 * - `closeLabel`: the full-screen close button's name, `"Close"` by default.
 *
 * @category schemas
 * @since 0.1.0
 */
export const DialogProps = Schema.Struct({
  open: Schema.Boolean,
  headline: Schema.optional(Schema.String),
  supportingText: Schema.optional(Schema.String),
  icon: Schema.optional(Schema.String),
  variant: Schema.optional(DialogVariant),
  alert: Schema.optional(Schema.Boolean),
  flush: Schema.optional(Schema.Boolean),
  disablePointerDismissal: Schema.optional(Schema.Boolean),
  label: Schema.optional(Schema.String),
  closeLabel: Schema.optional(Schema.String)
})

/**
 * The decoded props of `Dialog`.
 *
 * @category models
 * @since 0.1.0
 */
export type DialogProps = typeof DialogProps.Type

/**
 * What the kit dialog inside reports.
 *
 * @category events
 * @since 0.1.0
 */
export const DialogMessage = UiSchema.TaggedEnum({
  RequestedCloseDialog: { reason: DialogDismissReason },
  SettledDialog: { open: Schema.Boolean }
})

/**
 * One report of the kit dialog inside.
 *
 * @category events
 * @since 0.1.0
 */
export type DialogMessage = typeof DialogMessage.Type

/**
 * `RequestedClose` asks the caller to close, with the reason; `Settled` reports
 * that the enter or exit finished.
 *
 * @category events
 * @since 0.1.0
 */
export const DialogEvents = UiSchema.TaggedEnum({
  RequestedClose: { reason: DialogDismissReason },
  Settled: { open: Schema.Boolean }
})

/**
 * An event a dialog reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type DialogEvents = typeof DialogEvents.Type

const setFlag = (element: Element, name: string, on: boolean) => {
  if (element.hasAttribute(name) !== on) element.toggleAttribute(name, on)
}

/**
 * Sets `data-overflow-top` and `data-overflow-bottom` on a scroller's parent
 * from the two sentinels at the ends of its content.
 *
 * @category mounts
 * @since 0.1.0
 */
export const TrackScrollEdges = Mount.make("TrackScrollEdges", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const parent = node.parentElement
    const top = node.firstElementChild
    const bottom = node.lastElementChild
    if (parent === null || top === null || bottom === null || typeof IntersectionObserver === "undefined") {
      return Component.noop
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name = entry.target === top ? "data-overflow-top" : "data-overflow-bottom"
          setFlag(parent, name, !entry.isIntersecting)
        }
      },
      { root: node, threshold: 0 }
    )
    observer.observe(top)
    observer.observe(bottom)
    const dialog = parent.parentElement
    const setDialogHeight = () => {
      if (dialog !== null) dialog.style.setProperty("--_dialog-height", `${dialog.offsetHeight}px`)
    }
    setDialogHeight()
    const resizeObserver =
      dialog !== null && typeof ResizeObserver !== "undefined" ? new ResizeObserver(setDialogHeight) : null
    if (dialog !== null && resizeObserver !== null) resizeObserver.observe(dialog)
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        observer.disconnect()
        resizeObserver?.disconnect()
        parent.removeAttribute("data-overflow-top")
        parent.removeAttribute("data-overflow-bottom")
        dialog?.style.removeProperty("--_dialog-height")
      })
    )
    return Component.noop
  })
)

/**
 * The dialog, with `content` and `actions` slots, and `actionBar` for a
 * full-screen dialog's bottom action bar; give it a `key` when the parent
 * draws more than one.
 *
 * @category components
 * @since 0.1.0
 */
export const Dialog = Html.component({
  name: "Dialog",
  props: DialogProps,
  model: Schema.Null,
  message: DialogMessage,
  events: DialogEvents,
  slots: ["content", "actions", "actionBar"]
}).make({
  init: () => null,
  update: {
    RequestedCloseDialog: ($, { reason }) => $.emit(DialogEvents.RequestedClose({ reason })),
    SettledDialog: ($, { open }) => $.emit(DialogEvents.Settled({ open }))
  },
  view: (h) => {
    const props = h.props
    const fullScreen = props.variant === "fullScreen"
    const hero = !fullScreen && props.icon !== undefined
    const kit = props.alert === true ? AlertDialog : KitDialog
    return kit(h, {
      props: { open: props.open, disablePointerDismissal: props.disablePointerDismissal },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: ({ reason }) => DialogMessage.RequestedCloseDialog({ reason }),
        Settled: ({ open }) => DialogMessage.SettledDialog({ open })
      },
      view: (dialog) => {
        const headline =
          props.headline === undefined ? null : dialog.title(h.h2.class("md-dialog__headline")).children(props.headline)
        const supporting =
          props.supportingText === undefined
            ? null
            : dialog.description(h.p.class("md-dialog__supporting-text")).children(props.supportingText)
        const kitPopup = dialog.popup(
          h.div
            .class(
              "md-dialog",
              fullScreen ? "md-dialog--full-screen" : "md-dialog--basic",
              hero && "md-dialog--hero",
              props.flush === true && "md-dialog--flush"
            )
            .attr("aria-label", props.headline === undefined ? props.label : undefined)
        )
        // After the kit's own role: the site asks alertdialog for basic web dialogs.
        const popup = fullScreen ? kitPopup : kitPopup.attr("role", "alertdialog")
        // The body scrolls between two sentinels, which TrackScrollEdges watches for the dividers.
        const sentinel = h.span.class("md-dialog__sentinel").attr("aria-hidden", "true")
        const scrollRegion = (children: ReadonlyArray<typeof supporting | typeof h.slots.content>) =>
          h.div
            .class("md-dialog__body")
            .children(
              h.div.class("md-dialog__scroller").onMount(TrackScrollEdges()).children(sentinel, children, sentinel)
            )
        const body = fullScreen
          ? popup.children(
              h.div
                .class("md-dialog__top-bar")
                .children(
                  dialog.close(
                    IconButton(h, { icon: "close", ariaLabel: props.closeLabel ?? "Close" }).class("md-dialog__close")
                  ),
                  headline,
                  h.div.class("md-dialog__top-bar-actions").children(h.slots.actions)
                ),
              scrollRegion([supporting, h.slots.content]),
              h.div.class("md-dialog__action-bar").children(h.slots.actionBar)
            )
          : popup.children(
              h.div
                .class("md-dialog__header")
                .children(hero ? Icon(h, props.icon).class("md-dialog__icon") : null, headline, supporting),
              scrollRegion([h.slots.content]),
              h.div.class("md-dialog__actions").children(h.slots.actions)
            )
        // A view returns one node: the portal is absent while the dialog is closed.
        return h.div
          .class("md-dialog-host")
          .children(
            dialog
              .portal(h.div.class("md-dialog-portal"))
              ?.children(
                dialog.backdrop(h.div.class("md-dialog__scrim")),
                dialog.viewport(h.div.class("md-dialog__viewport")).children(body)
              )
          )
      }
    })
  }
})
