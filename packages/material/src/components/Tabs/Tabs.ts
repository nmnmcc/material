/**
 * Tabs: primary tabs head a content pane, secondary tabs divide one.
 *
 * @see https://m3.material.io/components/tabs/specs
 *
 * **Anatomy** A `tablist` of `<button role="tab">` with an active indicator
 * and a bottom divider, and the selected `tabpanel`. A tab holds an icon, a
 * label or both, and an optional badge. Tabs are fixed (equal widths) or
 * `scrollable` (hugging, 52dp in).
 *
 * **Behaviour** The caller owns `value`; a selection sends `onSelect`. The
 * indicator stretches to the new tab, its leading edge first, and a
 * scrollable list brings that tab to its middle.
 *
 * **Accessibility** The kit's `Tabs`: one tab stop, Left, Right, Home and End
 * move. With `manual` activation Space or Enter selects. Disabled tabs take
 * focus but can't be selected.
 *
 * **Deviations** The divider and the pressed layer of inactive primary tabs
 * follow the diagrams (outline variant, on surface), not their tokens.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Tabs } from "@nmnmcc/material/Tabs"
 *
 * const TripMessage = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })
 *
 * export const Trip = Html.component({
 *   name: "Trip",
 *   model: Schema.Struct({ tab: Schema.String }),
 *   message: TripMessage
 * }).make({
 *   init: () => ({ tab: "flights" }),
 *   update: { SelectedTab: ($, { tab }) => $.evolve({ tab }) },
 *   view: (h, model) =>
 *     Tabs(h, {
 *       label: "Trip",
 *       value: model.tab,
 *       tabs: [
 *         { value: "flights", label: "Flights", icon: "flight" },
 *         { value: "hotels", label: "Hotels", icon: "hotel" }
 *       ],
 *       onSelect: (tab) => TripMessage.SelectedTab({ tab }),
 *       panel: (tab) => [h.p.children(tab === "flights" ? "No flights booked" : "No hotels booked")]
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Tabs as KitTabs } from "effect/ui/kit"
import { Badge, BadgeAnchor } from "../Badge/Badge.ts"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * Primary or secondary tabs.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TabsVariant = Schema.Literals(["primary", "secondary"])

/**
 * The level of a tab row: primary under an app bar, secondary within content.
 *
 * @category models
 * @since 0.1.0
 */
export type TabsVariant = typeof TabsVariant.Type

/**
 * Whether the arrow keys select, or Space and Enter do.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TabsActivation = Schema.Literals(["automatic", "manual"])

/**
 * When moving focus between tabs selects them.
 *
 * @category models
 * @since 0.1.0
 */
export type TabsActivation = typeof TabsActivation.Type

/**
 * One tab.
 *
 * - `iconOnly`: draw only the icon; `label` still names it.
 * - `badge`: `true` for a dot, a string for a large badge.
 * - `badgeLabel`: what the badge means, for assistive technology.
 *
 * @category models
 * @since 0.1.0
 */
export interface Tab {
  readonly value: string
  readonly label?: string | undefined
  readonly icon?: IconInput | undefined
  readonly iconOnly?: boolean | undefined
  readonly badge?: boolean | string | undefined
  readonly badgeLabel?: string | undefined
  readonly disabled?: boolean | undefined
}

/**
 * What tabs take.
 *
 * - `label`: names the tab list.
 * - `scrollable`: tabs hug their content and scroll; fixed by default.
 * - `panel`: draws the selected tab's panel.
 *
 * @category models
 * @since 0.1.0
 */
export interface TabsOptions<M, R = never> {
  readonly key?: string | undefined
  readonly label: string
  readonly value: string | null
  readonly tabs: ReadonlyArray<Tab>
  readonly variant?: TabsVariant | undefined
  readonly scrollable?: boolean | undefined
  readonly activation?: TabsActivation | undefined
  readonly onSelect?: ((value: string) => M) | undefined
  readonly panel?: ((value: string) => View.Children<M, R>) | undefined
}

/** Writes the indicator's edges, noting which way it moves for the easing. */
const setEdges = (node: HTMLElement, list: HTMLElement, left: number, width: number) => {
  const previous = Number.parseFloat(node.style.getPropertyValue("--_left"))
  if (left !== previous) node.setAttribute("data-direction", left < previous ? "left" : "right")
  node.style.setProperty("--_left", `${left}px`)
  node.style.setProperty("--_right", `${list.clientWidth - left - width}px`)
  node.style.setProperty("--_width", `${width}px`)
}

/**
 * Scrolls a tab list so that `tab` sits in its middle, as far as the ends
 * allow (Compose's scrollable tab row). Physical offsets, so it works in both
 * text directions.
 */
const centre = (list: HTMLElement, tab: HTMLElement, smooth: boolean) => {
  if (list.scrollWidth <= list.clientWidth) return
  const listRect = list.getBoundingClientRect()
  const rect = tab.getBoundingClientRect()
  list.scrollBy({
    left: rect.left + rect.width / 2 - (listRect.left + listRect.width / 2),
    behavior: smooth ? "smooth" : "instant"
  })
}

/**
 * Keeps the indicator under the active tab (or its `content`) and scrolls a
 * scrollable list to it.
 *
 * @category mounts
 * @since 0.1.0
 */
