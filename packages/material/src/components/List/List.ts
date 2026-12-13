/**
 * List: rows of text with leading and trailing elements, in the expressive and
 * the baseline style.
 *
 * @see https://m3.material.io/components/lists/specs
 *
 * **Anatomy** A `<ul>` of rows: an optional leading element (icon, monogram,
 * avatar, image, video, or a control), overline, headline and supporting text,
 * and a trailing element. A row is static (`ListItem`), one action
 * (`ListItemButton`, `ListItemLink`, `ListItemLabel`) or a primary action with
 * others (`ListItemMultiAction`). `ListAccordion` expands rows,
 * `ListSwipeItem` reveals actions, `ListSortable` reorders by dragging.
 *
 * **Behaviour** Selection and order belong to the caller: `InteractiveList`
 * reports `Selected`, `ListSortable` sends `onReorder`.
 *
 * **Accessibility** `InteractiveList` makes the list one tab stop; the arrow
 * keys move through it and wrap, visiting each action of a multi-action row
 * when it is an `item` part. A selection list is a `listbox`. A drag
 * handle also reorders from the keyboard and announces each move.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { List, ListIcon, ListItemButton } from "@nmnmcc/material/List"
 *
 * const SettingsMessage = UiSchema.TaggedEnum({ ClickedSetting: { id: Schema.String } })
 *
 * export const Settings = Html.component({
 *   name: "Settings",
 *   model: Schema.Struct({ open: Schema.String }),
 *   message: SettingsMessage
 * }).make({
 *   init: () => ({ open: "" }),
 *   update: { ClickedSetting: ($, { id }) => $.evolve({ open: id }) },
 *   view: (h) =>
 *     List(h, { variant: "segmented", label: "Settings" }).children(
 *       ListItemButton(h, {
 *         headline: "Wi-Fi",
 *         supportingText: "Connected",
 *         leading: [ListIcon(h, "wifi")],
 *         onPress: SettingsMessage.ClickedSetting({ id: "wifi" })
 *       }),
 *       ListItemButton(h, {
 *         headline: "Bluetooth",
 *         leading: [ListIcon(h, "bluetooth")],
 *         onPress: SettingsMessage.ClickedSetting({ id: "bluetooth" })
 *       })
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream, type Scope } from "effect"
import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import {
  Accordion,
  AccordionItem,
  Button as KitButton,
  ListNavigation,
  SortableList,
  type SortableListAnnouncement,
  Swipe
} from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple } from "../../Ripple.ts"

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

/**
 * The expressive and the baseline list.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListStyle = Schema.Literals(["expressive", "baseline"])

/**
 * A list style: expressive or baseline.
 *
 * @category models
 * @since 0.1.0
 */
export type ListStyle = typeof ListStyle.Type

/**
 * The densities of the baseline list: each step takes 8dp off a row.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListDensity = Schema.Literals([0, -2, -4])

/**
 * A baseline list density, in steps of -2 (8dp less per row).
 *
 * @category models
 * @since 0.1.0
 */
export type ListDensity = typeof ListDensity.Type

/**
 * Rows on the list's background, or surface segments 2dp apart.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListVariant = Schema.Literals(["standard", "segmented"])

/**
 * How rows are laid out: on the list's background or as separate segments.
 *
 * @category models
 * @since 0.1.0
 */
export type ListVariant = typeof ListVariant.Type

/**
 * The number of text lines a row is laid out for.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListLines = Schema.Literals([1, 2, 3])

/**
 * How many lines of text a row is laid out for, from one to three.
 *
 * @category models
 * @since 0.1.0
 */
export type ListLines = typeof ListLines.Type

/**
 * Where the leading and trailing elements sit against the content.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListAlignment = Schema.Literals(["middle", "top"])

/**
 * The vertical alignment of a row's leading and trailing elements.
 *
 * @category models
 * @since 0.1.0
 */
export type ListAlignment = typeof ListAlignment.Type

type ButtonElement<M, R> = Html.Element<M, R, Html.EventsOf<"button">, HTMLButtonElement, "button">
type AnchorElement<M, R> = Html.Element<M, R, Html.EventsOf<"a">, HTMLAnchorElement, "a">

/**
 * What a list takes.
 *
 * - `dividers`: between rows; inset in the expressive style, full width in baseline.
 * - `label`: the list's accessible name.
 * - `element`: draws the list on it, such as a part of `InteractiveList`.
 *
 * @category models
 * @since 0.1.0
 */
