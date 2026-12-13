/**
 * Search: the search bar and the view it opens, docked or full-screen.
 *
 * @see https://m3.material.io/components/search/specs
 *
 * **Anatomy** The bar is a pill-shaped button with a leading icon or
 * `IconButton`, the query, up to two trailing `IconButton`s and an avatar. The
 * view is a kit `Popover` dialog holding a kit `Autocomplete` drawn inline: a
 * header (back, input, clear, actions) over a `List` of suggestions and the
 * caller's content; docked, over a scrim.
 *
 * **Behaviour** The caller owns the query and whether the view is open, which
 * it may also set itself, say from a rail button, or render the search only
 * then. The popover moves focus into the input and, on closing, back to what
 * had it. Give each search a `key`.
 *
 * **Accessibility** A live region announces how many suggestions there are.
 * Enter, Space and the arrows open the view and focus the input. The arrows move through suggestions, Enter picks or submits, Escape
 * closes and returns focus to the bar.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Search } from "@nmnmcc/material/Search"
 *
 * const MailMessage = UiSchema.TaggedEnum({
 *   ClickedSearch: {},
 *   ClosedSearch: {},
 *   UpdatedQuery: { query: Schema.String }
 * })
 *
 * export const Mail = Html.component({
 *   name: "Mail",
 *   model: Schema.Struct({ query: Schema.String, open: Schema.Boolean }),
 *   message: MailMessage
 * }).make({
 *   init: () => ({ query: "", open: false }),
 *   update: {
 *     ClickedSearch: ($) => $.evolve({ open: true }),
 *     ClosedSearch: ($) => $.evolve({ open: false }),
 *     UpdatedQuery: ($, { query }) => $.evolve({ query })
 *   },
 *   view: (h, model) =>
 *     Search(h, {
 *       key: "mail",
 *       label: "Search mail",
 *       query: model.query,
 *       open: model.open,
 *       suggestions: [{ value: "invoices", label: "Invoices", icon: "history" }],
 *       onRequestOpen: MailMessage.ClickedSearch(),
 *       onRequestClose: MailMessage.ClosedSearch(),
 *       onUpdate: (query) => MailMessage.UpdatedQuery({ query })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Autocomplete, Popover } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { IconButton } from "../IconButton/IconButton.ts"
import { List, ListIcon, ListItem } from "../List/List.ts"
import { Ripple } from "../../Ripple.ts"

/**
 * Where the view opens: in place over the bar, or filling the window.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SearchLayout = Schema.Literals(["docked", "fullScreen"])

/**
 * Where the search view opens: docked over the bar, or full-screen.
 *
 * @category models
 * @since 0.1.0
 */
export type SearchLayout = typeof SearchLayout.Type

/**
 * How the view is drawn: `contained` (Expressive) keeps the header a pill
 * and the suggestions in a container of their own; `divided` (baseline)
 * draws one container with a divider under the header.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SearchViewStyle = Schema.Literals(["contained", "divided"])

/**
 * How the search view is drawn: contained or divided.
 *
 * @category models
 * @since 0.1.0
 */
export type SearchViewStyle = typeof SearchViewStyle.Type

/**
 * One suggestion in the view.
 *
 * - `value`: what identifies it, reported by `onPick`. Unique.
 * - `label`: the headline, matched while filtering and put in the input
 *   when it is picked.
 * - `supportingText`: a second line.
 * - `icon`, `trailingIcon`: Material Symbols names, such as `"history"` and
 *   `"north_west"`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SearchSuggestion = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  supportingText: Schema.optional(Schema.String),
  icon: Schema.optional(Schema.String),
  trailingIcon: Schema.optional(Schema.String)
})

/**
 * One suggestion of the search view: its value, label, supporting text and icons.
 *
 * @category models
 * @since 0.1.0
 */
export type SearchSuggestion = typeof SearchSuggestion.Type

/**
 * An icon button in the bar or the view's header.
 *
 * @category models
 * @since 0.1.0
 */
export interface SearchAction<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress: M
}

/**
 * What a search takes.
 *
 * - `label`: names the bar, the input and the suggestions.
 * - `suggestions`: shown as given; `filter` matches them against the query.
 * - `onPick`: without it, a pick puts the suggestion's label in the query.
 * - `onSubmit`: Enter with no suggestion highlighted.
 * - `leading`: `"search"` by default, or an icon button such as a menu.
 * - `actions`: up to two icon buttons before the `avatar`.
 * - `viewActions`: icon buttons after the view's clear button.
 * - `statusText`: what is announced when the number of suggestions changes.
 *
 * @category models
 * @since 0.1.0
 */
