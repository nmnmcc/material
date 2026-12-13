/**
 * Toolbar: a docked or floating container of actions for the current page.
 *
 * @see https://m3.material.io/components/toolbars/specs
 *
 * **Anatomy** A `role="toolbar"` container of `<button>` items: icon
 * buttons (standard, filled or tonal; narrow, default or wide), toggleable
 * icon buttons and toggleable buttons. A floating toolbar can pair with a FAB.
 *
 * **Behaviour** A view function: selection is the caller's, presses arrive as
 * the caller's messages. The kit `Toolbar` keeps the focused item, so two
 * toolbars in one view need distinct `key`s. `expanded: false` folds a
 * floating toolbar into its FAB; `hidden` moves a toolbar off screen.
 *
 * **Accessibility** Named by `label`. One tab stop; the arrow keys of the
 * orientation move between items, Home and End to the ends. Disabled items
 * stay focusable and do nothing. Toggles report `aria-pressed`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Toolbar, ToolbarItem } from "@nmnmcc/material/Toolbar"
 *
 * const EditorMessage = UiSchema.TaggedEnum({ ClickedLink: {}, ToggledBold: { selected: Schema.Boolean } })
 *
 * export const Editor = Html.component({
 *   name: "Editor",
 *   model: Schema.Struct({ bold: Schema.Boolean, links: Schema.Number }),
 *   message: EditorMessage
 * }).make({
 *   init: () => ({ bold: false, links: 0 }),
 *   update: {
 *     ClickedLink: ($) => $.evolve({ links: $.model.links + 1 }),
 *     ToggledBold: ($, { selected }) => $.evolve({ bold: selected })
 *   },
 *   view: (h, model) =>
 *     Toolbar(h, {
 *       label: "Formatting",
 *       items: [
 *         ToolbarItem.ToggleIconButton({
 *           id: "bold",
 *           icon: "format_bold",
 *           label: "Bold",
 *           selected: model.bold,
 *           onToggle: (selected) => EditorMessage.ToggledBold({ selected })
 *         }),
 *         ToolbarItem.IconButton({
 *           id: "link",
 *           icon: "link",
 *           label: "Insert link",
 *           onPress: EditorMessage.ClickedLink()
 *         })
 *       ]
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Toggle, Toolbar as KitToolbar } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The color scheme: `standard` (surface container) or `vibrant` (primary container).
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarColor = Schema.Literals(["standard", "vibrant"])

/**
 * A toolbar color scheme: standard or vibrant.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarColor = typeof ToolbarColor.Type

/**
 * Docked to the bottom of the window, or floating above the content.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarConfiguration = Schema.Literals(["docked", "floating"])

/**
 * Where a toolbar sits: docked or floating.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarConfiguration = typeof ToolbarConfiguration.Type

/**
 * The direction the items run in; only floating toolbars run vertically.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarOrientation = Schema.Literals(["horizontal", "vertical"])

/**
 * The direction a toolbar's items run in.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarOrientation = typeof ToolbarOrientation.Type

/**
 * The size of a floating toolbar's FAB: 56dp, or the 80dp medium FAB.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarFabSize = Schema.Literals(["default", "medium"])

/**
 * The size of the FAB beside a floating toolbar.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarFabSize = typeof ToolbarFabSize.Type

/**
 * The color style of an icon button: `filled` and `tonal` emphasise one action.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarButtonStyle = Schema.Literals(["standard", "filled", "tonal"])

/**
 * The color style of a toolbar icon button.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarButtonStyle = typeof ToolbarButtonStyle.Type

/**
 * The width of an icon button: 32, 40 or 52dp.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ToolbarButtonWidth = Schema.Literals(["narrow", "default", "wide"])

/**
 * The width of a toolbar icon button.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarButtonWidth = typeof ToolbarButtonWidth.Type

/**
 * An icon button.
 *
 * - `label`: the accessible name.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToolbarIconButton<M> {
  readonly _tag: "IconButton"
  readonly id: string
  readonly icon: IconInput
  readonly label: string
  readonly onPress?: M | undefined
  readonly disabled?: boolean | undefined
  readonly style?: ToolbarButtonStyle | undefined
  readonly width?: ToolbarButtonWidth | undefined
}

/**
 * A toggleable icon button; `onToggle` reports the value asked for.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToolbarToggleIconButton<M> {
  readonly _tag: "ToggleIconButton"
  readonly id: string
  readonly icon: IconInput
  readonly label: string
  readonly selected: boolean
  readonly onToggle?: ((selected: boolean) => M) | undefined
  readonly disabled?: boolean | undefined
}

/**
 * A toggleable button with a label and an optional leading icon.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToolbarToggleButton<M> {
  readonly _tag: "ToggleButton"
  readonly id: string
  readonly label: string
  readonly icon?: IconInput | undefined
  readonly selected: boolean
  readonly onToggle?: ((selected: boolean) => M) | undefined
  readonly disabled?: boolean | undefined
}

/**
 * One item of a toolbar, built with `ToolbarItem`.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarItem<M> = ToolbarIconButton<M> | ToolbarToggleIconButton<M> | ToolbarToggleButton<M>

/**
 * Constructors of toolbar items.
 *
 * @category utils
 * @since 0.1.0
 */