export interface ListOptions<B> {
  readonly style?: ListStyle | undefined
  readonly density?: ListDensity | undefined
  readonly variant?: ListVariant | undefined
  readonly dividers?: boolean | undefined
  readonly label?: string | undefined
  readonly element?: B | undefined
}

const listClasses = (options: ListOptions<unknown>) =>
  [
    "md-list",
    `md-list--${options.style ?? "expressive"}`,
    `md-list--density-${-(options.density ?? 0)}`,
    `md-list--${options.variant ?? "standard"}`,
    options.dividers === true && "md-list--dividers"
  ] as const

/** Whatever element a list or row is drawn on, as the implementations see it. */
type AnyElement<M> = Html.Element<M, unknown, Html.Events>

/**
 * A list; its style, density and variant apply to its rows.
 *
 * @category components
 * @since 0.1.0
 */
export function List<M, E = never, Ev = Html.Events, N = HTMLUListElement, Tag extends string = "ul">(
  h: Html.H<M>,
  options?: ListOptions<Html.Element<M, E, Ev, N, Tag>>
): Html.Element<M, E, Ev, N, Tag>
// Without an `element`, the defaults of the type parameters describe `h.ul`, which
// only an overload can say.
export function List<M>(h: Html.H<M>, options: ListOptions<AnyElement<M>> = {}): unknown {
  return (options.element ?? h.ul.attr("role", "list")).class(...listClasses(options)).attr("aria-label", options.label)
}

/**
 * The content of a row.
 *
 * - `lines`: 3 with an overline and supporting text, 2 with either, else 1.
 * - `alignment`: `top` for three line rows, else `middle`.
 * - `dragged`: shown lifted while being moved.
 *
 * @category models
 * @since 0.1.0
 */
export interface ListItemOptions<M, R = never> {
  readonly headline: string
  readonly overline?: string | undefined
  readonly supportingText?: string | undefined
  readonly leading?: View.Children<M, R> | undefined
  readonly trailing?: View.Children<M, R> | undefined
  readonly trailingText?: string | undefined
  readonly lines?: ListLines | undefined
  readonly alignment?: ListAlignment | undefined
  readonly selected?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly dragged?: boolean | undefined
}

/**
 * The number of lines a row's content asks for.
 *
 * @category utils
 * @since 0.1.0
 */
export const linesOf = (content: {
  readonly overline?: string | undefined
  readonly supportingText?: string | undefined
  readonly lines?: ListLines | undefined
}): ListLines =>
  content.lines ??
  (content.overline !== undefined && content.supportingText !== undefined
    ? 3
    : content.overline !== undefined || content.supportingText !== undefined
      ? 2
      : 1)

const itemClasses = <M, R>(options: ListItemOptions<M, R>, interactive: boolean) => {
  const lines = linesOf(options)
  return [
    "md-list-item",
    `md-list-item--lines-${lines}`,
    (options.alignment ?? (lines === 3 ? "top" : "middle")) === "top" && "md-list-item--top",
    interactive && "md-interactive"
  ] as const
}

const itemState = <M, R>(options: ListItemOptions<M, R>) => ({
  "data-selected": options.selected === true ? "" : undefined,
  "data-disabled": options.disabled === true ? "" : undefined,
  "data-dragged": options.dragged === true ? "" : undefined
})

const itemContent = <M, R>(h: Html.H<M>, options: ListItemOptions<M, R>, interactive: boolean) => [
  interactive ? Ripple(h) : null,
  // NoInfer: a row without elements keeps R `never`, whatever it is drawn into.
  options.leading === undefined ? null : h.span.class("md-list-item__leading").children(options.leading),
  h.span
    .class("md-list-item__content")
    .children(
      options.overline === undefined ? null : h.span.class("md-list-item__overline").children(options.overline),
      h.span.class("md-list-item__headline").children(options.headline),
      options.supportingText === undefined
        ? null
        : h.span.class("md-list-item__supporting-text").children(options.supportingText)
    ),
  options.trailing === undefined && options.trailingText === undefined
    ? null
    : h.span
        .class("md-list-item__trailing")
        .children(
          options.trailingText === undefined
            ? null
            : h.span.class("md-list-item__trailing-text").children(options.trailingText),
          options.trailing ?? []
        )
]

/**
 * A static row: an `<li>`, or `element` (which makes it interactive).
 *
 * @category components
 * @since 0.1.0
 */
