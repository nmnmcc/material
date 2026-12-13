/**
 * Snackbar: a brief message about a process, at the bottom of the window.
 *
 * @see https://m3.material.io/components/snackbar/specs
 *
 * **Anatomy** An inverse-surface container with the supporting text, an
 * optional text button and an optional close icon button. A long action moves
 * below the text (`longerAction`).
 *
 * **Behaviour** Snackbars are toasts of the kit's `ToastProvider`, shown one
 * at a time in order. Draw `Snackbars` inside the provider, given
 * `SnackbarProviderProps`. With an action a snackbar stays until acted on or
 * dismissed; otherwise it leaves after 4s or 10s, pausing while pointed at or
 * focused. The close button, Escape and a horizontal swipe dismiss it, and
 * the same `id` replaces its content.
 *
 * **Accessibility** A polite live region named "Notifications"; F6 moves
 * focus there and back. A snackbar never takes focus by itself.
 *
 * **Deviations** The specs give no maximum width; 600dp is Compose's. A page
 * with a FAB or a bottom bar raises snackbars with `--md-snackbar-bottom`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { ToastProvider } from "effect/ui/kit"
 * import { Button } from "@nmnmcc/material/Button"
 * import { show, SnackbarProviderProps, Snackbars } from "@nmnmcc/material/Snackbar"
 *
 * const InboxMessage = UiSchema.TaggedEnum({ ClickedArchive: {} })
 *
 * // A component inside the provider shows a snackbar by sending it a request.
 * const Inbox = Html.component({ name: "Inbox", model: Schema.Null, message: InboxMessage }).make({
 *   init: () => null,
 *   update: {
 *     ClickedArchive: ($) =>
 *       $.send(ToastProvider, show({ id: "archived", message: "Conversation archived", action: "Undo" }))
 *   },
 *   view: (h) => Button(h, { label: "Archive", onPress: InboxMessage.ClickedArchive() })
 * })
 *
 * const AppMessage = UiSchema.TaggedEnum({ ClickedUndo: { id: Schema.String } })
 *
 * export const App = Html.component({
 *   name: "App",
 *   model: Schema.Struct({ undone: Schema.Number }),
 *   message: AppMessage
 * }).make({
 *   init: () => ({ undone: 0 }),
 *   update: { ClickedUndo: ($) => $.evolve({ undone: $.model.undone + 1 }) },
 *   view: (h) =>
 *     ToastProvider(h, {
 *       props: SnackbarProviderProps,
 *       view: (toastProvider) =>
 *         h.div(Inbox(h, {}), Snackbars(h, toastProvider, { onAction: (id) => AppMessage.ClickedUndo({ id }) }))
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema } from "effect"
import { Command, type Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type ToastData, type ToastItem, Toaster, ToastProvider, type ToastProviderProps } from "effect/ui/kit"
import { Button } from "../Button/Button.ts"
import { Icon } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"
import { className } from "../../Typography.ts"

// ---------- Data ----------

/**
 * How long a snackbar stays once it appears.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SnackbarDuration = Schema.Literals(["short", "long", "indefinite"])

/**
 * How long a snackbar stays on screen before it leaves by itself.
 *
 * @category models
 * @since 0.1.0
 */
export type SnackbarDuration = typeof SnackbarDuration.Type

/**
 * The milliseconds of each duration; `0` never closes on its own.
 *
 * @category tokens
 * @since 0.1.0
 */
export const durationMillis: { readonly [D in SnackbarDuration]: number } = {
  short: 4000,
  long: 10000,
  indefinite: 0
}

/**
 * A snackbar, as a sender posts it.
 *
 * - `showClose`: adds a close icon button.
 * - `longerAction`: puts the action below the message.
 * - `duration`: `indefinite` by default with an action, `short` otherwise.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SnackbarData = Schema.Struct({
  id: Schema.String,
  message: Schema.String,
  action: Schema.optional(Schema.String),
  showClose: Schema.optional(Schema.Boolean),
  longerAction: Schema.optional(Schema.Boolean),
  duration: Schema.optional(SnackbarDuration)
})

/**
 * The content and timing of one snackbar.
 *
 * @category models
 * @since 0.1.0
 */
export type SnackbarData = typeof SnackbarData.Type

const durationOf = (data: SnackbarData): SnackbarDuration =>
  data.duration ?? (data.action === undefined ? "short" : "indefinite")

