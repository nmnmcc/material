/**
 * Card: an elevated, filled or outlined surface for content and actions about
 * one subject.
 *
 * @see https://m3.material.io/components/cards/specs
 *
 * **Anatomy** An `<article>` frame. The optional parts are a header, media,
 * text content and actions. `CardAction` or `CardLink` is an overlay over the
 * whole card that takes every press outside the card's own controls.
 *
 * **Behaviour** Stateless. The caller owns `dragged` and receives the action's
 * message.
 *
 * **Accessibility** The "block link" pattern: the action is one tab stop named
 * by its `label`; the text stays readable and the other controls keep their
 * own tab stops.
 *
 * **Deviations** The site sizes only the container (12dp corners, 16dp side
 * padding); the header, media and actions layouts are the library's own.
 *
 * @example
 * ```ts
 * import { Card, CardAction, CardContent, CardHeadline, CardSupportingText } from "@nmnmcc/material/Card"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const AlbumsMessage = UiSchema.TaggedEnum({ ClickedAlbum: {} })
 *
 * export const Album = Html.component({
 *   name: "Album",
 *   model: Schema.Struct({ opened: Schema.Boolean }),
 *   message: AlbumsMessage
 * }).make({
 *   init: () => ({ opened: false }),
 *   update: { ClickedAlbum: ($) => $.evolve({ opened: true }) },
 *   view: (h) =>
 *     Card(h, { variant: "outlined" }).children(
 *       CardAction(h, { label: "Open Glass Souls", onPress: AlbumsMessage.ClickedAlbum() }),
 *       CardContent(h).children(
 *         CardHeadline(h, { title: "Glass Souls", subhead: "Ash & Static" }),
 *         CardSupportingText(h).children("Twelve songs recorded live in one night.")
 *       )
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Button as KitButton } from "effect/ui/kit"
import { Ripple } from "../../Ripple.ts"
import { className } from "../../Typography.ts"

/**
 * The card styles.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CardVariant = Schema.Literals(["elevated", "filled", "outlined"])

/**
 * A card style: `"elevated"`, `"filled"` or `"outlined"`.
 *
 * @category models
 * @since 0.1.0
 */
export type CardVariant = typeof CardVariant.Type

/**
 * Content stacked top to bottom, or a header beside the media.
 *
 * @category schemas
 * @since 0.1.0
 */
export const CardLayout = Schema.Literals(["stacked", "horizontal"])

/**
 * A card layout: `"stacked"` or `"horizontal"`.
 *
 * @category models
 * @since 0.1.0
 */
export type CardLayout = typeof CardLayout.Type

/**
 * What a card takes.
 *
 * - `dragged`: shows the dragged elevation and state layer.
 *
 * @category models
 * @since 0.1.0
 */
export interface CardOptions {
  readonly variant?: CardVariant | undefined
  readonly layout?: CardLayout | undefined
  readonly dragged?: boolean | undefined
}

/**
 * A card frame; put `CardAction` or `CardLink` first to make it pressable.
 *
 * @category components
 * @since 0.1.0
 */
export const Card = <M>(h: Html.H<M>, options: CardOptions = {}) =>
  h.article
    .class("md-card", `md-card--${options.variant ?? "elevated"}`, `md-card--${options.layout ?? "stacked"}`)
    .attr("data-dragged", options.dragged === true ? "" : undefined)

/**
 * A button over the whole card, drawn as its first child.
 *
 * - `label`: the accessible name, usually the headline.
 *
 * @category components
 * @since 0.1.0
 */
export const CardAction = <M>(
  h: Html.H<M>,
  options: { readonly label: string; readonly onPress?: M | undefined; readonly disabled?: boolean | undefined }
) =>
  KitButton(h, { props: { disabled: options.disabled === true }, onPress: options.onPress })
    .class("md-card__action", "md-interactive")
    .attr("aria-label", options.label)
    .children(Ripple(h))

/**
 * A link over the whole card; disabled, it has no `href`.
 *
 * @category components
 * @since 0.1.0
 */
export const CardLink = <M>(
  h: Html.H<M>,
  options: { readonly label: string; readonly href: string; readonly disabled?: boolean | undefined }
) =>
  h.a
    .class("md-card__action", "md-interactive")
    .attrs({
      href: options.disabled === true ? undefined : options.href,
      role: options.disabled === true ? "link" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined,
      "aria-label": options.label
    })
    .children(Ripple(h))

/**
 * A headline and subhead with an optional leading avatar and trailing action.
 *
 * @category components
 * @since 0.1.0
 */
export const CardHeader = <M, R = never>(
  h: Html.H<M>,
  options: {
    readonly headline: string
    readonly subhead?: string | undefined
    readonly leading?: View.Children<M, R> | undefined
    readonly trailing?: View.Children<M, R> | undefined
  }
) =>
  h.div
    .class("md-card__header")
    .children(
      h.div
        .class("md-card__header-content")
        .children(
          options.leading === undefined
            ? null
            : h.div.class("md-card__header-leading").children(options.leading as View.Children<M, NoInfer<R>>),
          h.div
            .class("md-card__header-text")
            .children(
              h.div.class("md-card__header-headline", className("titleMedium")).children(options.headline),
              options.subhead === undefined
                ? null
                : h.div.class("md-card__header-subhead", className("bodyMedium")).children(options.subhead)
            )
        ),
      options.trailing === undefined
        ? null
        : h.div.class("md-card__header-trailing").children(options.trailing as View.Children<M, NoInfer<R>>)
    )

/**
 * An image cropped to cover its box, or a placeholder without `src`.
 *
 * @category components
 * @since 0.1.0
 */
export const CardMedia = <M>(
  h: Html.H<M>,
  options: { readonly src?: string | undefined; readonly alt?: string | undefined } = {}
) =>
  h.div
    .class("md-card__media")
    .children(
      options.src === undefined
        ? null
        : h.img.class("md-card__media-image").attrs({ src: options.src, alt: options.alt ?? "", loading: "lazy" })
    )

/**
 * The padded column of the text content.
 *
 * @category components
 * @since 0.1.0
 */
export const CardContent = <M>(h: Html.H<M>) => h.div.class("md-card__content")

/**
 * The title and subhead of the text content.
 *
 * @category components
 * @since 0.1.0
 */
export const CardHeadline = <M>(
  h: Html.H<M>,
  options: { readonly title: string; readonly subhead?: string | undefined }
) =>
  h.div
    .class("md-card__headline")
    .children(
      h.div.class("md-card__title", className("bodyLarge")).children(options.title),
      options.subhead === undefined
        ? null
        : h.div.class("md-card__subhead", className("bodyMedium")).children(options.subhead)
    )

/**
 * The supporting text paragraph.
 *
 * @category components
 * @since 0.1.0
 */
export const CardSupportingText = <M>(h: Html.H<M>) => h.p.class("md-card__supporting-text", className("bodyMedium"))

/**
 * A row of buttons at the card's end.
 *
 * @category components
 * @since 0.1.0
 */
export const CardActions = <M>(h: Html.H<M>) => h.div.class("md-card__actions")
