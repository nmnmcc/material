/**
 * Adaptive dialog: a full-screen dialog in compact windows, by width or by
 * height, that becomes a basic dialog in larger ones.
 *
 * @see https://m3.material.io/components/dialogs/guidelines
 *
 * **Anatomy** The library's `Dialog`, unchanged, in the variant the window
 * calls for. Its actions are given by role, so each variant places them as
 * the site asks: full-screen, the confirming action in the top bar and the
 * close button to dismiss; basic, the dismissing then the confirming action
 * at the end.
 *
 * **Behaviour** "Full-screen dialogs are for compact breakpoints only. For
 * medium and expanded breakpoints, use a basic dialog", and "dialogs can swap
 * variants as the breakpoint changes". A window of compact height, such as a
 * phone held sideways, is a compact window too (the breakpoints page's
 * compact class is the phone's, in either orientation), so the dialog is
 * full-screen there as well. The caller owns `open`; Escape, the scrim and the
 * close button send `onClose`. A dialog that is open when the window crosses
 * 600dp wide or 480dp high stays open and keeps focus while it swaps.
 *
 * **Accessibility** As `Dialog`: an `alertdialog` when basic and a `dialog`
 * when full-screen, named by the headline. Focus moves in, stays in and
 * returns.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { AdaptiveDialog } from "@nmnmcc/material/adaptive/AdaptiveDialog"
 * import { Button } from "@nmnmcc/material/Button"
 *
 * const EventMessage = UiSchema.TaggedEnum({ ClickedNew: {}, ClosedDialog: {}, ClickedSave: {} })
 *
 * export const Calendar = Html.component({
 *   name: "Calendar",
 *   model: Schema.Struct({ editing: Schema.Boolean }),
 *   message: EventMessage
 * }).make({
 *   init: () => ({ editing: false }),
 *   update: {
 *     ClickedNew: ($) => $.evolve({ editing: true }),
 *     ClosedDialog: ($) => $.evolve({ editing: false }),
 *     ClickedSave: ($) => $.evolve({ editing: false })
 *   },
 *   view: (h, model) =>
 *     h.div(
 *       Button(h, { label: "New event", onPress: EventMessage.ClickedNew() }),
 *       AdaptiveDialog(h, {
 *         open: model.editing,
 *         headline: "New event",
 *         content: [h.p("Pick a time and invite people.")],
 *         confirm: { label: "Save", onPress: EventMessage.ClickedSave() },
 *         dismiss: { label: "Cancel" },
 *         onClose: EventMessage.ClosedDialog()
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.4.0
 */
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Button } from "../../../components/Button/Button.ts"
import { Dialog, type DialogVariant } from "../../../components/Dialog/Dialog.ts"
import { Adaptive, type Breakpoint, type HeightBreakpoint } from "../../Breakpoint.ts"

/**
 * An action of an adaptive dialog.
 *
 * @category models
 * @since 0.4.0
 */
export interface AdaptiveDialogAction<M> {
  readonly label: string
  readonly onPress: M
  readonly disabled?: boolean | undefined
}

/**
 * What an adaptive dialog takes.
 *
 * - `confirm`: the action that completes the task, such as Save or Send.
 * - `dismiss`: the basic dialog's Cancel; it sends `onClose` unless given
 *   `onPress`. Full-screen, the close button takes its place.
 * - `onClose`: sent by Escape, the scrim, the close button and `dismiss`.
 * - `icon`: a hero icon above the headline of the basic dialog.
 * - `closeLabel`: the full-screen close button's name, `"Close"` by default.
 * - `onSettled`: sent when the enter or exit finishes.
 *
 * @category models
 * @since 0.4.0
 */
export interface AdaptiveDialogOptions<M, R = never> {
  readonly key?: string | undefined
  readonly open: boolean
  readonly headline: string
  readonly supportingText?: string | undefined
  readonly icon?: string | undefined
  readonly flush?: boolean | undefined
  readonly content?: View.Children<M, R> | undefined
  readonly confirm: AdaptiveDialogAction<M>
  readonly dismiss?: (Omit<AdaptiveDialogAction<M>, "onPress"> & { readonly onPress?: M | undefined }) | undefined
  readonly onClose: M
  readonly closeLabel?: string | undefined
  readonly onSettled?: ((open: boolean) => M) | undefined
}

/**
 * The dialog variant for a window: full-screen when its width or its height
 * is compact, basic otherwise.
 *
 * @category utils
 * @since 0.4.0
 */
export const dialogVariant = (breakpoint: Breakpoint, height: HeightBreakpoint = "medium"): DialogVariant =>
  breakpoint === "compact" || height === "compact" ? "fullScreen" : "basic"

/**
 * An adaptive dialog.
 *
 * @category components
 * @since 0.4.0
 */
export const AdaptiveDialog = <M, R = never>(h: Html.H<M>, options: AdaptiveDialogOptions<M, R>) => {
  const key = options.key ?? "dialog"
  // NoInfer: R comes from the caller's content, not from where the dialog is drawn.
  const content = (options.content ?? []) as View.Children<M, NoInfer<R>>
  const confirm = Button(h, {
    label: options.confirm.label,
    color: "text",
    disabled: options.confirm.disabled,
    onPress: options.confirm.onPress
  })
  const dismiss = options.dismiss
  return Adaptive(h, {
    key: `${key}-adaptive`,
    view: (adaptive) => {
      const variant = dialogVariant(adaptive.breakpoint, adaptive.window.height)
      // The wrapper adds no box (adaptive-dialog.css); it carries `root`.
      return adaptive.root(h.div.class("md-adaptive-dialog")).children(
        Dialog(h, {
          key,
          props: {
            open: options.open,
            headline: options.headline,
            supportingText: options.supportingText,
            icon: options.icon,
            flush: options.flush,
            closeLabel: options.closeLabel,
            variant
          },
          slots: {
            content,
            actions:
              variant === "fullScreen" || dismiss === undefined
                ? [confirm]
                : [
                    Button(h, {
                      label: dismiss.label,
                      color: "text",
                      disabled: dismiss.disabled,
                      onPress: dismiss.onPress ?? options.onClose
                    }),
                    confirm
                  ]
          },
          onEmit: {
            RequestedClose: () => options.onClose,
            Settled: ({ open }) => options.onSettled?.(open)
          }
        })
      )
    }
  })
}
