/**
 * Menu: a temporary surface of actions, links or selections.
 *
 * @see https://m3.material.io/components/menus/specs
 *
 * **Anatomy** The popup is the container; items are `MenuItem` rows with an
 * optional leading icon, supporting text, and a trailing icon, shortcut or
 * badge. Groups are containers 2dp apart; dividers separate items.
 * `standard` or `vibrant` colours, or the `baseline` variant with densities.
 *
 * **Behaviour** The kit `Menu` with the Material classes: the caller owns
 * `open`, `Picked` reports the item, `Positioning` places, flips and shifts
 * the popup.
 *
 * **Accessibility** The kit's menu pattern: focus moves to the first item,
 * arrows, Home, End and typeahead move it, Right and Left open and close a
 * submenu, Escape closes. A disabled item takes focus but can't be picked. A
 * context menu is `menu.contextTrigger` around the content: a right click, a
 * long press or Shift+F10 opens it at the pointer.
 *
 * **Motion** The container grows from the edge at its anchor and collapses
 * back to it, fading; Escape closes at once.
 *
 * **Deviations** The horizontal menu tokens have no component. A menu with
 * groups doesn't scroll, as the guidelines ask.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Menu, MenuItem } from "@nmnmcc/material/Menu"
 *
 * const EditorMessage = UiSchema.TaggedEnum({
 *   RequestedMenu: { open: Schema.Boolean },
 *   Picked: { value: Schema.String }
 * })
 *
 * export const Editor = Html.component({
 *   name: "Editor",
 *   model: Schema.Struct({ open: Schema.Boolean, picked: Schema.String }),
 *   message: EditorMessage
 * }).make({
 *   init: () => ({ open: false, picked: "" }),
 *   update: {
 *     RequestedMenu: ($, { open }) => $.evolve({ open }),
 *     Picked: ($, { value }) => $.evolve({ picked: value })
 *   },
 *   view: (h, model) =>
 *     Menu(h, {
 *       props: {
 *         open: model.open,
 *         items: [
 *           { value: "copy", label: "Copy" },
 *           { value: "paste", label: "Paste" }
 *         ]
 *       },
 *       onEmit: (event) =>
 *         event._tag === "Picked"
 *           ? EditorMessage.Picked({ value: event.value })
 *           : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
 *             ? EditorMessage.RequestedMenu({ open: event._tag === "RequestedOpen" })
 *             : undefined,
 *       view: (menu) =>
 *         h.div(
 *           menu.trigger({ element: h.button }).children("Edit"),
 *           menu
 *             .positioner(h.div)
 *             .children(
 *               menu
 *                 .popup(h.div)
 *                 .children(
 *                   menu.item({ element: MenuItem(h, { label: "Copy" }), value: "copy" }),
 *                   menu.item({ element: MenuItem(h, { label: "Paste" }), value: "paste" })
 *                 )
 *             )
 *         )
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { Menu as KitMenu, MenuEvents, MenuProps as KitMenuProps } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * The colour styles of an Expressive menu.
 *
 * @category schemas
 * @since 0.1.0
 */
export const MenuColor = Schema.Literals(["standard", "vibrant"])

/**
 * An Expressive menu color style: standard or vibrant.
 *
 * @category models
 * @since 0.1.0
 */
export type MenuColor = typeof MenuColor.Type

/**
 * `expressive`, or the original `baseline` menu.
 *
 * @category schemas
 * @since 0.1.0
 */
export const MenuVariant = Schema.Literals(["expressive", "baseline"])

/**
 * A menu variant: expressive or baseline.
 *
 * @category models
 * @since 0.1.0
 */
export type MenuVariant = typeof MenuVariant.Type

/**
 * The densities of a baseline menu: items 48, 44, 40 and 36dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const MenuDensity = Schema.Literals([0, -1, -2, -3])

/**
 * A baseline menu density, from 48 to 36dp items.
 *
 * @category models
 * @since 0.1.0
 */
export type MenuDensity = typeof MenuDensity.Type

/**
 * The kit `Menu`'s props, plus the look. A root menu lines up with the start
 * of its trigger and keeps 8dp from the window's edges.
 *
 * - `density`: for a baseline menu.
 * - `matchAnchorWidth`: the popup is at least as wide as its anchor.
 *
 * @category schemas
 * @since 0.1.0
 */
export const MenuProps = Schema.Struct({
  ...KitMenuProps.fields,
  color: Schema.optional(MenuColor),
  variant: Schema.optional(MenuVariant),
  density: Schema.optional(MenuDensity),
  matchAnchorWidth: Schema.optional(Schema.Boolean)
})

/**
 * The props a menu receives from its parent.
 *
 * @category models
 * @since 0.1.0
 */
export type MenuProps = typeof MenuProps.Type

/**
 * What the look of a menu container depends on.
 *
 * @category models
 * @since 0.1.0
 */
export interface MenuSurfaceOptions {
  readonly color?: MenuColor | undefined
  readonly variant?: MenuVariant | undefined
  readonly density?: MenuDensity | undefined
  readonly matchAnchorWidth?: boolean | undefined
}

const densityClass: { readonly [D in MenuDensity]: string | false } = {
  0: false,
  [-1]: "md-menu--density-1",
  [-2]: "md-menu--density-2",
  [-3]: "md-menu--density-3"
}

/**
 * The classes of a menu container.
 *
 * @category utils
 * @since 0.1.0
 */
export const surfaceClasses = (options: MenuSurfaceOptions) =>
  [
    "md-menu",
    (options.variant ?? "expressive") === "baseline" ? "md-menu--baseline" : `md-menu--${options.color ?? "standard"}`,
    (options.variant ?? "expressive") === "baseline" && densityClass[options.density ?? 0],
    options.matchAnchorWidth === true && "md-menu--match-anchor"
  ] as const