export function ListItem<M, R = never, E = never, Ev = Html.Events, N = HTMLLIElement, Tag extends string = "li">(
  h: Html.H<M>,
  options: ListItemOptions<M, R> & {
    readonly element?: Html.Element<M, E, Ev, N, Tag> | undefined
    readonly interactive?: boolean | undefined
  }
): Html.Element<M, Scope.Scope | NoInfer<E> | NoInfer<R>, Ev, N, Tag>
// Without an `element`, the defaults of the type parameters describe `h.li`.
export function ListItem<M, R>(
  h: Html.H<M>,
  options: ListItemOptions<M, R> & {
    readonly element?: AnyElement<M> | undefined
    readonly interactive?: boolean | undefined
  }
): unknown {
  const interactive = options.interactive ?? options.element !== undefined
  return (options.element ?? h.li)
    .class(...itemClasses(options, interactive))
    .attrs(itemState(options))
    .children(...itemContent(h, options, interactive))
}

const host =
  <M>(h: Html.H<M>) =>
  <R>(row: View.Content<M, R>) =>
    h.li.class("md-list-item-host").children(row)

/**
 * A row that is a button; `element` draws it on an `InteractiveList` part.
 *
 * @category components
 * @since 0.1.0
 */
export const ListItemButton = <M, R = never, E = never>(
  h: Html.H<M>,
  options: ListItemOptions<M, R> & {
    readonly onPress?: M | undefined
    readonly element?: ButtonElement<M, E> | undefined
  }
) =>
  KitButton(h, {
    element: options.element,
    props: { disabled: options.disabled === true },
    onPress: options.onPress
  })
    .class(...itemClasses(options, true))
    .attrs(itemState(options))
    .children(...itemContent(h, options, true))
    .forward(host(h))

/**
 * A row that is a link; `current` shows it selected with `aria-current`.
 *
 * @category components
 * @since 0.1.0
 */
export const ListItemLink = <M, R = never, E = never>(
  h: Html.H<M>,
  options: ListItemOptions<M, R> & {
    readonly href: string
    readonly current?: boolean | undefined
    readonly element?: AnchorElement<M, E> | undefined
  }
) =>
  ((options.element ?? h.a) as AnchorElement<M, NoInfer<E>>)
    .class(...itemClasses(options, true))
    .attrs({
      ...itemState({ ...options, selected: options.selected ?? options.current }),
      href: options.disabled === true ? undefined : options.href,
      role: options.disabled === true ? "link" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined,
      "aria-current": options.current === true ? "page" : undefined
    })
    .children(...itemContent(h, options, true))
    .forward(host(h))

/**
 * A `<label>` row for the control in it: a press anywhere toggles it.
 *
 * @category components
 * @since 0.1.0
 */
export const ListItemLabel = <M, R = never>(h: Html.H<M>, options: ListItemOptions<M, R>) =>
  h.label
    .class(...itemClasses(options, true))
    .attrs({ ...itemState(options), "aria-disabled": options.disabled === true ? "true" : undefined })
    .children(...itemContent(h, options, true))
    .forward(host(h))

/**
 * A row with a primary action over it and secondary ones in `trailing`.
 *
 * - `label`: the primary action's name; the headline by default.
 * - `href`: makes the primary action a link.
 * - `element`: the primary button, such as an `InteractiveList` `item` part.
 *
 * @category components
 * @since 0.1.0
 */
export const ListItemMultiAction = <M, R = never, E = never>(
  h: Html.H<M>,
  options: ListItemOptions<M, R> & {
    readonly label?: string | undefined
    readonly href?: string | undefined
    readonly onPress?: M | undefined
    readonly element?: ButtonElement<M, E> | undefined
  }
) => {
  const disabled = options.disabled === true
  const primary =
    options.href === undefined
      ? KitButton(h, {
          element: options.element,
          props: { disabled },
          onPress: options.onPress
        })
      : h.a.attrs({
          href: disabled ? undefined : options.href,
          role: disabled ? "link" : undefined,
          "aria-disabled": disabled ? "true" : undefined
        })
  return h.li.class("md-list-item-host").children(
    h.div
      .class(...itemClasses(options, false), "md-list-item--actions")
      .attrs(itemState(options))
      .children(
        primary
          .class("md-list-item__action", "md-interactive")
          .attr("aria-label", options.label ?? options.headline)
          .children(Ripple(h)),
        ...itemContent(h, options, false)
      )
  )
}

// ---------------------------------------------------------------------------
// Leading and trailing elements
// ---------------------------------------------------------------------------

/**
 * A leading or trailing icon.
 *
 * @category components
 * @since 0.1.0
 */
export const ListIcon = <M>(h: Html.H<M>, icon: IconInput, options?: { readonly filled?: boolean | undefined }) =>
  Icon(h, icon, options).class("md-list-item__icon")

