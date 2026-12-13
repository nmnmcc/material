/**
 * FabMenu: a FAB that opens a list of related actions.
 *
 * @see https://m3.material.io/components/fab-menu/specs
 *
 * **Anatomy** A wrapper the size of the closed FAB, holding the FAB, which
 * discloses a `role="group"` of item buttons in a top layer popover and
 * becomes its close button.
 *
 * **Behaviour** Owns whether it is open; `initialOpen` seeds it. A pick closes
 * it and reports `Picked`. The menu isn't modal.
 *
 * **Accessibility** A disclosure, as the spec's focus order has it: focus
 * stays on the button when it opens, Tab goes on through the items from the
 * top, Enter and Space press, and Escape, a press outside or focus leaving
 * closes it.
 *
 * **Deviations** The movement between the two states follows Compose Material
 * 3, which the spec doesn't detail: the close button shrinks into the FAB's top
 * end corner and the items widen from the end edge, bottom up.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { FabMenu } from "@nmnmcc/material/FabMenu"
 *
 * const HomeMessage = UiSchema.TaggedEnum({ PickedCreate: { kind: Schema.String } })
 *
 * export const Home = Html.component({
 *   name: "Home",
 *   model: Schema.Struct({ creating: Schema.String }),
 *   message: HomeMessage
 * }).make({
 *   init: () => ({ creating: "" }),
 *   update: { PickedCreate: ($, { kind }) => $.evolve({ creating: kind }) },
 *   view: (h) =>
 *     FabMenu(h, {
 *       props: {
 *         icon: "add",
 *         ariaLabel: "Create",
 *         items: [
 *           { value: "note", label: "Note", icon: "note" },
 *           { value: "list", label: "Checklist", icon: "checklist" }
 *         ]
 *       },
 *       onEmit: { Picked: ({ value }) => HomeMessage.PickedCreate({ kind: value }) }
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { type FabColor, fabClasses, FabSize } from "../Fab/Fab.ts"
import { Icon, IconSource } from "../../Icon.ts"
import * as Motion from "../../Motion.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * The colors of a FAB menu: the container role for the FAB and the items,
 * the solid role for the close button.
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabMenuColor = Schema.Literals(["primary", "secondary", "tertiary"])

/**
 * The color family of a FAB menu.
 *
 * @category models
 * @since 0.1.0
 */
export type FabMenuColor = typeof FabMenuColor.Type

const IconValue = Schema.Union([Schema.String, IconSource])

/**
 * One action of a FAB menu: the `value` `Picked` reports, its label, an
 * optional icon, and whether it can be picked.
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabMenuItem = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  icon: Schema.optionalKey(IconValue),
  disabled: Schema.optionalKey(Schema.Boolean)
})

/**
 * One action of a FAB menu, as a plain object.
 *
 * @category models
 * @since 0.1.0
 */
export type FabMenuItem = typeof FabMenuItem.Type

/**
 * The props of a FAB menu.
 *
 * - `items`: the actions, top to bottom. M3 suggests two to six.
 * - `icon`: the closed FAB's icon.
 * - `ariaLabel`: the FAB's accessible name, which also names the menu; say what
 *   it opens.
 * - `color`: `primary` by default.
 * - `size`: the closed FAB's size, `default` (56dp) by default.
 * - `initialOpen`: starts open. Read only when the menu mounts.
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabMenuProps = Schema.Struct({
  items: Schema.Array(FabMenuItem),
  icon: IconValue,
  ariaLabel: Schema.String,
  color: Schema.optionalKey(FabMenuColor),
  size: Schema.optionalKey(FabSize),
  initialOpen: Schema.optionalKey(Schema.Boolean)
})

/**
 * The props a FAB menu receives from its parent.
 *
 * @category models
 * @since 0.1.0
 */
export type FabMenuProps = typeof FabMenuProps.Type

/**
 * What a FAB menu hears from its popover and its items.
 *
 * @category events
 * @since 0.1.0
 */
export const FabMenuMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  PickedItem: { value: Schema.String }
})

/**
 * What a FAB menu tells its parent: `Picked` with the item's `value`.
 *
 * @category events
 * @since 0.1.0
 */
export const FabMenuEvents = UiSchema.TaggedEnum({
  Picked: { value: Schema.String }
})

