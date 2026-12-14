/**
 * Adaptive menu: a choice of actions offered from a button, as a modal bottom
 * sheet in compact windows and as a menu from medium windows up.
 *
 * @see https://m3.material.io/foundations/layout/breakpoints
 * @see https://m3.material.io/components/menus/guidelines
 * @see https://m3.material.io/components/bottom-sheets/guidelines
 *
 * **Anatomy** The caller's trigger button, and the library's `BottomSheet`
 * with a `List` of `ListItemButton` rows, or its `Menu` with `MenuItem` rows,
 * unchanged. Each item has a label and may have a leading icon and supporting
 * text.
 *
 * **Behaviour** The breakpoints page's swap for supplemental selection: "bottom
 * sheet" in compact windows, "menu" in medium and expanded ones, where a
 * pointer reaches anywhere and a sheet would cover the page for a short
 * choice. The caller owns `open`: the trigger, Escape, a press outside, a
 * swipe of the sheet and the scrim send `onOpenChange`. Picking an item sends
 * `onPick`; close the menu there, as a menu does after a pick. Crossing 600dp
 * while open swaps the form and keeps it open.
 *
 * **Accessibility** As each form: the menu is the kit's menu pattern (arrows,
 * typeahead, Escape, focus back to the trigger); the sheet is a modal dialog
 * named by `label`, with the items as buttons in a list, and the trigger says
 * it opens a dialog. The menu is named by its trigger, as the kit labels it.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { AdaptiveMenu } from "@nmnmcc/material/adaptive/AdaptiveMenu"
 * import { Button } from "@nmnmcc/material/Button"
 *
 * const ShareMessage = UiSchema.TaggedEnum({ ChangedMenu: { open: Schema.Boolean }, Shared: { to: Schema.String } })
 *
 * export const Share = Html.component({
 *   name: "Share",
 *   model: Schema.Struct({ open: Schema.Boolean, to: Schema.NullOr(Schema.String) }),
 *   message: ShareMessage
 * }).make({
 *   init: () => ({ open: false, to: null }),
 *   update: {
 *     ChangedMenu: ($, { open }) => $.evolve({ open: () => open }),
 *     Shared: ($, { to }) => $.evolve({ open: () => false, to: () => to })
 *   },
 *   view: (h, model) =>
 *     AdaptiveMenu(h, {
 *       open: model.open,
 *       label: "Share",
 *       trigger: Button(h, { label: "Share", icon: "share", color: "tonal" }),
 *       items: [
 *         { value: "mail", label: "Email", icon: "mail" },
 *         { value: "link", label: "Copy link", icon: "link" }
 *       ],
 *       onOpenChange: (open) => ShareMessage.ChangedMenu({ open }),
 *       onPick: (to) => ShareMessage.Shared({ to })
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import type { Html } from "effect/ui/html"
import { BottomSheet } from "../../../components/BottomSheet/BottomSheet.ts"
import { List, ListIcon, ListItemButton } from "../../../components/List/List.ts"
import { Menu, MenuItem } from "../../../components/Menu/Menu.ts"
import type { IconInput } from "../../../Icon.ts"
import { Adaptive } from "../../Breakpoint.ts"

/**
 * One choice of an adaptive menu.
 *
 * @category models
 * @since 0.4.0
 */
export interface AdaptiveMenuItem {
  readonly value: string
  readonly label: string
  readonly icon?: IconInput | undefined
  readonly supportingText?: string | undefined
  readonly disabled?: boolean | undefined
}

/**
 * What an adaptive menu takes.
 *
 * - `trigger`: the button that opens it, such as a `Button` or an
 *   `IconButton` without `onPress`.
 * - `label`: names the sheet and its list; the menu takes its trigger's name.
 * - `onOpenChange`: asks to open or close it.
 * - `onPick`: an item was picked; close the menu here.
 *
 * @category models
 * @since 0.4.0
 */
export interface AdaptiveMenuOptions<M, E = never> {
  readonly key?: string | undefined
  readonly open: boolean
  readonly label: string
  readonly trigger: Html.Element<M, E, Html.Events, HTMLButtonElement, "button">
  readonly items: ReadonlyArray<AdaptiveMenuItem>
  readonly onOpenChange: (open: boolean) => M
  readonly onPick: (value: string) => M
}

/**
 * An adaptive menu.
 *
 * @category components
 * @since 0.4.0
 */
export const AdaptiveMenu = <M, E = never>(h: Html.H<M>, options: AdaptiveMenuOptions<M, E>) => {
  const key = options.key ?? "menu"
  const { items, label, open, trigger } = options
  return Adaptive(h, {
    key: `${key}-adaptive`,
    view: (adaptive) =>
      adaptive.breakpoint === "compact"
        ? adaptive.root(h.div.class("md-adaptive-menu")).children(
            trigger
              .attrs({ "aria-haspopup": "dialog", "aria-expanded": open ? "true" : "false" })
              .on("click", options.onOpenChange(true)),
            BottomSheet(h, {
              key: `${key}-sheet`,
              props: { open, label },
              slots: {
                content: List(h, { label }).children(
                  items.map((item) =>
                    ListItemButton(h, {
                      headline: item.label,
                      supportingText: item.supportingText,
                      leading: item.icon === undefined ? undefined : [ListIcon(h, item.icon)],
                      disabled: item.disabled,
                      onPress: options.onPick(item.value)
                    }).key(item.value)
                  )
                )
              },
              onEmit: {
                RequestedClose: () => options.onOpenChange(false),
                Snapped: () => undefined,
                Settled: () => undefined
              }
            })
          )
        : Menu(h, {
            key: `${key}-menu`,
            props: {
              open,
              items: items.map((item) => ({ value: item.value, label: item.label, disabled: item.disabled }))
            },
            onEmit: (event) => {
              switch (event._tag) {
                case "Picked":
                  return options.onPick(event.value)
                case "RequestedOpen":
                  return options.onOpenChange(true)
                case "RequestedClose":
                  return options.onOpenChange(false)
                default:
                  return undefined
              }
            },
            view: (menu) =>
              adaptive.root(h.div.class("md-adaptive-menu")).children(
                menu.trigger({ element: trigger }),
                menu.positioner(h.div).children(
                  menu.popup(h.div).children(
                    items.map((item) =>
                      menu.item({
                        element: MenuItem(h, {
                          label: item.label,
                          leadingIcon: item.icon,
                          supportingText: item.supportingText
                        }),
                        value: item.value
                      })
                    )
                  )
                )
              )
          })
  })
}
