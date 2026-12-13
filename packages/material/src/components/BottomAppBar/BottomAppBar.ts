/**
 * BottomAppBar: the baseline bar of icon actions and a FAB at the bottom of
 * the window. M3 Expressive recommends the docked `Toolbar` instead.
 *
 * @see https://m3.material.io/components/toolbars/specs
 *
 * **Anatomy** An 80dp surface container bar: a `role="toolbar"` of adjacent
 * 48dp icon buttons 4dp from the start, and a 56dp FAB 16dp from the end. Sticky at the bottom of its scroll container.
 *
 * **Behaviour** A view function. `hidden` slides the bar below the edge; the
 * caller derives it from the content's scroll with `scrollBottomAppBar`.
 *
 * **Accessibility** The actions are one tab stop named by `label`, with the
 * arrow keys between them; the FAB is its own tab stop. Hidden, the bar is
 * inert.
 *
 * **Deviations** The site gives no FAB tokens; the FAB is secondary
 * container at level 0, as Compose's BottomAppBar defaults.
 *
 * @example
 * ```ts
 * import { BottomAppBar, initialBottomAppBarScroll, scrollBottomAppBar } from "@nmnmcc/material/BottomAppBar"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const NotesMessage = UiSchema.TaggedEnum({ ClickedDraw: {}, ClickedNewNote: {} })
 *
 * export const Notes = Html.component({
 *   name: "Notes",
 *   model: Schema.Struct({ drawings: Schema.Number, notes: Schema.Number }),
 *   message: NotesMessage
 * }).make({
 *   init: () => ({ drawings: 0, notes: 0 }),
 *   update: {
 *     ClickedDraw: ($) => $.evolve({ drawings: $.model.drawings + 1 }),
 *     ClickedNewNote: ($) => $.evolve({ notes: $.model.notes + 1 })
 *   },
 *   view: (h) =>
 *     BottomAppBar(h, {
 *       label: "Note actions",
 *       actions: [{ icon: "brush", label: "Draw", onPress: NotesMessage.ClickedDraw() }],
 *       fab: { icon: "add", label: "New note", onPress: NotesMessage.ClickedNewNote() }
 *     })
 * })
 *
 * // Scrolling down 120px hides the bar.
 * console.log(scrollBottomAppBar(initialBottomAppBarScroll, 120).hidden) // true
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Toolbar as KitToolbar } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"
import { toolbarIconButtonContent } from "../Toolbar/Toolbar.ts"

/**
 * The scroll state of a bottom app bar: the last scroll position and whether
 * it hides.
 *
 * @category schemas
 * @since 0.1.0
 */
export const BottomAppBarScroll = Schema.Struct({ top: Schema.Finite, hidden: Schema.Boolean })

/**
 * The scroll state from which a bottom app bar decides whether it hides.
 *
 * @category models
 * @since 0.1.0
 */
export type BottomAppBarScroll = typeof BottomAppBarScroll.Type

/**
 * The scroll state of content that hasn't scrolled: the bar shows.
 *
 * @category utils
 * @since 0.1.0
 */
export const initialBottomAppBarScroll: BottomAppBarScroll = { top: 0, hidden: false }

/**
 * The next scroll state for the content's scroll position `top`: hidden while
 * scrolling down, shown when scrolling up or at the top.
 *
 * @category utils
 * @since 0.1.0
 */
export const scrollBottomAppBar = (state: BottomAppBarScroll, top: number): BottomAppBarScroll => {
  const next = Math.max(0, top)
  const delta = next - state.top
  return {
    top: next,
    hidden: next === 0 ? false : delta > 0 ? true : delta < 0 ? false : state.hidden
  }
}

/**
 * An icon action, named by `label`.
 *
 * @category models
 * @since 0.1.0
 */
export interface BottomAppBarAction<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress?: M | undefined
  readonly disabled?: boolean | undefined
}

/**
 * What a bottom app bar takes.
 *
 * - `label`: the accessible name of the actions' toolbar.
 * - `actions`: up to four icon actions.
 * - `key`: tells two bars of one view apart.
 *
 * @category models
 * @since 0.1.0
 */
export interface BottomAppBarOptions<M> {
  readonly label: string
  readonly actions: ReadonlyArray<BottomAppBarAction<M>>
  readonly fab?: { readonly icon: IconInput; readonly label: string; readonly onPress?: M | undefined } | undefined
  readonly hidden?: boolean | undefined
  readonly key?: string | undefined
}

/**
 * A bottom app bar.
 *
 * @category components
 * @since 0.1.0
 */
export const BottomAppBar = <M>(h: Html.H<M>, options: BottomAppBarOptions<M>) => {
  const hidden = options.hidden === true
  const fab = options.fab
  const fabButton =
    fab === undefined
      ? null
      : (() => {
          const button = h.button
            .class("md-bottom-app-bar__fab", "md-interactive")
            .attrs({ type: "button", "aria-label": fab.label })
            .children(Ripple(h), Icon(h, fab.icon))
          return fab.onPress === undefined ? button : button.on("click", fab.onPress)
        })()
  return h.div
    .class("md-bottom-app-bar")
    .attrs({ "data-hidden": hidden ? "" : undefined, inert: hidden ? "" : undefined })
    .children(
      KitToolbar(h, {
        key: options.key,
        props: {
          items: options.actions.map((action, index) => ({ value: String(index), disabled: action.disabled === true }))
        },
        view: (toolbar) =>
          toolbar.root(h.div.class("md-bottom-app-bar__actions").attr("aria-label", options.label)).children(
            options.actions.map((action, index) => {
              const element = h.button
                .key(String(index))
                .class("md-toolbar-button", "md-interactive")
                .attr("aria-label", action.label)
                .children(...toolbarIconButtonContent(h, action.icon, false))
              return toolbar.button({
                element: action.onPress === undefined ? element : element.on("click", action.onPress),
                value: String(index)
              })
            })
          )
      }),
      fabButton
    )
}
