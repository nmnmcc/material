/**
 * Menu: a temporary surface of actions, links or selections.
 *
 * @see https://m3.material.io/components/menus/specs
 * @see https://m3.material.io/components/menus/guidelines
 *
 * **Anatomy** The popup is the container; items are `MenuItem` rows with an
 * optional leading icon, supporting text, and a trailing icon, shortcut or
 * badge. Groups are containers 2dp apart; dividers separate items.
 * `standard` or `vibrant` colours, or the `baseline` variant with densities.
 * A horizontal menu (`orientation: "horizontal"`, the `md.comp.menus.horizontal`
 * tokens) lays its items in a row inside a fully rounded container, 8dp
 * above and below them; each item is 6dp above and below its content and
 * 12dp at its sides and between its parts, and an `iconOnly` item is 16dp
 * around its icon.
 *
 * **Behaviour** The kit `Menu` with the Material classes: the caller owns
 * `open`, `Picked` reports the item, `Positioning` places, flips and shifts
 * the popup. A menu with groups doesn't scroll: the guidelines' Scrolling
 * and Gap sections say "Don't use gaps if a menu scrolls" and "Don't use
 * gaps in scrollable menus", so a menu that can outgrow the window
 * separates its items with dividers instead. A menu that scrolls shows a
 * persistent scrollbar (Scrolling): where the platform's own is an overlay
 * that hides when idle, the popup's `MenuScrollbar` mount draws a thumb at
 * its end edge, or its bottom edge in a horizontal menu, that follows the
 * native scrolling of the wheel, keys and touch; where the platform's takes
 * space, and so always shows, that one stays. In forced colours the
 * system's scrollbar shows.
 * In a horizontal menu, a hovered, focused or pressed item rounds to medium
 * corners, and a selected one, already medium, rounds fully while it is
 * hovered, focused or pressed; a selected icon-only item is always round.
 *
 * **Accessibility** The kit's menu pattern: focus moves to the first item,
 * arrows, Home, End and typeahead move it, Right and Left open and close a
 * submenu, Escape closes. A disabled item takes focus but can't be picked. A
 * context menu is `menu.contextTrigger` around the content: a right click, a
 * long press or Shift+F10 opens it at the pointer. A horizontal menu is a
 * temporary `menu` with `aria-orientation="horizontal"`, not a persistent
 * `menubar`: Right and Left move along it (mirrored right to left), and Down
 * opens an item's submenu. An `iconOnly` item keeps its label as its
 * accessible name, visually hidden, and a 48dp touch target.
 *
 * **Motion** The container grows from the edge at its anchor and collapses
 * back to it, fading; Escape closes at once. A horizontal menu, whose round
 * ends a growing clip would cut flat, scales up from 80% and fades as
 * Compose's `DropdownMenu` does. Items' corners morph on the fast spatial
 * spring, a full corner being half the item's height so that the spring
 * never overshoots through a square.
 *
 * **Deviations** The site's keyboard table describes a vertical menu; a
 * horizontal one moves with Right and Left and opens a submenu with Down,
 * as the WAI-ARIA menu pattern does with `aria-orientation="horizontal"`.
 * The tokens give a horizontal container's top and bottom space but no start
 * and end space, and neither Compose nor material-web draws a horizontal
 * menu: it keeps the same 8dp at its ends. The tokens give the space between
 * the groups of an icon-only horizontal menu (4dp); between groups of
 * labelled items it is Compose's `HorizontalSegmentedGap`, 2dp. The site
 * draws no horizontal groups or dividers: each group is a container with
 * small corners inside and full ones at the ends, and a divider is the
 * vertical menu's turned upright. The baseline menu's tokens have no
 * horizontal layout, so a horizontal menu is always Expressive. The site
 * gives a menu's scrollbar no measurements: it is Compose Material 3's
 * non-interactive scrollbar (`NonInteractiveScrollbarDefaults`: 4dp thick,
 * round ends, outline at 70%, 24dp up to 90% of its track), its track kept
 * clear of the container's rounded corners.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Menu, MenuItem } from "@nmnmcc/material/Menu"
 *
 * const EditorMessage = UiSchema.TaggedEnum({
 *   RequestedMenu: { menu: Schema.Literals(["edit", "format"]), open: Schema.Boolean },
 *   Picked: { value: Schema.String }
 * })
 *
 * const onEmit = (menu: "edit" | "format") => ({
 *   RequestedOpen: () => EditorMessage.RequestedMenu({ menu, open: true }),
 *   RequestedClose: () => EditorMessage.RequestedMenu({ menu, open: false }),
 *   Picked: ({ value }: { readonly value: string }) => EditorMessage.Picked({ value }),
 *   Highlighted: () => undefined,
 *   RequestedQuery: () => undefined,
 *   Settled: () => undefined
 * })
 *
 * export const Editor = Html.component({
 *   name: "Editor",
 *   model: Schema.Struct({ edit: Schema.Boolean, format: Schema.Boolean, bold: Schema.Boolean }),
 *   message: EditorMessage
 * }).make({
 *   init: () => ({ edit: false, format: false, bold: false }),
 *   update: {
 *     RequestedMenu: ($, { menu, open }) => $.evolve({ [menu]: () => open }),
 *     Picked: ($, { value }) => (value === "bold" ? $.evolve({ bold: (bold) => !bold }) : $.model)
 *   },
 *   view: (h, model) =>
 *     h.div(
 *       // A vertical menu.
 *       Menu(h, {
 *         key: "edit",
 *         props: {
 *           open: model.edit,
 *           items: [
 *             { value: "copy", label: "Copy" },
 *             { value: "paste", label: "Paste" }
 *           ]
 *         },
 *         onEmit: onEmit("edit"),
 *         view: (menu) =>
 *           h.div(
 *             menu.trigger({ element: h.button }).children("Edit"),
 *             menu
 *               .positioner(h.div)
 *               .children(
 *                 menu
 *                   .popup(h.div.attr("aria-label", "Edit"))
 *                   .children(
 *                     menu.item({ element: MenuItem(h, { label: "Copy" }), value: "copy" }),
 *                     menu.item({ element: MenuItem(h, { label: "Paste" }), value: "paste" })
 *                   )
 *               )
 *           )
 *       }),
 *       // A horizontal menu of icon-only items, one of them a checkbox.
 *       Menu(h, {
 *         key: "format",
 *         props: {
 *           open: model.format,
 *           orientation: "horizontal",
 *           items: [
 *             { value: "bold", label: "Bold", checked: model.bold },
 *             { value: "link", label: "Insert link" }
 *           ]
 *         },
 *         onEmit: onEmit("format"),
 *         view: (menu) =>
 *           h.div(
 *             menu.trigger({ element: h.button }).children("Format"),
 *             menu
 *               .positioner(h.div)
 *               .children(
 *                 menu
 *                   .popup(h.div.attr("aria-label", "Format"))
 *                   .children(
 *                     menu.checkboxItem({
 *                       element: MenuItem(h, { label: "Bold", leadingIcon: "format_bold", iconOnly: true }),
 *                       value: "bold"
 *                     }),
 *                     menu.item({
 *                       element: MenuItem(h, { label: "Insert link", leadingIcon: "link", iconOnly: true }),
 *                       value: "link"
 *                     })
 *                   )
 *               )
 *           )
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu as KitMenu, MenuEvents, MenuProps as KitMenuProps } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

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
 * - `orientation`: `"horizontal"` draws the horizontal menu, its items in a
 *   row, and moves along it with Right and Left. It is always Expressive.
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
  readonly orientation?: MenuProps["orientation"] | undefined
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
export const surfaceClasses = (options: MenuSurfaceOptions) => {
  // The baseline tokens (md.comp.menu) have no horizontal layout.
  const horizontal = options.orientation === "horizontal"
  const baseline = !horizontal && options.variant === "baseline"
  return [
    "md-menu",
    baseline ? "md-menu--baseline" : `md-menu--${options.color ?? "standard"}`,
    baseline && densityClass[options.density ?? 0],
    horizontal && "md-menu--horizontal",
    options.matchAnchorWidth === true && "md-menu--match-anchor"
  ] as const
}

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

// Compose Material 3's `NonInteractiveScrollbarDefaults`: the site gives a
// scrolling menu's scrollbar no measurements.
const thumbThickness = 4
const thumbMinLength = 24
const thumbMaxLengthFraction = 0.9
const trackInset = 2

const thumbProperties = [
  "--_thumb-x",
  "--_thumb-y",
  "--_thumb-end-x",
  "--_thumb-end-y",
  "--_thumb-body-x",
  "--_thumb-body-y",
  "--_thumb-body-width",
  "--_thumb-body-height"
] as const

/**
 * Draws a menu's persistent scrollbar thumb while the menu overflows and the
 * platform's own scrollbar is an overlay that hides when idle. It measures
 * the scroll container it is mounted on and writes the thumb's place as
 * custom properties, with `data-scrollbar="y"` or `"x"`, which the stylesheet
 * paints; scrolling stays native. On a platform whose scrollbar takes space,
 * and so always shows, it draws nothing.
 *
 * @category mounts
 * @since 0.1.0
 */
