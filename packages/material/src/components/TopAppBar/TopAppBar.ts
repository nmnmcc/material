/**
 * TopAppBar: the search, small, medium flexible and large flexible app bars,
 * which hold a page's title and actions and react to its scrolling.
 *
 * @see https://m3.material.io/components/app-bars/specs
 *
 * **Anatomy** A sticky `<header>` that keeps the expanded height, holding a
 * surface with the leading button, the headline (title and subtitle, or an
 * image) or search bar, and the trailing actions, filled action or avatar.
 * Two-row bars draw the expanded title in a bottom row that shrinks as the
 * content scrolls; a title-large copy fades into the top row.
 *
 * **Behaviour** A view function. The caller keeps a `TopAppBarScroll` in its
 * Model, advances it with `scrollTopAppBar` from its content's scroll
 * position, and passes it back as `scroll`. `pinned` bars only fill on
 * scroll; `enterAlways` bars leave and return with the scroll direction;
 * `exitUntilCollapsed` bars collapse with the content and stay collapsed.
 *
 * **Accessibility** The title is a heading (`headingLevel`, 1 by default).
 * Icon actions are buttons named by `label`; the search bar is a button
 * named by `title` that opens search.
 *
 * **Deviations** On scroll the bar takes elevation level 2 as the surface
 * container color without a shadow, as Compose does. The title collapses as
 * Compose's TwoRowsTopAppBar does; the site shows no in-between frames.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { initialTopAppBarScroll, scrollTopAppBar, TopAppBar, TopAppBarScroll } from "@nmnmcc/material/TopAppBar"
 *
 * const InboxMessage = UiSchema.TaggedEnum({ ScrolledContent: { top: Schema.Number } })
 *
 * export const Inbox = Html.component({
 *   name: "Inbox",
 *   model: Schema.Struct({ appBar: TopAppBarScroll }),
 *   message: InboxMessage
 * }).make({
 *   init: () => ({ appBar: initialTopAppBarScroll }),
 *   update: {
 *     ScrolledContent: ($, { top }) =>
 *       $.evolve({
 *         appBar: scrollTopAppBar($.model.appBar, top, { variant: "large", behavior: "exitUntilCollapsed" })
 *       })
 *   },
 *   view: (h, model) => TopAppBar(h, { variant: "large", title: "Inbox", scroll: model.appBar })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import type { IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"
import { toolbarIconButtonContent } from "../Toolbar/Toolbar.ts"

/**
 * The app bar variants.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TopAppBarVariant = Schema.Literals(["search", "small", "medium", "large"])

/**
 * A top app bar variant: search, small, medium or large.
 *
 * @category models
 * @since 0.1.0
 */
export type TopAppBarVariant = typeof TopAppBarVariant.Type

/**
 * Where the title, or the search bar's placeholder, sits.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TopAppBarAlignment = Schema.Literals(["start", "center"])

/**
 * Where a top app bar's title or placeholder sits.
 *
 * @category models
 * @since 0.1.0
 */
export type TopAppBarAlignment = typeof TopAppBarAlignment.Type

/**
 * How the bar reacts to the content scrolling.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TopAppBarScrollBehavior = Schema.Literals(["pinned", "enterAlways", "exitUntilCollapsed"])

/**
 * How a top app bar reacts to its content scrolling.
 *
 * @category models
 * @since 0.1.0
 */
export type TopAppBarScrollBehavior = typeof TopAppBarScrollBehavior.Type

/**
 * The scroll state of an app bar.
 *
 * - `top`: the content's last scroll position.
 * - `offset`: how much height the bar has given up, collapsing or leaving.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TopAppBarScroll = Schema.Struct({ top: Schema.Finite, offset: Schema.Finite })

/**
 * The scroll state of a top app bar, as a plain object.
 *
 * @category models
 * @since 0.1.0
 */
export type TopAppBarScroll = typeof TopAppBarScroll.Type

/**
 * The scroll state of content that hasn't scrolled.
 *
 * @category utils
 * @since 0.1.0
 */
export const initialTopAppBarScroll: TopAppBarScroll = { top: 0, offset: 0 }

const COLLAPSED_HEIGHT = 64

/**
 * The height of an expanded bar (md.comp.app-bar.*.container.height).
 *
 * @category utils
 * @since 0.1.0
 */
export const expandedHeight = (options: {
  readonly variant?: TopAppBarVariant | undefined
  readonly subtitle?: string | undefined
}): number => {
  const subtitle = options.subtitle !== undefined && options.subtitle !== ""
  switch (options.variant ?? "small") {
    case "medium":
      return subtitle ? 136 : 112
    case "large":
      return subtitle ? 152 : 120
    default:
      return COLLAPSED_HEIGHT
  }
}

/**
 * The next scroll state for the content's scroll position `top`; `variant`
 * and `subtitle` set how far the bar collapses.
 *
 * @category utils
 * @since 0.1.0
 */
