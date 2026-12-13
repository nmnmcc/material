/**
 * Navigation bar: three to five destinations along the bottom of a compact or
 * medium window.
 *
 * @see https://m3.material.io/components/navigation-bar/specs
 *
 * **Anatomy** A `<nav>` around a list of items. An item (`<a>` with `href`,
 * else `<button>`) holds the active indicator with its state layer, the icon
 * with its badge, and the label, under the icon (`vertical`) or beside it
 * (`horizontal`, for medium windows).
 *
 * **Behaviour** Stateless: the caller owns `value`, and a button destination
 * sends `onSelect`.
 *
 * **Accessibility** The current item has `aria-current="page"`; `badgeLabel`
 * is read after the label. Every item is a tab stop, and Left and Right move
 * between links (the kit's `NavigationLinks`).
 *
 * **Deviations** The container has no shadow, as the diagrams draw it
 * (its token says level 2). The site does not number the side space of
 * horizontal items; it follows Compose's `ShortNavigationBar`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { NavigationBar } from "@nmnmcc/material/NavigationBar"
 *
 * const AppMessage = UiSchema.TaggedEnum({ SelectedPage: { page: Schema.String } })
 *
 * export const App = Html.component({
 *   name: "App",
 *   model: Schema.Struct({ page: Schema.String }),
 *   message: AppMessage
 * }).make({
 *   init: () => ({ page: "inbox" }),
 *   update: { SelectedPage: ($, { page }) => $.evolve({ page }) },
 *   view: (h, model) =>
 *     NavigationBar(h, {
 *       label: "Main",
 *       value: model.page,
 *       destinations: [
 *         { value: "inbox", label: "Inbox", icon: "inbox", badge: "3" },
 *         { value: "sent", label: "Sent", icon: "send" }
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
import { NavigationLinks } from "effect/ui/kit"
import { Badge, BadgeAnchor } from "../Badge/Badge.ts"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * A place the navigation leads to.
 *
 * - `icon`: filled while current.
 * - `badge`: `true` for a dot, a string for a large badge.
 * - `badgeLabel`: what the badge means, for screen readers.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationDestination {
  readonly value: string
  readonly label: string
  readonly icon: IconInput
  readonly href?: string | undefined
  readonly badge?: true | string | undefined
  readonly badgeLabel?: string | undefined
}

/**
 * Destinations under an optional header, for the rail and the drawer.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationSection {
  readonly header?: string | undefined
  readonly destinations: ReadonlyArray<NavigationDestination>
}

/**
 * Icon above the label, or beside it.
 *
 * @category schemas
 * @since 0.1.0
 */
export const NavigationBarLayout = Schema.Literals(["vertical", "horizontal"])

/**
 * Where a destination's label sits relative to its icon.
 *
 * @category models
 * @since 0.1.0
 */
export type NavigationBarLayout = typeof NavigationBarLayout.Type

/**
 * A destination's badge, hidden from assistive technology, or `null`.
 *
 * @category components
 * @since 0.1.0
 */
export const DestinationBadge = <M>(h: Html.H<M>, destination: NavigationDestination) =>
  destination.badge === undefined
    ? null
    : Badge(h, destination.badge === true ? {} : { value: destination.badge }).attr("aria-hidden", "true")

/**
 * The hidden text that gives a badge its meaning, or `null`.
 *
 * @category components
 * @since 0.1.0
 */
export const DestinationBadgeLabel = <M>(h: Html.H<M>, destination: NavigationDestination) => {
  const label = destination.badgeLabel ?? (typeof destination.badge === "string" ? destination.badge : undefined)
  return label === undefined ? null : h.span.class("md-visually-hidden").children(` ${label}`)
}

/**
 * The content of a bar or rail item; `extra` goes after the label.
 *
 * @category components
 * @since 0.1.0
 */
export const NavigationItemContent = <M, R = never>(
  h: Html.H<M>,
  destination: NavigationDestination,
  selected: boolean,
  extra: View.Children<M, R> = []
) => [
  h.span.class("md-navigation-item__body").children(
    h.span.class("md-navigation-item__indicator", "md-interactive").children(Ripple(h)),
    BadgeAnchor(h, {
      badge: DestinationBadge(h, destination),
      children: [Icon(h, destination.icon, { filled: selected })]
    }).class("md-navigation-item__icon"),
    h.span.class("md-navigation-item__label").children(destination.label),
    extra
  ),
  DestinationBadgeLabel(h, destination)
]

/**
 * What a navigation bar takes.
 *
 * - `label`: names the landmark.
 * - `value`: the current destination, or `null`.
 * - `onSelect`: sent by button destinations.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationBarOptions<M> {
  readonly key?: string | undefined
  readonly label: string
  readonly destinations: ReadonlyArray<NavigationDestination>
  readonly value: string | null
  readonly layout?: NavigationBarLayout | undefined
  readonly onSelect?: ((value: string) => M) | undefined
}

/**
 * A navigation bar.
 *
 * @category components
 * @since 0.1.0
 */
export const NavigationBar = <M>(h: Html.H<M>, options: NavigationBarOptions<M>) => {
  const layout = options.layout ?? "vertical"
  const onSelect = options.onSelect
  const itemClasses = ["md-navigation-item", `md-navigation-item--${layout}`, "md-navigation-bar__item"] as const
  return NavigationLinks(h, {
    ...(options.key === undefined ? {} : { key: options.key }),
    props: { orientation: "horizontal" },
    view: (navigationLinks) =>
      navigationLinks
        .root(
          h.nav
            .class("md-navigation-bar", `md-navigation-bar--${layout}`)
            .attrs({ "aria-label": options.label, "data-count": String(options.destinations.length) })
        )
        .children(
          navigationLinks.list(h.ul.class("md-navigation-bar__list")).children(
            options.destinations.map((destination) => {
              const selected = destination.value === options.value
              const content = NavigationItemContent(h, destination, selected)
              return navigationLinks.item(h.li.key(destination.value).class("md-navigation-bar__slot")).children(
                destination.href === undefined
                  ? h.button
                      .class(...itemClasses)
                      .attrs({ type: "button", "aria-current": selected ? "page" : undefined })
                      .on("click", () => onSelect?.(destination.value))
                      .children(...content)
                  : navigationLinks
                      .link({
                        element: h.a.class(...itemClasses).attr("href", destination.href),
                        active: selected
                      })
                      .children(...content)
              )
            })
          )
        )
  })
}
