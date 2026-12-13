/**
 * Navigation rail: destinations along the start edge, collapsed or expanded.
 *
 * @see https://m3.material.io/components/navigation-rail/specs
 *
 * **Anatomy** A `<nav>` with a header (menu button and FAB slot) above the
 * destinations, grouped in sections with optional headers, and a footer slot
 * pinned to the bottom. Items are those of
 * `NavigationBar`; an expanded one puts the label and large badge beside the
 * icon.
 *
 * **Behaviour** The caller owns `expanded` and `value`. The menu button asks
 * with `onToggle`. With `modal`, the expanded rail opens over the page in the
 * kit's `Drawer` and asks to close on Escape or a press on the scrim; with
 * `hideWhenCollapsed` there is no collapsed rail behind it.
 *
 * **Accessibility** The current item has `aria-current="page"`, the menu
 * button `aria-expanded`. Up and Down move between links.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { NavigationRail } from "@nmnmcc/material/NavigationRail"
 *
 * const AppMessage = UiSchema.TaggedEnum({
 *   SelectedPage: { page: Schema.String },
 *   ToggledRail: { expanded: Schema.Boolean }
 * })
 *
 * export const App = Html.component({
 *   name: "App",
 *   model: Schema.Struct({ page: Schema.String, expanded: Schema.Boolean }),
 *   message: AppMessage
 * }).make({
 *   init: () => ({ page: "inbox", expanded: false }),
 *   update: {
 *     SelectedPage: ($, { page }) => $.evolve({ page }),
 *     ToggledRail: ($, { expanded }) => $.evolve({ expanded })
 *   },
 *   view: (h, model) =>
 *     NavigationRail(h, {
 *       label: "Main",
 *       value: model.page,
 *       expanded: model.expanded,
 *       menu: { label: "Menu", onToggle: (expanded) => AppMessage.ToggledRail({ expanded }) },
 *       sections: [
 *         {
 *           destinations: [
 *             { value: "inbox", label: "Inbox", icon: "inbox" },
 *             { value: "sent", label: "Sent", icon: "send" }
 *           ]
 *         }
 *       ],
 *       onSelect: (page) => AppMessage.SelectedPage({ page })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Drawer, NavigationLinks } from "effect/ui/kit"
import { Icon } from "../../Icon.ts"
import {
  DestinationBadge,
  type NavigationDestination,
  NavigationItemContent,
  type NavigationSection
} from "../NavigationBar/NavigationBar.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * Destinations under the header, or centred in the rail.
 *
 * @category schemas
 * @since 0.1.0
 */
export const NavigationRailAlignment = Schema.Literals(["top", "middle"])

/**
 * Where the destinations sit in the rail.
 *
 * @category models
 * @since 0.1.0
 */
export type NavigationRailAlignment = typeof NavigationRailAlignment.Type