/**
 * An initial on a 40dp circle.
 *
 * @category components
 * @since 0.1.0
 */
export const ListMonogram = <M>(h: Html.H<M>, options: { readonly initial: string }) =>
  h.span.class("md-list-monogram").attr("aria-hidden", "true").children(options.initial)

/**
 * A 40dp circular image.
 *
 * @category components
 * @since 0.1.0
 */
export const ListAvatar = <M>(h: Html.H<M>, options: { readonly src: string; readonly alt?: string | undefined }) =>
  h.img.class("md-list-avatar").attrs({ src: options.src, alt: options.alt ?? "" })

/**
 * A 56dp square image that shows a check while its row is selected.
 *
 * @category components
 * @since 0.1.0
 */
export const ListImage = <M>(
  h: Html.H<M>,
  options: { readonly src?: string | undefined; readonly alt?: string | undefined } = {}
) =>
  h.span
    .class("md-list-image")
    .children(
      options.src === undefined ? null : h.img.attrs({ src: options.src, alt: options.alt ?? "" }),
      h.span.class("md-list-image__check").attr("aria-hidden", "true").children(Icon(h, "check"))
    )

/**
 * A video thumbnail; the row is laid out as a three line row.
 *
 * - `size`: `large` (114 × 64dp, the default) or `small` (100 × 56dp).
 *
 * @category components
 * @since 0.1.0
 */
export const ListVideo = <M>(
  h: Html.H<M>,
  options: {
    readonly src?: string | undefined
    readonly alt?: string | undefined
    readonly size?: "small" | "large" | undefined
  } = {}
) =>
  h.span
    .class("md-list-video", options.size === "small" && "md-list-video--small")
    .children(options.src === undefined ? null : h.img.attrs({ src: options.src, alt: options.alt ?? "" }))

/**
 * The drag handle of a reorderable row, such as `ListSortable`'s.
 *
 * @category components
 * @since 0.1.0
 */
export const ListDragHandle = <M>(
  h: Html.H<M>,
  options: { readonly label: string; readonly element?: ButtonElement<M, never> | undefined }
) =>
  (options.element ?? h.button.attr("type", "button"))
    .class("md-list-drag-handle")
    .attr("aria-label", options.label)
    .children(Icon(h, "drag_handle"))

// ---------------------------------------------------------------------------
// InteractiveList: roving focus, arrow keys and selection
// ---------------------------------------------------------------------------

/**
 * Rows that act, or a single or multiple selection listbox.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListSelection = Schema.Literals(["none", "single", "multiple"])

/**
 * Whether an interactive list's rows act or form a single or multiple selection.
 *
 * @category models
 * @since 0.1.0
 */
export type ListSelection = typeof ListSelection.Type

/**
 * One focusable element of an `InteractiveList`, in drawing order.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListEntry = Schema.Struct({
  id: Schema.String,
  disabled: Schema.optional(Schema.Boolean)
})

/**
 * One focusable element of an `InteractiveList`, as a plain object.
 *
 * @category models
 * @since 0.1.0
 */
export type ListEntry = typeof ListEntry.Type

/**
 * The props of an `InteractiveList`.
 *
 * - `items`: every row (and secondary action), in the order they are drawn.
 * - `selected`: the selected ids, owned by the caller.
 * - `loop`: the arrow keys wrap; `true` by default.
 *
 * @category schemas
 * @since 0.1.0
 */
export const InteractiveListProps = Schema.Struct({
  items: Schema.Array(ListEntry),
  selection: Schema.optional(ListSelection),
  selected: Schema.optional(Schema.Array(Schema.String)),
  loop: Schema.optional(Schema.Boolean)
})

/**
 * The props an `InteractiveList` receives from its parent.
 *
 * @category models
 * @since 0.1.0
 */
export type InteractiveListProps = typeof InteractiveListProps.Type

/**
 * The messages of an `InteractiveList`.
 *
 * @category events
 * @since 0.1.0
 */
export const InteractiveListMessage = UiSchema.TaggedEnum({
  FocusedItem: { id: Schema.String },
  PressedItemKey: { id: Schema.String, key: Schema.String, shift: Schema.Boolean, modifier: Schema.Boolean },
  ClickedOption: { id: Schema.String }
})

/**
 * `Selected`: the selection the user asked for.
 *
 * @category events
 * @since 0.1.0
 */
export const InteractiveListEvents = UiSchema.TaggedEnum({
  Selected: { selected: Schema.Array(Schema.String) }
})