/**
 * A menu container drawn without the kit, for a static preview of a menu:
 * the same element `menu.popup` decorates.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuSurface = <M>(h: Html.H<M>, options: MenuSurfaceOptions = {}) =>
  h.div.class(...surfaceClasses(options))

/**
 * A section of an Expressive menu: pass it as the `element` of
 * `menu.group`, or draw it alone in a static preview.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuGroup = <M>(h: Html.H<M>) => h.div.class("md-menu__group")

/**
 * The label of a section: pass it as the `element` of `menu.groupLabel`,
 * or draw it alone in a static preview.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuGroupLabel = <M>(h: Html.H<M>, label: string) => h.div.class("md-menu__label").children(label)

/**
 * A divider between items, for a static preview: the element
 * `menu.separator` decorates.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuDivider = <M>(h: Html.H<M>) => h.div.class("md-menu__divider").attr("role", "separator")

const kitProps = (props: MenuProps): KitMenuProps => {
  const { color: _color, variant: _variant, density: _density, matchAnchorWidth: _match, ...kit } = props
  return {
    ...kit,
    align: kit.align ?? (kit.parentItem === undefined ? "start" : undefined),
    collisionPadding: kit.collisionPadding ?? 8
  }
}

/**
 * A menu: the kit's headless `Menu`, with the Material classes on the
 * positioner, the popup and dividers. Its parts and events are the kit
 * `Menu`'s. Draw items with `MenuItem` as the `element` of `menu.item`,
 * `menu.checkboxItem`, `menu.radioItem` or, for a submenu, of
 * `submenu.submenuTrigger`, and sections with `MenuGroup` and
 * `MenuGroupLabel` as the `element` of `menu.group` and `menu.groupLabel`.
 *
 * A submenu is another `Menu`, drawn inside the parent's popup with the
 * parent item's value as `parentItem`, as the kit describes.
 *
 * @category components
 * @since 0.1.0
 */
export const Menu = Html.component({
  name: "MaterialMenu",
  props: MenuProps,
  model: Schema.Null,
  message: MenuEvents,
  events: MenuEvents
}).make({
  init: () => null,
  update: ($, event) => $.emit(event),
  parts: (p) =>
    p.child(KitMenu, {
      props: kitProps(p.props),
      onEmit: (event) => event,
      parts: (menu) => ({
        ...menu,
        positioner: p.part(menu.positioner, (b) => b.class("md-menu-positioner")),
        popup: p.part(menu.popup, (b) => b.class(...surfaceClasses(p.props))),
        separator: p.part(menu.separator, (b) => b.class("md-menu__divider"))
      })
    })
})

/**
 * What a menu item shows.
 *
 * - `label`: the text, also the item's accessible name. Give the same text
 *   as the item's `label` in the menu's `items`, for typeahead.
 * - `supportingText`: a second line below the label.
 * - `leadingIcon`: an icon before the label; `indent` leaves its space empty
 *   so labels line up with items that have one.
 * - `trailingIcon`: an icon at the end, such as `arrow_right` on a submenu
 *   trigger.
 * - `trailingText`: text at the end, such as a keyboard shortcut.
 * - `badge`: a badge at the end, such as an unread count.
 *
 * A checked checkbox or radio item shows as selected; its icons fill.
 *
 * @category models
 * @since 0.1.0
 */
export interface MenuItemOptions {
  readonly label: string
  readonly supportingText?: string | undefined
  readonly leadingIcon?: IconInput | undefined
  readonly indent?: boolean | undefined
  readonly trailingIcon?: IconInput | undefined
  readonly trailingText?: string | undefined
  readonly badge?: string | undefined
}

/**
 * The content of a menu item, inside its container: for an item drawn on an
 * element of the caller's own, as `MenuLinkItem` does.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuItemContent = <M>(h: Html.H<M>, options: MenuItemOptions) =>
  h.span
    .class("md-menu-item__container", "md-interactive")
    .children(
      Ripple(h),
      options.leadingIcon !== undefined
        ? Icon(h, options.leadingIcon).class("md-menu-item__leading")
        : options.indent === true
          ? h.span.class("md-menu-item__leading", "md-menu-item__indent").attr("aria-hidden", "true")
          : null,
      h.span
        .class("md-menu-item__text")
        .children(
          h.span.class("md-menu-item__label").children(options.label),
          options.supportingText === undefined
            ? null
            : h.span.class("md-menu-item__supporting-text").children(options.supportingText)
        ),
      options.badge === undefined && options.trailingText === undefined && options.trailingIcon === undefined
        ? null
        : h.span
            .class("md-menu-item__trailing")
            .children(
              options.badge === undefined ? null : h.span.class("md-menu-item__badge").children(options.badge),
              options.trailingText === undefined
                ? null
                : h.span.class("md-menu-item__trailing-text").children(options.trailingText),
              options.trailingIcon === undefined
                ? null
                : Icon(h, options.trailingIcon).class("md-menu-item__trailing-icon")
            )
    )

/**
 * A menu item: pass it as the `element` of `menu.item`, `menu.checkboxItem`,
 * `menu.radioItem`, or of a submenu's `submenuTrigger`. The kit adds the
 * role, the checked and disabled states, the key and the handlers.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuItem = <M>(h: Html.H<M>, options: MenuItemOptions) =>
  h.div.class("md-menu-item").children(MenuItemContent(h, options))

/**
 * A menu item that navigates: pass it as the `element` of `menu.linkItem`.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuLinkItem = <M>(h: Html.H<M>, options: MenuItemOptions & { readonly href: string }) =>
  h.a.class("md-menu-item").attr("href", options.href).children(MenuItemContent(h, options))
