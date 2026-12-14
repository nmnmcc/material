/**
 * Feed layout: items such as cards in a grid whose columns follow the window,
 * one column in compact windows and as many as fit from medium up.
 *
 * @see https://m3.material.io/foundations/layout/canonical-examples/feed
 * @see https://m3.material.io/components/cards/specs
 *
 * **Anatomy** A grid inside the window margins; each child is an item.
 *
 * **Behaviour** As the feed page asks:
 *
 * | Breakpoint      | Columns                                                  |
 * | --------------- | -------------------------------------------------------- |
 * | Compact         | One: items stack and fill the width                      |
 * | Medium and up   | As many as fit at `minItemWidth`, sharing the width      |
 *
 * Wider windows get more columns, and each column grows until another fits.
 * Margins are 16dp in compact windows and 24dp from medium up; items are 8dp
 * apart, the most the cards specs allow between cards. Items keep their order,
 * reading across each row. An item can take a whole row to group content
 * ("feed items can change size") with `.attrs(feedRow)`.
 *
 * **Accessibility** The DOM order is the reading order, row by row. The
 * grid adds no role: give the items their own semantics, such as `article`.
 *
 * **Deviations** The site sets no column width: `minItemWidth` is the
 * caller's, as with Compose's `GridCells.Adaptive`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { FeedLayout, feedRow } from "@nmnmcc/material/adaptive/FeedLayout"
 * import { Card } from "@nmnmcc/material/Card"
 *
 * const stories = ["Tides", "Dunes", "Fjords", "Reefs"]
 *
 * export const News = Html.component({ name: "News", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     FeedLayout(h, {
 *       minItemWidth: 280,
 *       items: stories.map((story, index) =>
 *         Card(h, { variant: "filled" })
 *           .key(story)
 *           .attrs(index === 0 ? feedRow : {})
 *           .children(h.h2(story))
 *       )
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/**
 * What a feed layout takes.
 *
 * - `items`: the feed's items, in reading order.
 * - `minItemWidth`: the narrowest an item gets from medium windows up, in dp.
 * - `label`: names the feed, which makes it a region.
 *
 * @category models
 * @since 0.4.0
 */
export interface FeedLayoutOptions<M, R = never> {
  readonly items: View.Children<M, R>
  readonly minItemWidth: number
  readonly label?: string | undefined
}

/**
 * The attribute that makes an item take a whole row of the feed, whatever
 * the number of columns: `Card(h).attrs(feedRow)`.
 *
 * @category utils
 * @since 0.4.0
 */
export const feedRow = { "data-feed-span": "row" } as const

/**
 * A feed layout.
 *
 * @category components
 * @since 0.4.0
 */
export const FeedLayout = <M, R = never>(h: Html.H<M>, options: FeedLayoutOptions<M, R>) =>
  h.div
    .class("md-feed-layout")
    .attrs({ role: options.label === undefined ? undefined : "region", "aria-label": options.label })
    .style({ "--_min-item-width": `${options.minItemWidth}px` })
    .children(options.items)