/**
 * A snackbar as the kit's toast, posted untimed: its timer starts when it
 * reaches the screen.
 *
 * @category utils
 * @since 0.1.0
 */
export const toToast = (data: SnackbarData): ToastData => ({
  id: data.id,
  title: data.message,
  ...(data.action === undefined ? {} : { description: data.action }),
  type: [
    durationOf(data),
    data.showClose === true ? "close" : undefined,
    data.longerAction === true && data.action !== undefined ? "stacked" : undefined
  ]
    .filter((word) => word !== undefined)
    .join(" "),
  timeout: 0
})

const words = (toast: ToastData) => (toast.type ?? "").split(" ")

/**
 * Reads a snackbar back from a toast that `toToast` made.
 *
 * @category utils
 * @since 0.1.0
 */
export const fromToast = (toast: ToastData): SnackbarData => {
  const type = words(toast)
  return {
    id: toast.id,
    message: toast.title ?? "",
    ...(toast.description === undefined ? {} : { action: toast.description }),
    showClose: type.includes("close"),
    longerAction: type.includes("stacked"),
    duration: type.includes("long") ? "long" : type.includes("indefinite") ? "indefinite" : "short"
  }
}

/**
 * The request that shows a snackbar: `$.send(ToastProvider, show(data))`.
 *
 * @category utils
 * @since 0.1.0
 */
export const show = (data: SnackbarData) => ({ _tag: "RequestedAdd" as const, toast: toToast(data) })

/**
 * The request that dismisses the snackbar `id`, shown or waiting:
 * `$.send(ToastProvider, dismiss(id))`.
 *
 * @category utils
 * @since 0.1.0
 */
export const dismiss = (id: string) => ({ _tag: "RequestedClose" as const, id })

/**
 * Shows a snackbar from an Effect service, through the kit's `Toaster`.
 *
 * @category utils
 * @since 0.1.0
 */
export const post = Effect.fnUntraced(function* (data: SnackbarData) {
  const toaster = yield* Toaster
  yield* toaster.add(toToast(data))
})

/**
 * The `ToastProvider` props for snackbars: nothing is limited or timed while
 * it waits, and a horizontal swipe dismisses.
 *
 * @category utils
 * @since 0.1.0
 */
export const SnackbarProviderProps: ToastProviderProps = {
  timeout: 0,
  limit: 64,
  swipeDirections: ["left", "right"]
}

// ---------- The timer of the snackbar on screen ----------

const SnackbarTimerMessage = UiSchema.TaggedEnum({
  Appeared: {}
})

const ReportAppeared = Command.make("ReportAppeared", {}, () => Effect.succeed(SnackbarTimerMessage.Appeared()))

/**
 * Starts the timer of the snackbar that reached the screen, by giving the
 * toast its timeout.
 *
 * @category components
 * @since 0.1.0
 */
export const SnackbarTimer = Html.component({
  name: "SnackbarTimer",
  props: Schema.Struct({ id: Schema.String, timeout: Schema.Finite }),
  model: Schema.Null,
  message: SnackbarTimerMessage
}).make({
  init: ($) => $.set(null).run(ReportAppeared.make()),
  update: {
    Appeared: ($) => $.send(ToastProvider, { _tag: "RequestedUpdate", id: $.props.id, timeout: $.props.timeout })
  },
  view: (h) => h.text("")
})

// ---------- Drawing ----------

type ToastParts =
  typeof ToastProvider extends Component.Headless<
    infer _P,
    infer _E,
    infer Parts,
    infer _R,
    infer _Rcv,
    infer _Sh,
    infer _SV,
    infer _Rp,
    infer _K,
    infer _M,
    infer _Msg,
    infer _L
  >
    ? Parts
    : never

/**
 * What a snackbar shows, for a static preview.
 *
 * @category models
 * @since 0.1.0
 */
export interface SnackbarOptions {
  readonly message: string
  readonly action?: string | undefined
  readonly showClose?: boolean | undefined
  readonly longerAction?: boolean | undefined
}

const typeOf = (options: SnackbarOptions) =>
  [
    options.showClose === true ? "close" : undefined,
    options.longerAction === true && options.action !== undefined ? "stacked" : undefined
  ]
    .filter((word) => word !== undefined)
    .join(" ")

const closeButton = <M>(h: Html.H<M>, label: string) =>
  h.button
    .class("md-snackbar__close", "md-interactive")
    .attrs({ type: "button", "aria-label": label })
    .children(Ripple(h), Icon(h, "close"))