/**
 * An event an `InteractiveList` sends its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type InteractiveListEvents = typeof InteractiveListEvents.Type

// One ref name per row, typed for each element a row can be drawn on.
const Row = Html.ref("InteractiveList.row", "li")
const RowButton = Html.ref("InteractiveList.row", "button")
const RowLink = Html.ref("InteractiveList.row", "a")

const silent = () => Component.noop

const enabledItems = (props: InteractiveListProps) => props.items.filter(ListNavigation.available)

/** The row that is the list's one tab stop. */
const tabStopOf = (props: InteractiveListProps, active: string | null): string | null => {
  const enabled = enabledItems(props)
  const selected = props.selected ?? []
  return (
    (enabled.find((item) => item.id === active) ?? enabled.find((item) => selected.includes(item.id)) ?? enabled[0])
      ?.id ?? null
  )
}

/** The selection after the user toggles `id`. */
const toggled = (props: InteractiveListProps, id: string): ReadonlyArray<string> => {
  const selected = props.selected ?? []
  if (props.selection === "single") return [id]
  return selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]
}

const isEnabled = (props: InteractiveListProps, id: string) =>
  props.items.some((item) => item.id === id && item.disabled !== true)

/**
 * A headless list with one tab stop; the arrows, Home and End move focus.
 *
 * - `list`: the `<ul>`, a `listbox` when rows are selectable.
 * - `item(element, entry)`, `link(element, entry)`: a button or link.
 * - `option(element, entry)`: a selectable `<li>`.
 *
 * Click, Space or Enter select. In a multiple list Shift+Up and Shift+Down
 * extend and Ctrl+A selects all.
 *
 * @category components
 * @since 0.1.0
 */
export const InteractiveList = Html.component({
  name: "InteractiveList",
  props: InteractiveListProps,
  model: Schema.Struct({ active: Schema.NullOr(Schema.String) }),
  message: InteractiveListMessage,
  events: InteractiveListEvents
}).make({
  init: () => ({ active: null }),
  update: ($, message) =>
    InteractiveListMessage.match(message, {
      FocusedItem: ({ id }) => ($.model.active === id ? $.model : { active: id }),
      ClickedOption: ({ id }) =>
        !isEnabled($.props, id) || ($.props.selection ?? "none") === "none"
          ? $.model
          : $.set({ active: id }).emit(InteractiveListEvents.Selected({ selected: toggled($.props, id) })),
      PressedItemKey: ({ id, key, modifier, shift }) => {
        const selection = $.props.selection ?? "none"
        if (selection !== "none" && (key === " " || key === "Enter")) {
          return isEnabled($.props, id)
            ? $.emit(InteractiveListEvents.Selected({ selected: toggled($.props, id) }))
            : $.model
        }
        if (selection === "multiple" && modifier && key.toLowerCase() === "a") {
          const all = enabledItems($.props).map((item) => item.id)
          const selected = $.props.selected ?? []
          return $.emit(InteractiveListEvents.Selected({ selected: all.every((x) => selected.includes(x)) ? [] : all }))
        }
        const enabled = enabledItems($.props)
        const index = ListNavigation.target(
          key === "ArrowLeft" ? "ArrowUp" : key === "ArrowRight" ? "ArrowDown" : key,
          {
            at: enabled.findIndex((item) => item.id === id),
            last: enabled.length - 1,
            orientation: "vertical",
            loop: $.props.loop === false ? "none" : "wrap"
          }
        )
        const target = index === undefined ? undefined : enabled[index]
        if (target === undefined || target.id === id) return $.model
        const moved = $.set({ active: target.id }).run(HtmlCommand.focus(Row.at(target.id), silent))
        return selection === "multiple" && shift
          ? moved.emit(InteractiveListEvents.Selected({ selected: toggled($.props, target.id) }))
          : moved
      }
    }),
  parts: (p, model) => {
    const selection = p.props.selection ?? "none"
    const selected = p.props.selected ?? []
    const tabStop = tabStopOf(p.props, model.active)
    const keydown = (id: string) => (event: Html.KeyPayload) => {
      const modifier = event.ctrl || event.meta
      if (event.composing || event.alt) return undefined
      const sideways = event.key === "ArrowLeft" || event.key === "ArrowRight"
      const navigation = !modifier && (sideways || ListNavigation.isKey({ ...event, shift: false }, "vertical"))
      const select = selection !== "none" && !modifier && !event.shift && (event.key === " " || event.key === "Enter")
      const all = selection === "multiple" && modifier && event.key.toLowerCase() === "a"
      return navigation || select || all
        ? InteractiveListMessage.PressedItemKey({ id, key: event.key, shift: event.shift, modifier })
        : undefined
    }
    const rovingRow = <B extends Html.Element<typeof InteractiveListMessage.Type, any, any, any, any>>(
      b: B,
      entry: ListEntry
    ) =>
      b
        .attr("tabindex", tabStop === entry.id ? "0" : "-1")
        .on("focus", InteractiveListMessage.FocusedItem({ id: entry.id }))
        .on("keydown", keydown(entry.id), { preventDefault: true })
    return {
      active: tabStop,
      isSelected: (id: string) => selected.includes(id),
      list: p.part("ul", (b) =>
        b.attrs({
          role: selection === "none" ? "list" : "listbox",
          "aria-multiselectable": selection === "multiple" ? "true" : undefined,
          "aria-orientation": selection === "none" ? undefined : "vertical"
        })
      ),
      item: p.part("button", (b, entry: ListEntry) => rovingRow(b.ref(RowButton.at(entry.id)), entry)),
      link: p.part("a", (b, entry: ListEntry) => rovingRow(b.ref(RowLink.at(entry.id)), entry)),
      option: p.part("li", (b, entry: ListEntry) =>
        b
          .ref(Row.at(entry.id))
          .attrs({
            id: p.id("option", entry.id),
            role: "option",
            tabindex: tabStop === entry.id ? "0" : "-1",
            "aria-selected": selected.includes(entry.id) ? "true" : "false",
            "aria-disabled": entry.disabled === true ? "true" : undefined
          })
          .on("focus", InteractiveListMessage.FocusedItem({ id: entry.id }))
          .on("click", InteractiveListMessage.ClickedOption({ id: entry.id }))
          .on("keydown", keydown(entry.id), { preventDefault: true })
      )
    }
  }
})