export const scrollTopAppBar = (
  state: TopAppBarScroll,
  top: number,
  options: {
    readonly variant?: TopAppBarVariant | undefined
    readonly subtitle?: string | undefined
    readonly behavior?: TopAppBarScrollBehavior | undefined
  }
): TopAppBarScroll => {
  // An overscroll bounce reports negative positions: the content is at its top.
  const next = Math.max(0, top)
  const height = expandedHeight(options)
  const range = height - COLLAPSED_HEIGHT
  switch (options.behavior ?? "pinned") {
    case "pinned":
      return { top: next, offset: 0 }
    case "exitUntilCollapsed":
      return { top: next, offset: Math.min(next, range) }
    case "enterAlways": {
      // Two-row bars collapse to the small bar; the small bar leaves. Never
      // give up more than the content has scrolled, or a gap would open.
      const limit = Math.min(range > 0 ? range : height, next)
      return { top: next, offset: Math.min(limit, Math.max(0, state.offset + next - state.top)) }
    }
  }
}

/**
 * An icon action, named by `label`.
 *
 * @category models
 * @since 0.1.0
 */
export interface TopAppBarAction<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress?: M | undefined
  readonly disabled?: boolean | undefined
}

/**
 * The 32dp avatar at the end of the bar, named by `label`; a button with `onPress`.
 *
 * @category models
 * @since 0.1.0
 */
export interface TopAppBarAvatar<M> {
  readonly label: string
  readonly image?: string | undefined
  readonly monogram?: string | undefined
  readonly onPress?: M | undefined
}

/**
 * A single filled or tonal icon button that replaces the trailing actions.
 *
 * @category models
 * @since 0.1.0
 */
export interface TopAppBarEmphasis<M> extends TopAppBarAction<M> {
  readonly style?: "filled" | "tonal" | undefined
  readonly width?: "default" | "wide" | undefined
}

/**
 * What an app bar takes.
 *
 * - `title`: the heading; a search app bar's accessible name.
 * - `image`: a logo that replaces a small bar's title, which becomes its alt text.
 * - `search`: the hinted text, an optional trailing icon inside the bar, and
 *   the message a press sends to open the search view.
 * - `emphasis`: replaces `actions` with one filled or tonal icon button.
 * - `scroll`: the scroll state from `scrollTopAppBar`.
 *
 * @category models
 * @since 0.1.0
 */
export interface TopAppBarOptions<M> {
  readonly title: string
  readonly variant?: TopAppBarVariant | undefined
  readonly alignment?: TopAppBarAlignment | undefined
  readonly subtitle?: string | undefined
  readonly image?: string | undefined
  readonly search?:
    | {
        readonly placeholder: string
        readonly onPress?: M | undefined
        readonly trailing?: TopAppBarAction<M> | undefined
      }
    | undefined
  readonly navigation?: TopAppBarAction<M> | undefined
  readonly actions?: ReadonlyArray<TopAppBarAction<M>> | undefined
  readonly emphasis?: TopAppBarEmphasis<M> | undefined
  readonly avatar?: TopAppBarAvatar<M> | undefined
  readonly scroll?: TopAppBarScroll | undefined
  readonly headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
}

const action = <M>(h: Html.H<M>, item: TopAppBarAction<M>, ...classNames: ReadonlyArray<string>) => {
  const button = h.button
    .class("md-toolbar-button", "md-interactive", ...classNames)
    .attrs({ type: "button", "aria-label": item.label, disabled: item.disabled === true ? "" : undefined })
    .children(...toolbarIconButtonContent(h, item.icon, false))
  return item.onPress === undefined || item.disabled === true ? button : button.on("click", item.onPress)
}

const avatar = <M>(h: Html.H<M>, item: TopAppBarAvatar<M>) => {
  const face =
    item.image !== undefined
      ? h.img.class("md-top-app-bar__avatar-image").attrs({ src: item.image, alt: "" })
      : h.span
          .class("md-top-app-bar__avatar-monogram")
          .attr("aria-hidden", "true")
          .children(item.monogram ?? item.label.slice(0, 1))
  if (item.onPress === undefined) {
    return h.span.class("md-top-app-bar__avatar").attrs({ role: "img", "aria-label": item.label }).children(face)
  }
  return h.button
    .class("md-top-app-bar__avatar", "md-interactive")
    .attrs({ type: "button", "aria-label": item.label })
    .on("click", item.onPress)
    .children(Ripple(h), face)
}

const round = (n: number) => Math.round(n * 1000) / 1000

const bezier = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3

// Compose's TopTitleAlphaEasing, cubic-bezier(0.8, 0, 0.8, 0.15): the top
// row's title shows only near the end of the collapse.
const topTitleAlpha = (fraction: number): number => {
  if (fraction <= 0) return 0
  if (fraction >= 1) return 1
  let low = 0
  let high = 1
  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2
    if (bezier(0.8, 0.8, mid) < fraction) low = mid
    else high = mid
  }
  return bezier(0, 0.15, (low + high) / 2)
}

// Past the 4dp edge space and the slots, plus the gap to the headline; 16dp
// from a bare edge.
const slotInset = (slots: number, gap: number) => (slots === 0 ? 16 : 4 + slots + gap)

/**
 * A top app bar.
 *
 * @category components
 * @since 0.1.0
 */