export const MenuScrollbar = Mount.make("MenuScrollbar", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const view = node.ownerDocument.defaultView
    if (view === null) return Component.noop
    // Writes only what changed, so that observing the `style` attribute,
    // which a render can rewrite, doesn't observe these writes forever.
    const clear = () => {
      if (node.hasAttribute("data-scrollbar")) node.removeAttribute("data-scrollbar")
      for (const property of thumbProperties) {
        if (node.style.getPropertyValue(property) !== "") node.style.removeProperty(property)
      }
    }
    const set = (axis: "x" | "y", values: ReadonlyArray<number>) => {
      if (node.getAttribute("data-scrollbar") !== axis) node.setAttribute("data-scrollbar", axis)
      thumbProperties.forEach((property, i) => {
        const value = `${Math.round((values[i] ?? 0) * 100) / 100}px`
        if (node.style.getPropertyValue(property) !== value) node.style.setProperty(property, value)
      })
    }
    const measure = () => {
      const style = view.getComputedStyle(node)
      const vertical = node.scrollHeight - node.clientHeight > 0.5
      const horizontal = !vertical && node.scrollWidth - node.clientWidth > 0.5
      if (!vertical && !horizontal) return clear()
      // A scrollbar that takes space always shows: leave it.
      if (!node.hasAttribute("data-scrollbar")) {
        const borders = vertical
          ? Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth)
          : Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth)
        const gutter = vertical ? node.offsetWidth - node.clientWidth : node.offsetHeight - node.clientHeight
        if (gutter - borders > 0.5) return clear()
      }
      const viewport = vertical ? node.clientHeight : node.clientWidth
      const content = vertical ? node.scrollHeight : node.scrollWidth
      const cross = vertical ? node.clientWidth : node.clientHeight
      // The track keeps clear of the container's rounded corners.
      const radius = Number.parseFloat(vertical ? style.borderTopRightRadius : style.borderBottomLeftRadius) || 0
      const inset = Math.max(trackInset, Math.min(radius, cross / 2))
      const track = viewport - 2 * inset
      if (track < thumbMinLength) return clear()
      const length = Math.min(
        Math.max(track * (viewport / content), thumbMinLength),
        Math.max(track * thumbMaxLengthFraction, thumbMinLength)
      )
      const rtl = style.direction === "rtl"
      const max = content - viewport
      // Scroll offsets can stop a fraction of a pixel short of either end.
      const offset = Math.abs(vertical ? node.scrollTop : node.scrollLeft)
      const fraction = offset < 1 ? 0 : max - offset < 1 ? 1 : offset / max
      const along = inset + (horizontal && rtl ? 1 - fraction : fraction) * (track - length)
      const t = thumbThickness
      // The thumb is a rounded bar: a cap at each end and the body between.
      const [x, y, width, height] = vertical ? [rtl ? 0 : cross - t, along, t, length] : [along, cross - t, length, t]
      set(vertical ? "y" : "x", [
        x,
        y,
        x + width - t,
        y + height - t,
        vertical ? x : x + t / 2,
        vertical ? y + t / 2 : y,
        vertical ? t : width - t,
        vertical ? height - t : t
      ])
    }
    let frame = 0
    const schedule = () => {
      if (frame === 0) frame = view.requestAnimationFrame(() => ((frame = 0), measure()))
    }
    const resized = new view.ResizeObserver(schedule)
    resized.observe(node)
    const changed = new view.MutationObserver(schedule)
    changed.observe(node, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-expanded", "style"]
    })
    node.addEventListener("scroll", measure, { passive: true })
    measure()
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        resized.disconnect()
        changed.disconnect()
        node.removeEventListener("scroll", measure)
        if (frame !== 0) view.cancelAnimationFrame(frame)
        clear()
      })
    )
    return Component.noop
  })
)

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
        popup: p.part(menu.popup, (b) => b.class(...surfaceClasses(p.props)).onMount(MenuScrollbar())),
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
 * - `iconOnly`: in a horizontal menu, shows the `leadingIcon` alone; the
 *   label stays, visually hidden, as the item's accessible name.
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
  readonly iconOnly?: boolean | undefined
}