// ---------------------------------------------------------------------------
// Reordering
// ---------------------------------------------------------------------------

const announce = (announcement: SortableListAnnouncement, headline: string): string => {
  const at = `position ${announcement.position} of ${announcement.count}`
  switch (announcement._tag) {
    case "PickedUp":
      return `Picked up ${headline}, ${at}. Arrow keys move it, Enter drops it, Escape cancels.`
    case "Moved":
      return `${headline}, ${at}`
    case "Dropped":
      return `Dropped ${headline}, ${at}`
    case "Cancelled":
      return `Cancelled moving ${headline}`
  }
}

/**
 * One row of a `ListSortable`: its id and content.
 *
 * @category models
 * @since 0.1.0
 */
export type ListSortableItem<M, R = never> = ListItemOptions<M, R> & { readonly id: string }

/**
 * A list reordered by dragging a row or with its handle (the kit's `SortableList`).
 *
 * - `items`: in the caller's order.
 * - `onReorder`: move the row at `from` to `to`.
 * - `handleLabel`, `announcement`: the handle's name and the live announcements,
 *   in English by default.
 *
 * @category components
 * @since 0.1.0
 */
export const ListSortable = <M, R = never>(
  h: Html.H<M>,
  options: Omit<ListOptions<never>, "element"> & {
    readonly key: string
    readonly items: ReadonlyArray<ListSortableItem<M, R>>
    readonly onReorder: (from: number, to: number) => M
    readonly handleLabel?: ((headline: string) => string) | undefined
    readonly announcement?: ((announcement: SortableListAnnouncement, headline: string) => string) | undefined
  }
) =>
  SortableList(h, {
    key: options.key,
    props: { items: options.items.map((item) => item.id) },
    onEmit: ({ from, to }) => options.onReorder(from, to),
    view: (sortable) => {
      const { announcement } = sortable
      const said = options.items.find((item) => item.id === announcement?.id)
      return h.div.class("md-list-sortable").children(
        List(h, { ...options, element: sortable.list(h.ul.attr("role", "list")) }).children(
          options.items.map(({ id, ...item }) =>
            sortable.item({ element: h.li.class("md-list-item-host"), id }).children(
              ListItem(h, {
                ...item,
                element: h.div,
                interactive: false,
                dragged: sortable.moving?.id === id,
                leading: [
                  ListDragHandle(h, {
                    label: options.handleLabel?.(item.headline) ?? `Reorder ${item.headline}`,
                    element: sortable.handle({ element: h.button, id })
                  }),
                  ...((item.leading ?? []) as View.Children<M, NoInfer<R>>)
                ]
              })
            )
          )
        ),
        sortable
          .status(h.div.class("md-visually-hidden"))
          .children(
            announcement === undefined || said === undefined
              ? ""
              : (options.announcement ?? announce)(announcement, said.headline)
          )
      )
    }
  })