export const PlaceTabIndicator = Mount.make(
  "PlaceTabIndicator",
  { args: { value: Schema.NullOr(Schema.String), content: Schema.Boolean } },
  (node: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      const list = node.parentElement
      const view = node.ownerDocument.defaultView
      if (list === null || view === null) return Component.noop
      let args = initial
      const activeTab = () =>
        args.value === null
          ? null
          : (Array.from(list.querySelectorAll<HTMLElement>("[data-tab-value]")).find(
              (element) => element.dataset["tabValue"] === args.value
            ) ?? null)
      const reveal = (smooth: boolean) => {
        const tab = activeTab()
        if (tab === null) return
        centre(list, tab, smooth && !view.matchMedia("(prefers-reduced-motion: reduce)").matches)
      }
      const measure = () => {
        const tab = activeTab()
        const target = tab === null ? null : args.content ? tab.querySelector<HTMLElement>(".md-tabs__content") : tab
        if (target === null) {
          node.removeAttribute("data-placed")
          return
        }
        const rect = target.getBoundingClientRect()
        const listRect = list.getBoundingClientRect()
        setEdges(node, list, rect.left - listRect.left + list.scrollLeft - list.clientLeft, rect.width)
        if (!node.hasAttribute("data-placed")) {
          // Commit the first placement before transitions apply.
          node.getBoundingClientRect()
          node.setAttribute("data-placed", "")
        }
      }
      const observer = typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(() => measure())
      const observe = () => {
        if (observer === null) return
        observer.disconnect()
        observer.observe(list)
        for (const tab of list.querySelectorAll(".md-tabs__content")) observer.observe(tab)
      }
      measure()
      observe()
      reveal(false)
      yield* Effect.addFinalizer(() => Effect.sync(() => observer?.disconnect()))
      yield* changes.pipe(
        Stream.runForEach((next) =>
          Effect.sync(() => {
            const picked = next.value !== args.value
            args = next
            measure()
            observe()
            if (picked) reveal(true)
          })
        ),
        Effect.forkScoped
      )
      return Component.noop
    })
)

const tabLayout = (tab: Tab, variant: TabsVariant) => {
  const icon = tab.icon !== undefined
  const label = tab.label !== undefined && tab.iconOnly !== true
  if (icon && label) return variant === "primary" ? "stacked" : "inline"
  return icon ? "icon" : "label"
}

/**
 * Tabs and their panels.
 *
 * @category components
 * @since 0.1.0
 */
export const Tabs = <M, R = never>(h: Html.H<M>, options: TabsOptions<M, R>) => {
  const variant = options.variant ?? "primary"
  const onSelect = options.onSelect
  const panel = options.panel
  const stacked = variant === "primary" && options.tabs.some((tab) => tabLayout(tab, variant) === "stacked")
  return KitTabs(h, {
    ...(options.key === undefined ? {} : { key: options.key }),
    props: {
      value: options.value,
      tabs: options.tabs.map((tab) => ({ value: tab.value, disabled: tab.disabled === true })),
      activateOnFocus: options.activation !== "manual"
    },
    onEmit: { Selected: ({ value }) => onSelect?.(value) },
    view: (tabs) =>
      tabs
        .root(
          h.div.class(
            "md-tabs",
            `md-tabs--${variant}`,
            options.scrollable === true ? "md-tabs--scrollable" : "md-tabs--fixed",
            stacked && "md-tabs--stacked"
          )
        )
        .children(
          h.div.class("md-tabs__bar").children(
            tabs.list(h.div.class("md-tabs__list").attr("aria-label", options.label)).children(
              h.span
                .class("md-tabs__indicator")
                .attr("aria-hidden", "true")
                .onMount(PlaceTabIndicator({ value: options.value, content: variant === "primary" })),
              options.tabs.map((tab) => {
                const layout = tabLayout(tab, variant)
                const hasBadge = tab.badge !== undefined && tab.badge !== false
                const badge = hasBadge
                  ? Badge(h, typeof tab.badge === "string" ? { value: tab.badge } : {})
                      .class("md-tabs__badge")
                      .attr("aria-hidden", "true")
                  : null
                const meaning = hasBadge
                  ? (tab.badgeLabel ?? (typeof tab.badge === "string" ? tab.badge : undefined))
                  : undefined
                const iconBox =
                  tab.icon === undefined
                    ? null
                    : BadgeAnchor(h, {
                        badge: layout === "inline" ? null : badge,
                        children: [Icon(h, tab.icon, { filled: tab.value === options.value })]
                      }).class("md-tabs__icon")
                const label =
                  layout === "icon" || tab.label === undefined
                    ? null
                    : h.span
                        .class("md-tabs__label")
                        .children(
                          tab.label,
                          meaning === undefined ? null : h.span.class("md-visually-hidden").children(`, ${meaning}`)
                        )
                const trailingBadge = layout === "label" || layout === "inline" ? badge : null
                return tabs
                  .tab({
                    element: h.button.class("md-tabs__tab", "md-interactive", `md-tabs__tab--${layout}`).attrs({
                      type: "button",
                      "data-tab-value": tab.value,
                      "aria-label":
                        layout === "icon" && tab.label !== undefined
                          ? `${tab.label}${meaning === undefined ? "" : `, ${meaning}`}`
                          : undefined
                    }),
                    value: tab.value
                  })
                  .children(Ripple(h), h.span.class("md-tabs__content").children(iconBox, label), trailingBadge)
              })
            )
          ),
          panel === undefined
            ? null
            : options.tabs.map((tab) =>
                tabs
                  .panel({ element: h.div.class("md-tabs__panel"), value: tab.value })
                  ?.children(panel(tab.value) as View.Children<M, NoInfer<R>>)
              )
        )
  })
}