const labelledContent = <M>(h: Html.H<M>, options: MenuItemOptions) =>
  h.span.class("md-menu-item__container", "md-interactive").children(
    Ripple(h),
    // Horizontal items are 32dp tall: the target reaches 48dp.
    TouchTarget(h),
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
 * The content of a menu item, inside its container: for an item drawn on an
 * element of the caller's own, as `MenuLinkItem` does.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuItemContent = <M>(h: Html.H<M>, options: MenuItemOptions) =>
  options.iconOnly === true
    ? h.span
        .class("md-menu-item__container", "md-interactive")
        .children(
          Ripple(h),
          TouchTarget(h),
          options.leadingIcon === undefined ? null : Icon(h, options.leadingIcon).class("md-menu-item__leading"),
          h.span.class("md-menu-item__label", "md-visually-hidden").children(options.label)
        )
    : labelledContent(h, options)

/**
 * A menu item: pass it as the `element` of `menu.item`, `menu.checkboxItem`,
 * `menu.radioItem`, or of a submenu's `submenuTrigger`. The kit adds the
 * role, the checked and disabled states, the key and the handlers.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuItem = <M>(h: Html.H<M>, options: MenuItemOptions) =>
  h.div
    .class("md-menu-item", options.iconOnly === true && "md-menu-item--icon-only")
    .children(MenuItemContent(h, options))

/**
 * A menu item that navigates: pass it as the `element` of `menu.linkItem`.
 *
 * @category components
 * @since 0.1.0
 */
export const MenuLinkItem = <M>(h: Html.H<M>, options: MenuItemOptions & { readonly href: string }) =>
  h.a
    .class("md-menu-item", options.iconOnly === true && "md-menu-item--icon-only")
    .attr("href", options.href)
    .children(MenuItemContent(h, options))