// ---------------------------------------------------------------------------
// Accordion
// ---------------------------------------------------------------------------

/**
 * A list whose rows expand into panels; the caller owns the open `value`.
 *
 * @category components
 * @since 0.1.0
 */
export const ListAccordion = <M, R = never>(
  h: Html.H<M>,
  options: Omit<ListOptions<never>, "element"> & {
    readonly key?: string | undefined
    readonly value: ReadonlyArray<string>
    readonly multiple?: boolean | undefined
    readonly onToggle: (value: ReadonlyArray<string>) => M
    readonly children: View.Children<M, R>
  }
) =>
  Accordion(h, {
    key: options.key,
    props: { value: options.value, multiple: options.multiple },
    onEmit: { Toggled: ({ value }) => options.onToggle(value) },
    view: (accordion) =>
      List(h, { ...options, element: accordion.root(h.div) })
        .class("md-list-accordion")
        .children(options.children)
  })

/**
 * A row of a `ListAccordion` and its panel.
 *
 * - `level`: the heading level around the row's button; 3 by default.
 *
 * @category components
 * @since 0.1.0
 */
export const ListAccordionItem = <M, R = never>(
  h: Html.H<M>,
  options: Omit<ListItemOptions<M, R>, "trailing" | "selected" | "dragged"> & {
    readonly value: string
    readonly level?: 2 | 3 | 4 | 5 | 6 | undefined
    readonly children: View.Children<M, R>
  }
) => {
  const heading = (["h2", "h3", "h4", "h5", "h6"] as const)[(options.level ?? 3) - 2]!
  return AccordionItem(h, {
    key: options.value,
    props: { value: options.value, disabled: options.disabled },
    view: (item) =>
      item.root(h.div.class("md-list-accordion-item")).children(
        item.header(h[heading].class("md-list-accordion-item__header")).children(
          item.trigger(h.button.class(...itemClasses(options, true)).attrs(itemState(options))).children(
            ...itemContent(
              h,
              {
                ...options,
                trailing: [
                  h.span
                    .class("md-list-item__expand")
                    .attr("aria-hidden", "true")
                    .children(Icon(h, "keyboard_arrow_down"))
                ]
              },
              true
            )
          )
        ),
        item
          .panel(h.div.class("md-list-accordion-item__panel"))
          ?.children(h.div.class("md-list-accordion-item__panel-content").children(options.children))
      )
  })
}

// ---------------------------------------------------------------------------
// Swipe
// ---------------------------------------------------------------------------

/**
 * One action behind a swipeable row; the last is the primary one.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListSwipeAction = Schema.Struct({
  id: Schema.String,
  icon: Schema.String,
  label: Schema.String
})

/**
 * An action revealed behind a swipeable row, as a plain object.
 *
 * @category models
 * @since 0.1.0
 */
export type ListSwipeAction = typeof ListSwipeAction.Type

/**
 * What a swipe on a row did.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ListSwipeReport = Schema.Literals(["started", "cancelled", "revealed", "closed", "swipedThrough"])

/**
 * What a swipe on a row did, from start to swipe-through.
 *
 * @category models
 * @since 0.1.0
 */
export type ListSwipeReport = typeof ListSwipeReport.Type

/** Past this share of the row's width, a swipe runs the primary action. */
const SWIPE_THROUGH = 0.5

/**
 * Tracks swipes on a row and tells a reveal from a swipe through.
 *
 * @category mounts
 * @since 0.1.0
 */
export const TrackListSwipe = Mount.makeStream(
  "TrackListSwipe",
  { args: { revealed: Schema.Boolean, disabled: Schema.Boolean } },
  (node: HTMLElement, args, changes) => {
    const rtl = () => getComputedStyle(node).direction === "rtl"
    const directions = (a: { readonly revealed: boolean; readonly disabled: boolean }) =>
      a.disabled ? [] : [a.revealed !== rtl() ? ("right" as const) : ("left" as const)]
    const movement = () => Math.abs(Number.parseFloat(node.style.getPropertyValue("--swipe-movement-x")) || 0)
    const through = () => movement() > node.getBoundingClientRect().width * SWIPE_THROUGH
    let current = args
    const swipes = Swipe.trackSwipe(
      node,
      { directions: directions(args) },
      changes.pipe(
        Stream.map((next) => {
          current = next
          return { directions: directions(next) }
        })
      )
    ).pipe(
      Stream.map((event): ListSwipeReport => {
        node.removeAttribute("data-swipe-through")
        switch (event._tag) {
          case "Started":
            return "started"
          case "Cancelled":
            return "cancelled"
          case "Dismissed":
            return current.revealed ? "closed" : through() ? "swipedThrough" : "revealed"
        }
      })
    )
    const marks = Stream.fromEventListener<PointerEvent>(node, "pointermove", { passive: true }).pipe(
      Stream.tap(() =>
        Effect.sync(() => {
          if (current.revealed || node.style.getPropertyValue("--swipe-movement-x") === "") return
          node.toggleAttribute("data-swipe-through", through())
        })
      ),
      Stream.drain
    )
    return Stream.merge(swipes, marks)
  }
)