export interface SearchOptions<M, A extends View.Children<M>, C extends View.Children<M>> {
  readonly key: string
  readonly label: string
  readonly placeholder?: string | undefined
  readonly query: string
  readonly open: boolean
  readonly suggestions?: ReadonlyArray<SearchSuggestion> | undefined
  readonly filter?: "contains" | "startsWith" | "none" | undefined
  readonly layout?: SearchLayout | undefined
  readonly viewStyle?: SearchViewStyle | undefined
  readonly leading?: IconInput | SearchAction<M> | undefined
  readonly actions?: ReadonlyArray<SearchAction<M>> | undefined
  readonly avatar?: A | undefined
  readonly viewActions?: ReadonlyArray<SearchAction<M>> | undefined
  readonly content?: C | undefined
  readonly emptyText?: string | undefined
  readonly statusText?: ((count: number) => string) | undefined
  readonly backLabel?: string | undefined
  readonly clearLabel?: string | undefined
  readonly disabled?: boolean | undefined
  readonly onRequestOpen: M
  readonly onRequestClose: M
  readonly onUpdate: (query: string) => M
  readonly onPick?: ((value: string) => M) | undefined
  readonly onSubmit?: ((query: string) => M) | undefined
}

const suggestionCount = (count: number) => `${count} ${count === 1 ? "suggestion" : "suggestions"}`

const isAction = <M>(input: IconInput | SearchAction<M>): input is SearchAction<M> =>
  typeof input === "object" && "onPress" in input

/**
 * Keeps the bar's place in the window on the search root as
 * `--md-search-bar-top`, `-right`, `-bottom` and `-left`, so the
 * full-screen view grows out of the bar and shrinks back into it. A visual
 * effect only: it reads the bar's box and writes custom properties.
 *
 * @category mounts
 * @since 0.1.0
 */