export const TopAppBar = <M>(h: Html.H<M>, options: TopAppBarOptions<M>) => {
  const variant = options.variant ?? "small"
  const alignment = options.alignment ?? "start"
  const subtitle = options.subtitle !== undefined && options.subtitle !== "" ? options.subtitle : undefined
  const scroll = options.scroll ?? initialTopAppBarScroll
  const height = expandedHeight({ variant, subtitle })
  const range = height - COLLAPSED_HEIGHT
  const offset = Math.max(0, Math.min(scroll.offset, range > 0 ? range : height))
  const collapsed = range > 0 ? offset / range : 1
  const hidden = range > 0 ? 0 : offset
  const emphasis = options.emphasis
  const actions = emphasis === undefined ? (options.actions ?? []) : []
  // Slot widths: 48dp per icon button and avatar, 48 or 60dp for the filled action.
  const trailing =
    actions.length * 48 +
    (options.avatar === undefined ? 0 : 48) +
    (emphasis === undefined ? 0 : emphasis.width === "wide" ? 60 : 48)
  const leading = options.navigation === undefined ? 0 : 48
  const search = variant === "search"
  // md.comp.app-bar.search.leading-space / trailing-space: 8dp around the search bar.
  const start = slotInset(leading, search ? 8 : 4)
  const end = slotInset(trailing, search ? 8 : 4)
  const centered = alignment === "center" && !search
  const level = options.headingLevel ?? 1

  const titleContent =
    options.image !== undefined && variant === "small"
      ? h.img.class("md-top-app-bar__image").attrs({ src: options.image, alt: options.title })
      : options.title
  const heading = (className: string) =>
    h.div
      .class("md-top-app-bar__title")
      .attrs({ role: "heading", "aria-level": String(level) })
      .children(titleContent)
      .class(className)
  const subtitleLine = subtitle === undefined ? null : h.div.class("md-top-app-bar__subtitle").children(subtitle)
  const twoRows = range > 0

  const headline = search
    ? (() => {
        const field = h.button
          .class("md-top-app-bar__search-field", "md-interactive")
          .attrs({ type: "button", "aria-label": options.title })
          .children(
            Ripple(h),
            h.span.class("md-top-app-bar__search-placeholder").children(options.search?.placeholder ?? options.title)
          )
        const inner = options.search?.trailing
        return h.div
          .class("md-top-app-bar__search")
          .children(
            options.search?.onPress === undefined ? field : field.on("click", options.search.onPress),
            inner === undefined ? null : action(h, inner, "md-top-app-bar__search-action")
          )
      })()
    : twoRows
      ? // The top row's copy is decoration; the heading is the expanded title.
        [
          h.div
            .class("md-top-app-bar__headline")
            .attr("aria-hidden", "true")
            .children(h.div.class("md-top-app-bar__title").children(options.title), subtitleLine),
          h.div
            .class("md-top-app-bar__expanded")
            .children(
              h.div
                .class("md-top-app-bar__headline", "md-top-app-bar__headline--expanded")
                .children(
                  heading("md-top-app-bar__title--expanded"),
                  subtitle === undefined ? null : h.div.class("md-top-app-bar__subtitle").children(subtitle)
                )
            )
        ]
      : [h.div.class("md-top-app-bar__headline").children(heading("md-top-app-bar__title--small"), subtitleLine)]

  return h.header
    .class(
      "md-top-app-bar",
      `md-top-app-bar--${variant}`,
      alignment === "center" && "md-top-app-bar--center",
      subtitle !== undefined && "md-top-app-bar--subtitle"
    )
    .attrs({ "data-scrolled": scroll.top > 0 ? "" : undefined })
    .style({ height: `${height}px` })
    .children(
      h.div
        .class("md-top-app-bar__surface")
        .style({
          height: `${height - (range > 0 ? offset : 0)}px`,
          transform: hidden > 0 ? `translateY(${-hidden}px)` : undefined,
          "--_collapsed": String(collapsed),
          "--_top-title-opacity": String(round(twoRows ? topTitleAlpha(collapsed) : 1)),
          "--_bottom-title-opacity": String(round(1 - collapsed)),
          "--_start": `${centered ? Math.max(start, end) : start}px`,
          "--_end": `${centered ? Math.max(start, end) : end}px`
        })
        .children(
          options.navigation === undefined
            ? null
            : h.div
                .class("md-top-app-bar__leading")
                .children(action(h, options.navigation, "md-top-app-bar__navigation")),
          ...(Array.isArray(headline) ? headline : [headline]),
          trailing === 0
            ? null
            : h.div
                .class("md-top-app-bar__trailing")
                .children(
                  ...actions.map((item) => action(h, item, "md-top-app-bar__action")),
                  emphasis === undefined
                    ? null
                    : action(
                        h,
                        emphasis,
                        `md-toolbar-button--${emphasis.style ?? "filled"}`,
                        `md-toolbar-button--${emphasis.width ?? "default"}`
                      ),
                  options.avatar === undefined ? null : avatar(h, options.avatar)
                )
        )
    )
}