/**
 * The messages of a `ListSwipeItem`.
 *
 * @category events
 * @since 0.1.0
 */
export const ListSwipeItemMessage = UiSchema.TaggedEnum({
  ReportedSwipe: { report: ListSwipeReport },
  ClickedAction: { id: Schema.String },
  ClickedRow: {},
  PressedEscape: {}
})

/**
 * `PressedAction`: an action was pressed, or swiped through.
 *
 * @category events
 * @since 0.1.0
 */
export const ListSwipeItemEvents = UiSchema.TaggedEnum({
  PressedAction: { id: Schema.String }
})

/**
 * A row that reveals its actions when swiped towards its start.
 *
 * Tab reaches the actions, which reveals them; Escape closes them. A full
 * swipe runs the last one. Pass the row in the `item` slot.
 *
 * @category components
 * @since 0.1.0
 */
export const ListSwipeItem = Html.component({
  name: "ListSwipeItem",
  props: Schema.Struct({
    actions: Schema.Array(ListSwipeAction),
    disabled: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ revealed: Schema.Boolean, swiping: Schema.Boolean }),
  message: ListSwipeItemMessage,
  events: ListSwipeItemEvents,
  slots: ["item"]
}).make({
  init: () => ({ revealed: false, swiping: false }),
  update: ($, message) =>
    ListSwipeItemMessage.match(message, {
      ReportedSwipe: ({ report }) => {
        switch (report) {
          case "started":
            return { ...$.model, swiping: true }
          case "cancelled":
            return { ...$.model, swiping: false }
          case "revealed":
            return { revealed: true, swiping: false }
          case "closed":
            return { revealed: false, swiping: false }
          case "swipedThrough": {
            const primary = $.props.actions[$.props.actions.length - 1]
            const closed = { revealed: false, swiping: false }
            return primary === undefined
              ? closed
              : $.set(closed).emit(ListSwipeItemEvents.PressedAction({ id: primary.id }))
          }
        }
      },
      ClickedAction: ({ id }) =>
        $.set({ revealed: false, swiping: false }).emit(ListSwipeItemEvents.PressedAction({ id })),
      ClickedRow: () => ($.model.revealed ? { revealed: false, swiping: false } : $.model),
      PressedEscape: () => ($.model.revealed ? { revealed: false, swiping: false } : $.model)
    }),
  view: (h, model) => {
    const actions = h.props.actions
    return h.li
      .class("md-list-swipe")
      .attrs({
        "data-revealed": model.revealed ? "" : undefined,
        "data-swiping": model.swiping ? "" : undefined,
        "data-actions": `${actions.length}`
      })
      .on("keydown", ({ key }) =>
        key === "Escape" && model.revealed ? ListSwipeItemMessage.PressedEscape() : undefined
      )
      .onMount(
        TrackListSwipe({ revealed: model.revealed, disabled: h.props.disabled === true }).pipe(
          Mount.map((report) => ListSwipeItemMessage.ReportedSwipe({ report }))
        )
      )
      .children(
        h.div.class("md-list-swipe__actions").children(
          actions.map((action, index) =>
            h.button
              .key(action.id)
              .class(
                "md-list-swipe__action",
                "md-interactive",
                index === actions.length - 1 ? "md-list-swipe__action--primary" : "md-list-swipe__action--tonal"
              )
              .attrs({ type: "button", "aria-label": action.label, "data-swipe-ignore": "" })
              .on("click", ListSwipeItemMessage.ClickedAction({ id: action.id }))
              .children(
                h.span
                  .class("md-list-swipe__action-container")
                  .children(Ripple(h), Icon(h, action.icon, { filled: true }))
              )
          )
        ),
        h.div.class("md-list-swipe__item").on("click", ListSwipeItemMessage.ClickedRow()).children(h.slots.item)
      )
  }
})