export const TrackSearchBar = Mount.make("TrackSearchBar", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const bar = node.querySelector<HTMLElement>(".md-search__bar")
    if (bar === null) return Component.noop
    const place = () => {
      const rect = bar.getBoundingClientRect()
      node.style.setProperty("--md-search-bar-top", `${rect.top}px`)
      node.style.setProperty("--md-search-bar-left", `${rect.left}px`)
      node.style.setProperty("--md-search-bar-right", `${window.innerWidth - rect.right}px`)
      node.style.setProperty("--md-search-bar-bottom", `${window.innerHeight - rect.bottom}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(bar)
    yield* Effect.addFinalizer(() => Effect.sync(() => observer.disconnect()))
    yield* Stream.mergeAll(
      [
        Stream.fromEventListener(window, "resize", { passive: true }),
        Stream.fromEventListener(window, "scroll", { passive: true, capture: true }),
        Stream.fromEventListener(bar, "pointerdown", { passive: true }),
        Stream.fromEventListener(bar, "keydown", { passive: true })
      ],
      { concurrency: "unbounded" }
    ).pipe(
      Stream.runForEach(() => Effect.sync(place)),
      Effect.forkScoped
    )
    return Component.noop
  })
)

const ActionButton = <M>(h: Html.H<M>, action: SearchAction<M>, disabled: boolean) =>
  IconButton(h, { icon: action.icon, ariaLabel: action.label, disabled, onPress: action.onPress })

/**
 * A search bar and the search view it opens. See the module documentation
 * and {@link SearchOptions}.
 *
 * @category components
 * @since 0.1.0
 */
export const Search = <M, A extends View.Children<M> = [], C extends View.Children<M> = []>(
  h: Html.H<M>,
  options: SearchOptions<M, A, C>
) => {
  const layout = options.layout ?? "docked"
  const viewStyle = options.viewStyle ?? "contained"
  const fullScreen = layout === "fullScreen"
  const disabled = options.disabled === true
  const placeholder = options.placeholder ?? options.label
  const suggestions = options.suggestions ?? []
  const byValue = new Map(suggestions.map((suggestion) => [suggestion.value, suggestion]))
  const leading = options.leading ?? "search"
  const onPick = options.onPick
  const onSubmit = options.onSubmit

  const barId = h.id("md-search-bar", options.key)

  // No popover trigger: the kit would give focus back to it rather than to
  // whatever had it, such as a button elsewhere that opened the view.
  return Popover(h, {
    key: options.key,
    props: {
      open: options.open,
      // Docked, focus leaving the view closes it; full-screen, it stays in.
      modal: fullScreen,
      anchor: barId,
      side: "bottom",
      align: "start",
      collisionAvoidance: { side: "none", align: "none", fallbackAxisSide: "none" },
      // Docked, the view covers the bar it grows from; full-screen, it is
      // placed at the window's corner and fills it.
      ...(fullScreen
        ? { anchor: { x: 0, y: 0, width: 0, height: 0 }, positionMethod: "fixed" as const }
        : { sideOffset: -56 })
    },
    onEmit: {
      RequestedOpen: () => options.onRequestOpen,
      RequestedClose: () => options.onRequestClose,
      Settled: () => undefined
    },
    view: (popover) =>
      Autocomplete(h, {
        key: "suggestions",
        props: {
          open: options.open,
          value: options.query,
          items: suggestions.map(({ label, value }) => ({ value, label })),
          filter: options.filter ?? "none",
          inline: true,
          disabled
        },
        onEmit: {
          RequestedOpen: () => undefined,
          // Inline, it hears Escape and a pick first.
          RequestedClose: () => options.onRequestClose,
          Updated: ({ reason, value }) => {
            // The query outlives the view.
            if (reason === "escape-key") return undefined
            if (reason === "item-press" && onPick !== undefined) {
              const picked = suggestions.find((suggestion) => suggestion.label === value)
              if (picked !== undefined) return onPick(picked.value)
            }
            return options.onUpdate(value)
          },
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) => {
          const item = (value: string) => {
            const suggestion = byValue.get(value)
            return ListItem(h, {
              element: autocomplete.item({ element: h.div.class("md-search__item"), value }),
              headline: suggestion?.label ?? value,
              supportingText: suggestion?.supportingText,
              leading: suggestion?.icon === undefined ? undefined : [ListIcon(h, suggestion.icon)],
              trailing: suggestion?.trailingIcon === undefined ? undefined : [ListIcon(h, suggestion.trailingIcon)]
            })
          }

          const root = h.div.class(
            "md-search",
            `md-search--${fullScreen ? "full-screen" : "docked"}`,
            `md-search--${viewStyle}`
          )

          return (fullScreen ? root.onMount(TrackSearchBar()) : root).children(
            autocomplete.label(h.div.class("md-visually-hidden")).children(options.label),
            h.div
              .class("md-search__bar")
              .attr("id", barId)
              .children(
                h.button
                  .class("md-search__trigger", "md-interactive")
                  .attrs({
                    type: "button",
                    // Safari focuses a clicked button only with a tabindex, and
                    // focus has to have been on the bar to come back to it.
                    tabindex: "0",
                    "aria-haspopup": "dialog",
                    "aria-expanded": `${options.open}`,
                    "aria-label": options.query === "" ? options.label : `${options.label}: ${options.query}`,
                    disabled: disabled ? "" : undefined
                  })
                  .on("click", () => options.onRequestOpen)
                  .on(
                    "keydown",
                    ({ key }) => (key === "ArrowDown" || key === "ArrowUp" ? options.onRequestOpen : undefined),
                    {
                      preventDefault: true
                    }
                  )
                  .children(
                    Ripple(h),
                    h.span
                      .class("md-search__text", options.query === "" && "md-search__placeholder")
                      .children(options.query === "" ? placeholder : options.query)
                  ),
                h.span
                  .class("md-search__leading")
                  .children(isAction(leading) ? ActionButton(h, leading, disabled) : Icon(h, leading)),
                h.span
                  .class("md-search__trailing")
                  .children(
                    ...(options.actions ?? []).slice(0, 2).map((action) => ActionButton(h, action, disabled)),
                    options.avatar === undefined ? null : h.span.class("md-search__avatar").children(options.avatar)
                  )
              ),
            popover.portal(h.div.class("md-search__portal"))?.children(
              fullScreen ? undefined : popover.backdrop(h.div.class("md-search__scrim")),
              popover.positioner(h.div.class("md-search__positioner")).children(
                popover
                  .popup(h.div.class("md-search__view"))
                  .attr("aria-label", options.label)
                  .children(
                    h.form
                      .class("md-search__form")
                      .attr("role", "search")
                      .on("submit", () => onSubmit?.(options.query))
                      .children(
                        h.div.class("md-search__header").children(
                          ActionButton(
                            h,
                            {
                              icon: "arrow_back",
                              label: options.backLabel ?? "Back",
                              onPress: options.onRequestClose
                            },
                            false
                          ).class("md-search__back"),
                          autocomplete.input(
                            popover.initialFocus(
                              h.input
                                .class("md-search__input")
                                .attrs({ type: "search", placeholder, enterkeyhint: "search" })
                            )
                          ),
                          autocomplete.clear({
                            element: IconButton(h, { icon: "close", ariaLabel: options.clearLabel ?? "Clear" })
                          }),
                          ...(options.viewActions ?? []).map((action) => ActionButton(h, action, disabled))
                        ),
                        autocomplete.status(h.div.class("md-visually-hidden")).children(
                          // The empty text is a live region of its own.
                          autocomplete.items.length === 0 && options.emptyText !== undefined
                            ? ""
                            : (options.statusText ?? suggestionCount)(autocomplete.items.length)
                        ),
                        viewStyle === "divided" ? h.div.class("md-search__divider").attr("aria-hidden", "true") : null,
                        h.div.class("md-search__results").children(
                          List(h, {
                            style: viewStyle === "divided" ? "baseline" : "expressive",
                            element: autocomplete.list(h.div.class("md-search__list"))
                          }).children(autocomplete.items.map(({ value }) => item(value))),
                          options.emptyText === undefined
                            ? null
                            : autocomplete.empty(h.div.class("md-search__empty")).children(options.emptyText),
                          options.content === undefined
                            ? null
                            : h.div.class("md-search__content").children(options.content)
                        )
                      )
                  )
              )
            )
          )
        }
      })
  })
}