/**
 * Whether the menu is open.
 *
 * @category schemas
 * @since 0.1.0
 */
export const FabMenuModel = Schema.Struct({ open: Schema.Boolean })

const containerColor: { readonly [C in FabMenuColor]: FabColor } = {
  primary: "primaryContainer",
  secondary: "secondaryContainer",
  tertiary: "tertiaryContainer"
}

const sizeClass: { readonly [S in FabSize]: string } = {
  small: "md-fab-menu--xs",
  default: "md-fab-menu--s",
  medium: "md-fab-menu--m",
  large: "md-fab-menu--l"
}

/**
 * When the item of this rank (0 is the first to move) starts, in
 * milliseconds. Compose animates the number of visible items from none to all
 * with the slow effects spring, ending it once it is within one item of its
 * target.
 */
const staggerDelayMs = (rank: number, count: number) => {
  const target = Math.min(rank + 0.5, count - 1) / count
  let ms = 0
  while (Motion.position(Motion.expressive.slowEffects, ms / 1000) < target) ms++
  return ms
}

/**
 * A FAB menu. Place it with `FabMenu(h, { props, onEmit })`; position it on
 * the screen (usually 16dp from the bottom end corner) with the caller's
 * own layout.
 *
 * @category components
 * @since 0.1.0
 */
export const FabMenu = Html.component({
  name: "FabMenu",
  props: FabMenuProps,
  model: FabMenuModel,
  message: FabMenuMessage,
  events: FabMenuEvents
}).make({
  init: ($) => ({ open: $.props.initialOpen === true }),
  update: {
    RequestedOpenMenu: () => ({ open: true }),
    RequestedCloseMenu: () => ({ open: false }),
    PickedItem: ($, { value }) => $.set({ open: false }).emit(FabMenuEvents.Picked({ value }))
  },
  view: (h, model) => {
    const { items } = h.props
    const color = h.props.color ?? "primary"
    const count = items.length
    const wrapper = () => h.div.class("md-fab-menu", `md-fab-menu--${color}`, sizeClass[h.props.size ?? "default"])
    const fab = () =>
      h.button
        .class(...fabClasses(containerColor[color], h.props.size ?? "default"))
        .attr("aria-label", h.props.ariaLabel)
    return Popover(h, {
      // The close button keeps the focus; the items are next in the Tab order.
      props: { open: model.open, initialFocus: false, side: "top", align: "end", sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => FabMenuMessage.RequestedOpenMenu(),
        RequestedClose: () => FabMenuMessage.RequestedCloseMenu(),
        Settled: () => undefined
      },
      view: (popover) =>
        wrapper().children(
          popover
            .trigger({
              element: fab()
                .class("md-fab-menu__fab")
                .children(
                  Ripple(h),
                  Icon(h, h.props.icon, { filled: true }).class("md-fab-menu__fab-icon"),
                  Icon(h, "close").class("md-fab-menu__close-icon")
                )
            })
            .attr("aria-haspopup", undefined),
          popover.portal(h.div.class("md-fab-menu__portal"))?.children(
            popover.positioner(h.div.class("md-fab-menu__positioner")).children(
              popover
                .popup(
                  h.div.class("md-fab-menu__list").style({ "--_stagger": `${staggerDelayMs(count - 1, count)}ms` })
                )
                .attrs({ role: "group", "aria-label": h.props.ariaLabel })
                .children(
                  items.map((item, index) =>
                    h.button
                      .key(item.value)
                      .class("md-fab-menu__item", "md-interactive")
                      .style({
                        // Bottom up to open, top down to close.
                        "--_enter-delay": `${staggerDelayMs(count - 1 - index, count)}ms`,
                        "--_exit-delay": `${staggerDelayMs(index, count)}ms`
                      })
                      .attrs({
                        type: "button",
                        disabled: item.disabled === true ? "" : undefined,
                        "data-disabled": item.disabled === true ? "" : undefined
                      })
                      .on("click", FabMenuMessage.PickedItem({ value: item.value }))
                      .children(
                        Ripple(h),
                        item.icon === undefined
                          ? null
                          : Icon(h, item.icon, { filled: true }).class("md-fab-menu__item-icon"),
                        h.span.class("md-fab-menu__item-label").children(item.label)
                      )
                  )
                )
            )
          )
        )
    })
  }
})