const actionButton = <M>(h: Html.H<M>, label: string, onPress?: M) =>
  Button(h, { label, color: "text", onPress }).class("md-snackbar__action")

/**
 * A snackbar drawn without behaviour, for a static preview: the same
 * markup `Snackbars` draws.
 *
 * @category components
 * @since 0.1.0
 */
export const SnackbarSurface = <M>(h: Html.H<M>, options: SnackbarOptions) =>
  h.div
    .class("md-snackbar", className("bodyMedium"))
    .attr("data-type", typeOf(options))
    .children(
      h.div.class("md-snackbar__message").children(options.message),
      options.action === undefined && options.showClose !== true
        ? null
        : h.div
            .class("md-snackbar__actions")
            .children(
              options.action === undefined ? null : actionButton(h, options.action),
              options.showClose === true ? closeButton(h, "Dismiss") : null
            )
    )

/**
 * Where snackbars sit on wide windows: the guidelines allow either.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SnackbarAlignment = Schema.Literals(["center", "start"])

/**
 * The horizontal position of snackbars on wide windows.
 *
 * @category models
 * @since 0.1.0
 */
export type SnackbarAlignment = typeof SnackbarAlignment.Type

/**
 * How `Snackbars` draws.
 *
 * - `onAction`: the message a press on a snackbar's action sends, with its
 *   id. The press also dismisses it.
 * - `closeLabel`: the accessible name of the close buttons, "Dismiss" by
 *   default.
 * - `label`: the accessible name of the region, "Notifications" by default.
 * - `align`: `"center"` by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface SnackbarsOptions<M> {
  readonly onAction?: ((id: string) => M) | undefined
  readonly closeLabel?: string | undefined
  readonly label?: string | undefined
  readonly align?: SnackbarAlignment | undefined
}

/**
 * The snackbar on screen, and the ones leaving: the oldest snackbar that
 * isn't leaving shows once the last one has left.
 *
 * @category utils
 * @since 0.1.0
 */
export const onScreen = (toasts: ReadonlyArray<ToastItem>): ReadonlyArray<ToastItem> => {
  const leaving = toasts.filter((toast) => toast.transitionStatus === "ending")
  if (leaving.length > 0) return leaving
  const next = toasts.findLast((toast) => toast.transitionStatus !== "ending")
  return next === undefined ? [] : [next]
}

const timeoutOf = (toast: ToastItem) => {
  const type = words(toast)
  return type.includes("long")
    ? durationMillis.long
    : type.includes("indefinite")
      ? durationMillis.indefinite
      : durationMillis.short
}

/**
 * The viewport and the snackbar on screen, for a `ToastProvider` given
 * `SnackbarProviderProps`.
 *
 * @category components
 * @since 0.1.0
 */
export const Snackbars = <M>(h: Html.H<M>, toastProvider: ToastParts, options: SnackbarsOptions<M> = {}) =>
  toastProvider
    .viewport(
      h.div
        .class("md-snackbar-viewport", options.align === "start" && "md-snackbar-viewport--start")
        .attr("aria-label", options.label ?? "Notifications")
    )
    .children(
      onScreen(toastProvider.toasts).map((toast) => {
        const data = fromToast(toast)
        const timeout = timeoutOf(toast)
        return toastProvider
          .root({
            element: h.div.class("md-snackbar", "md-focus-ring", className("bodyMedium")),
            toast
          })
          .children(
            // Untimed while it waited: its timer starts now.
            toast.timeout === 0 && timeout > 0 && toast.transitionStatus !== "ending"
              ? SnackbarTimer(h, { key: `timer-${toast.id}`, props: { id: toast.id, timeout } })
              : null,
            toastProvider.title({ element: h.div.class("md-snackbar__message"), toast }).children(data.message),
            data.action === undefined && data.showClose !== true
              ? null
              : h.div.class("md-snackbar__actions").children(
                  data.action === undefined
                    ? null
                    : toastProvider.close({
                        // The action label is the toast's description: the
                        // snackbar's accessible description names its action.
                        element: toastProvider.description({
                          element: actionButton(h, data.action, options.onAction?.(toast.id)),
                          toast
                        }),
                        toast
                      }),
                  data.showClose === true
                    ? toastProvider.close({ element: closeButton(h, options.closeLabel ?? "Dismiss"), toast })
                    : null
                )
          )
      })
    )