export const ToolbarItem = {
  IconButton: <M>(options: Omit<ToolbarIconButton<M>, "_tag">): ToolbarIconButton<M> => ({
    _tag: "IconButton",
    ...options
  }),
  ToggleIconButton: <M>(options: Omit<ToolbarToggleIconButton<M>, "_tag">): ToolbarToggleIconButton<M> => ({
    _tag: "ToggleIconButton",
    ...options
  }),
  ToggleButton: <M>(options: Omit<ToolbarToggleButton<M>, "_tag">): ToolbarToggleButton<M> => ({
    _tag: "ToggleButton",
    ...options
  })
} as const

/**
 * The FAB of a floating toolbar, colored to match the toolbar's scheme.
 *
 * - `label`: the accessible name.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToolbarFab<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress?: M | undefined
  readonly size?: ToolbarFabSize | undefined
}

/**
 * What a toolbar takes.
 *
 * - `label`: the accessible name.
 * - `key`: tells two toolbars of one view apart.
 * - `hidden`: moves the toolbar off screen, for hide-on-scroll.
 * - `expanded`: `false` folds a floating toolbar into its `fab`.
 * - `elevated`: `false` drops a floating toolbar's shadow over a distinct background.
 *
 * @category models
 * @since 0.1.0
 */
export type ToolbarOptions<M> = {
  readonly label: string
  readonly items: ReadonlyArray<ToolbarItem<M>>
  readonly color?: ToolbarColor | undefined
  readonly key?: string | undefined
  readonly disabled?: boolean | undefined
  readonly hidden?: boolean | undefined
} & (
  | {
      readonly configuration: "docked"
      readonly orientation?: "horizontal" | undefined
      readonly fab?: undefined
      readonly expanded?: undefined
      readonly elevated?: undefined
    }
  | {
      readonly configuration?: "floating" | undefined
      readonly orientation?: ToolbarOrientation | undefined
      readonly fab?: ToolbarFab<M> | undefined
      readonly expanded?: boolean | undefined
      readonly elevated?: boolean | undefined
    }
)

/**
 * The children of an `md-toolbar-button`: state layer, 48dp touch target and
 * icon. App bars draw their icon actions with it too.
 *
 * @category components
 * @since 0.1.0
 */
export const toolbarIconButtonContent = <M>(h: Html.H<M>, icon: IconInput, filled: boolean) => [
  Ripple(h),
  TouchTarget(h),
  Icon(h, icon, { filled }).class("md-toolbar-button__icon")
]

/**
 * A toolbar.
 *
 * @category components
 * @since 0.1.0
 */
