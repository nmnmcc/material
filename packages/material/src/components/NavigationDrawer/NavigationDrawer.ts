/**
 * Navigation drawer: destinations in a 360dp sheet, standard or modal.
 *
 * @see https://m3.material.io/components/navigation-drawer/specs
 *
 * **Anatomy** A `<nav>` with an optional headline and sections divided by a
 * line. An item (`<a>` with `href`, else `<button>`) is a 56dp pill with an
 * icon, the label and trailing badge text.
 *
 * **Behaviour** The caller owns `value` and, for a modal drawer, `open`. The
 * modal one is the kit's `Drawer`: it asks to close on Escape, a press on the
 * scrim or a swipe.
 *
 * **Accessibility** The current item has `aria-current="page"`. Up and Down
 * move between links. Moving focus to the section a destination opens is the
 * app's to do (see `finalFocus`).
 *
 * **Deviations** The scrim is the scrim role at 32%, as the other sheets; its
 * baseline token is a palette tone at 40%. The expressive update replaces the
 * drawer with the expanded `NavigationRail`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { NavigationDrawer } from "@nmnmcc/material/NavigationDrawer"
 *
 * const MailMessage = UiSchema.TaggedEnum({ SelectedFolder: { folder: Schema.String } })
 *
 * export const Mail = Html.component({
 *   name: "Mail",
 *   model: Schema.Struct({ folder: Schema.String }),
 *   message: MailMessage
 * }).make({
 *   init: () => ({ folder: "inbox" }),
 *   update: { SelectedFolder: ($, { folder }) => $.evolve({ folder }) },
 *   view: (h, model) =>
 *     NavigationDrawer(h, {
 *       label: "Mail",
 *       headline: "Mail",
 *       value: model.folder,
 *       sections: [
 *         {
 *           destinations: [
 *             { value: "inbox", label: "Inbox", icon: "inbox", badge: "24" },
 *             { value: "sent", label: "Sent", icon: "send" }
 *           ]
 *         },
 *         { header: "Labels", destinations: [{ value: "family", label: "Family", icon: "label" }] }
 *       ],
 *       onSelect: (folder) => MailMessage.SelectedFolder({ folder })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import type { Html } from "effect/ui/html"
import { Drawer, NavigationLinks } from "effect/ui/kit"
import { Badge } from "../Badge/Badge.ts"
import { Icon } from "../../Icon.ts"
import {
  DestinationBadgeLabel,
  type NavigationDestination,
  type NavigationSection
} from "../NavigationBar/NavigationBar.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * A modal drawer's state.
 *
 * - `onRequestClose`: sent on Escape, a scrim press or a swipe.
 * - `direction`: the text direction, which sets the way it swipes.
 * - `finalFocus`: `false` leaves focus alone on close, for the app to move it
 *   to the section it opened; by default it returns to where it was.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationDrawerModal<M> {
  readonly open: boolean
  readonly onRequestClose: M
  readonly direction?: "ltr" | "rtl" | undefined
  readonly finalFocus?: boolean | undefined
}

/**
 * What a navigation drawer takes.
 *
 * - `icons`: draw the destinations' icons; `true` by default.
 * - `modal`: makes the drawer modal.
 *
 * @category models
 * @since 0.1.0
 */
export interface NavigationDrawerOptions<M> {
  readonly key?: string | undefined
  readonly label: string
  readonly headline?: string | undefined
  readonly sections: ReadonlyArray<NavigationSection>
  readonly value: string | null
  readonly icons?: boolean | undefined
  readonly onSelect?: ((value: string) => M) | undefined
  readonly modal?: NavigationDrawerModal<M> | undefined
}

const itemContent = <M>(h: Html.H<M>, destination: NavigationDestination, selected: boolean, icons: boolean) => [
  Ripple(h),
  icons ? Icon(h, destination.icon, { filled: selected }).class("md-navigation-drawer__icon") : null,
  // The badge's description goes inside the label: a direct child of an
  // .md-interactive element is positioned, which a visually hidden one mustn't be.
  h.span.class("md-navigation-drawer__label").children(destination.label, DestinationBadgeLabel(h, destination)),
  destination.badge === undefined
    ? null
    : destination.badge === true
      ? Badge(h).class("md-navigation-drawer__dot")
      : h.span.class("md-navigation-drawer__trailing").attr("aria-hidden", "true").children(destination.badge)
]

const drawerBody = <M>(h: Html.H<M>, options: NavigationDrawerOptions<M>, key: string) => {
  const onSelect = options.onSelect
  const icons = options.icons !== false
  return NavigationLinks(h, {
    key,
    props: { orientation: "vertical" },
    view: (navigationLinks) =>
      navigationLinks
        .root(
          h.nav
            .class("md-navigation-drawer", options.modal !== undefined && "md-navigation-drawer--modal")
            .attr("aria-label", options.label)
        )
        .children(
          options.headline === undefined
            ? null
            : h.div.class("md-navigation-drawer__headline").children(options.headline),
          navigationLinks.list(h.ul.class("md-navigation-drawer__sections")).children(
            options.sections.map((section, index) =>
              navigationLinks
                .item(h.li.key(section.header ?? `section-${index}`).class("md-navigation-drawer__section"))
                .children(
                  section.header === undefined
                    ? null
                    : h.span
                        .class("md-navigation-drawer__section-header")
                        .attr("aria-hidden", "true")
                        .children(section.header),
                  h.ul
                    .class("md-navigation-drawer__destinations")
                    .attr("aria-label", section.header)
                    .children(
                      section.destinations.map((destination) => {
                        const selected = destination.value === options.value
                        const content = itemContent(h, destination, selected, icons)
                        const classes = ["md-navigation-drawer__item", "md-interactive"] as const
                        return h.li
                          .key(destination.value)
                          .class("md-navigation-drawer__slot")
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
          )
        )
  })
}

/**
 * A navigation drawer.
 *
 * @category components
 * @since 0.1.0
 */
export const NavigationDrawer = <M>(h: Html.H<M>, options: NavigationDrawerOptions<M>) => {
  const key = options.key ?? "drawer"
  const modal = options.modal
  if (modal === undefined) return drawerBody(h, options, key)
  return Drawer(h, {
    key: `${key}-modal`,
    props: {
      open: modal.open,
      finalFocus: modal.finalFocus,
      swipeDirection: modal.direction === "rtl" ? "right" : "left"
    },
    onEmit: {
      RequestedClose: () => modal.onRequestClose,
      RequestedOpen: () => undefined,
      Settled: () => undefined,
      Snapped: () => undefined
    },
    view: (drawer) =>
      h.div
        .class("md-navigation-drawer-host")
        .children(
          drawer
            .portal(h.div)
            ?.children(
              drawer.backdrop(h.div.class("md-navigation-drawer__scrim")),
              drawer
                .popup(h.div.class("md-navigation-drawer__popup").attr("aria-label", options.label))
                .children(drawerBody(h, options, key))
            )
        )
  })
}