/**
 * The menu button: its name and the message asking for a state.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationRailMenu<M> {
  readonly label: string
  readonly onToggle: (expanded: boolean) => M
}

/**
 * What a navigation rail takes.
 *
 * - `labels`: show labels while collapsed; `true` by default.
 * - `fab`: the slot under the menu button, given `expanded`.
 * - `footer`: the slot at the bottom, given `expanded`; centred on the icons.
 * - `direction`: the text direction, which sets the way a modal rail swipes.
 * - `finalFocus`: `false` leaves focus alone when a modal rail closes.
 * - `onRequestClose`: sent by a modal rail; the menu's `onToggle(false)` by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationRailOptions<M, R = never> {
  readonly key?: string | undefined
  readonly label: string
  readonly sections: ReadonlyArray<NavigationSection>
  readonly value: string | null
  readonly expanded: boolean
  readonly modal?: boolean | undefined
  readonly hideWhenCollapsed?: boolean | undefined
  readonly direction?: "ltr" | "rtl" | undefined
  readonly finalFocus?: boolean | undefined
  readonly alignment?: NavigationRailAlignment | undefined
  readonly labels?: boolean | undefined
  readonly menu?: NavigationRailMenu<M> | undefined
  readonly fab?: ((expanded: boolean) => View.Children<M, R>) | undefined
  readonly footer?: ((expanded: boolean) => View.Children<M, R>) | undefined
  readonly onSelect?: ((value: string) => M) | undefined
  readonly onRequestClose?: M | undefined
}

// An expanded item hugs a label and badge that only show expanded. The label
// under the icon stays where it is and fades while a second one fades in beside
// it, so it never crosses the icon (Compose's WideNavigationRail swaps them the
// same way). A hidden sizer holds the expanded width, which the item's grid
// tracks interpolate to.
const railItemContent = <M>(h: Html.H<M>, destination: NavigationDestination, selected: boolean) => {
  const badge = () =>
    typeof destination.badge === "string"
      ? DestinationBadge(h, destination)?.class("md-navigation-item__trailing-badge")
      : null
  const sideLabel = () =>
    h.span.class("md-navigation-item__side-label").attrs({ "data-label": destination.label, "aria-hidden": "true" })
  return [
    ...NavigationItemContent(h, destination, selected, [sideLabel(), badge()]),
    h.span
      .class("md-navigation-rail__sizer")
      .attr("aria-hidden", "true")
      .children(h.span.class("md-navigation-rail__sizer-content").children(sideLabel(), badge()))
  ]
}

const railBody = <M, R>(h: Html.H<M>, options: NavigationRailOptions<M, R>, expanded: boolean, key: string) => {
  const onSelect = options.onSelect
  const menu = options.menu
  // NoInfer: without a slot, R stays `never` and is not taken from where the rail is drawn.
  const slot = (draw: (expanded: boolean) => View.Children<M, R>) => draw(expanded) as View.Children<M, NoInfer<R>>
  return NavigationLinks(h, {
    key,
    props: { orientation: "vertical" },
    view: (navigationLinks) =>
      navigationLinks
        .root(
          h.nav.class("md-navigation-rail").attrs({
            "aria-label": options.label,
            "data-expanded": expanded ? "" : undefined,
            "data-alignment": options.alignment ?? "top",
            "data-labels": options.labels === false ? "hidden" : undefined
          })
        )
        .children(
          menu === undefined && options.fab === undefined
            ? null
            : h.div.class("md-navigation-rail__header").children(
                menu === undefined
                  ? null
                  : h.button
                      .class("md-navigation-rail__menu", "md-interactive")
                      .attrs({ type: "button", "aria-label": menu.label, "aria-expanded": expanded ? "true" : "false" })
                      .on("click", () => menu.onToggle(!expanded))
                      .children(Ripple(h), Icon(h, expanded ? "menu_open" : "menu")),
                options.fab === undefined ? null : h.div.class("md-navigation-rail__fab").children(slot(options.fab))
              ),
          navigationLinks.list(h.ul.class("md-navigation-rail__sections")).children(
            options.sections.map((section, index) =>
              navigationLinks
                .item(h.li.key(section.header ?? `section-${index}`).class("md-navigation-rail__section"))
                .children(
                  section.header === undefined
                    ? null
                    : h.span
                        .class("md-navigation-rail__section-header")
                        .attr("aria-hidden", "true")
                        .children(h.span.class("md-navigation-rail__section-label").children(section.header)),
                  h.ul
                    .class("md-navigation-rail__destinations")
                    .attr("aria-label", section.header)
                    .children(
                      section.destinations.map((destination) => {
                        const selected = destination.value === options.value
                        const content = railItemContent(h, destination, selected)
                        const classes = ["md-navigation-item", "md-navigation-rail__item"] as const
                        return h.li
                          .key(destination.value)
                          .class("md-navigation-rail__slot")
                          .children(
                            destination.href === undefined
                              ? h.button
                                  .class(...classes)
                                  .attrs({ type: "button", "aria-current": selected ? "page" : undefined })
                                  .on("click", () => onSelect?.(destination.value))
                                  .children(...content)
                              : navigationLinks
                                  .link({
                                    element: h.a.class(...classes).attr("href", destination.href),
                                    active: selected
                                  })
                                  .children(...content)
                          )
                      })
                    )
                )
            )
          ),
          options.footer === undefined ? null : h.div.class("md-navigation-rail__footer").children(slot(options.footer))
        )
  })
}

/**
 * A navigation rail.
 *
 * @category components
 * @since 0.1.0
 */
export const NavigationRail = <M, R = never>(h: Html.H<M>, options: NavigationRailOptions<M, R>) => {
  const key = options.key ?? "rail"
  if (options.modal !== true) return railBody(h, options, options.expanded, key)
  const close = options.onRequestClose ?? options.menu?.onToggle(false)
  const slide = options.hideWhenCollapsed === true
  return h.div.class("md-navigation-rail-host").children(
    slide ? null : railBody(h, options, false, key),
    Drawer(h, {
      key: `${key}-modal`,
      props: {
        open: options.expanded,
        finalFocus: options.finalFocus,
        swipeDirection: options.direction === "rtl" ? "right" : "left"
      },
      onEmit: {
        RequestedClose: () => close,
        RequestedOpen: () => undefined,
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div
          .class("md-navigation-rail__modal")
          .children(
            drawer
              .portal(h.div)
              ?.children(
                drawer.backdrop(h.div.class("md-navigation-rail__scrim")),
                drawer
                  .popup(
                    h.div
                      .class("md-navigation-rail__popup", slide && "md-navigation-rail__popup--slide")
                      .attr("aria-label", options.label)
                  )
                  .children(railBody(h, options, true, `${key}-expanded`))
              )
          )
    })
  )
}