export const Toolbar = <M>(h: Html.H<M>, options: ToolbarOptions<M>) => {
  const configuration = options.configuration ?? "floating"
  const orientation = configuration === "docked" ? "horizontal" : (options.orientation ?? "horizontal")
  const color = options.color ?? "standard"
  const elevated = configuration === "floating" && options.elevated !== false

  const bar = KitToolbar(h, {
    key: options.key,
    props: {
      items: options.items.map((item) => ({ value: item.id, disabled: item.disabled === true })),
      orientation,
      disabled: options.disabled === true
    },
    view: (toolbar) => {
      const drawItem = (item: ToolbarItem<M>) => {
        switch (item._tag) {
          case "IconButton": {
            const element = h.button
              .key(item.id)
              .class(
                "md-toolbar-button",
                "md-interactive",
                `md-toolbar-button--${item.style ?? "standard"}`,
                `md-toolbar-button--${item.width ?? "default"}`
              )
              .attr("aria-label", item.label)
              .children(...toolbarIconButtonContent(h, item.icon, false))
            return toolbar.button({
              element: item.onPress === undefined ? element : element.on("click", item.onPress),
              value: item.id
            })
          }
          case "ToggleIconButton": {
            const onToggle = item.onToggle
            return Toggle(h, {
              element: toolbar.button({
                element: h.button
                  .key(item.id)
                  .class("md-toolbar-button", "md-toolbar-button--toggle", "md-interactive")
                  .attr("aria-label", item.label)
                  .children(...toolbarIconButtonContent(h, item.icon, item.selected)),
                value: item.id
              }),
              props: { pressed: item.selected },
              onToggle: onToggle === undefined ? undefined : ({ pressed }) => onToggle(pressed)
            })
          }
          case "ToggleButton": {
            const onToggle = item.onToggle
            return Toggle(h, {
              element: toolbar.button({
                element: h.button
                  .key(item.id)
                  .class("md-toolbar-toggle-button", "md-interactive")
                  .children(
                    Ripple(h),
                    item.icon === undefined
                      ? null
                      : Icon(h, item.icon, { filled: item.selected }).class("md-toolbar-toggle-button__icon"),
                    h.span.class("md-toolbar-toggle-button__label").children(item.label)
                  ),
                value: item.id
              }),
              props: { pressed: item.selected },
              onToggle: onToggle === undefined ? undefined : ({ pressed }) => onToggle(pressed)
            })
          }
        }
      }
      return toolbar
        .root(
          h.div
            .class("md-toolbar", `md-toolbar--${configuration}`, `md-toolbar--${color}`)
            .attrs({ "aria-label": options.label, "data-elevated": elevated ? "" : undefined })
        )
        .children(
          options.items.flatMap((item, index) => {
            // Docked items are spread by spacers that grow from 4 to 32dp.
            const spacer =
              configuration === "docked" && index > 0
                ? [h.span.key(`spacer-${item.id}`).class("md-toolbar__spacer").attr("aria-hidden", "true")]
                : []
            return [...spacer, drawItem(item)]
          })
        )
    }
  })

  const fab = configuration === "floating" ? options.fab : undefined
  const hidden = options.hidden === true
  const frame = h.div
    .class("md-toolbar-frame", `md-toolbar-frame--${configuration}`, `md-toolbar-frame--${orientation}`)
    .attrs({ "data-hidden": hidden ? "" : undefined, inert: hidden ? "" : undefined })
  if (fab === undefined) return frame.children(bar)
  const expanded = options.expanded !== false
  const fabButton = h.button
    .class("md-toolbar-fab", "md-interactive", `md-toolbar-fab--${color}`, `md-toolbar-fab--${fab.size ?? "default"}`)
    .attrs({ type: "button", "aria-label": fab.label })
    .children(Ripple(h), Icon(h, fab.icon).class("md-toolbar-fab__icon"))
  return frame
    .class("md-toolbar-frame--with-fab")
    .attr("data-expanded", expanded ? "" : undefined)
    .children(
      h.div
        .class("md-toolbar-frame__collapsible")
        .attr("inert", expanded ? undefined : "")
        .children(bar),
      fab.onPress === undefined ? fabButton : fabButton.on("click", fab.onPress)
    )
}
