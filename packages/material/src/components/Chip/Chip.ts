/**
 * Chips: filter and input chips, the baseline assist and suggestion chips,
 * and chip sets.
 *
 * @see https://m3.material.io/components/chips/specs
 *
 * **Anatomy** A button (a `div` holding two buttons for an input chip) with
 * an optional leading graphic, the label and an optional trailing icon. A
 * `ChipSet` is a kit `Toolbar` of chips.
 *
 * **Behaviour** The caller owns `selected`, `dragged` and the list of chips;
 * presses, toggles and removals are reported. M3 Expressive recommends an
 * extra small button over assist and suggestion chips.
 *
 * **Accessibility** Selectable chips are toggle buttons (`aria-pressed`), or
 * radios (`aria-checked`) where only one of a set can be selected.
 * Backspace or Delete removes an input chip. A set is one tab stop; the arrow
 * keys, Home and End move between actions, and removing a chip moves focus on.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { FilterChip } from "@nmnmcc/material/Chip"
 *
 * const FiltersMessage = UiSchema.TaggedEnum({ ToggledVegetarian: { selected: Schema.Boolean } })
 *
 * export const Filters = Html.component({
 *   name: "Filters",
 *   model: Schema.Struct({ vegetarian: Schema.Boolean }),
 *   message: FiltersMessage
 * }).make({
 *   init: () => ({ vegetarian: false }),
 *   update: { ToggledVegetarian: ($, { selected }) => $.evolve({ vegetarian: selected }) },
 *   view: (h, model) =>
 *     FilterChip(h, {
 *       label: "Vegetarian",
 *       selected: model.vegetarian,
 *       onToggle: (selected) => FiltersMessage.ToggledVegetarian({ selected })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema, type Scope } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Button as KitButton, Toggle, Toolbar, type ToolbarItem } from "effect/ui/kit"
import { Component } from "effect/ui"
import { Icon, type IconInput, IconSource } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The container styles: outlined (flat) or elevated.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipStyle = Schema.Literals(["outlined", "elevated"])

/**
 * The container style of a chip: outlined or elevated.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipStyle = typeof ChipStyle.Type

/**
 * The look of filter and input chips: M3 Expressive (rounder, a pill while
 * selected) or the baseline one.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipVariant = Schema.Literals(["expressive", "baseline"])

/**
 * The look of a filter or input chip: expressive or baseline.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipVariant = typeof ChipVariant.Type

/**
 * How a chip set lays out its chips: one scrolling row, or wrapping rows.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipSetLayout = Schema.Literals(["scroll", "wrap"])

/**
 * How a chip set lays out its chips: one scrolling row, or wrapping rows.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipSetLayout = typeof ChipSetLayout.Type

/**
 * Whether a set's selectable chips are selected one at a time or any number.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipSelection = Schema.Literals(["single", "multiple"])

/**
 * Whether a chip set selects one chip at a time or any number.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipSelection = typeof ChipSelection.Type

// The ripple is a mount, which needs a Scope.
type ButtonEl<M> = Html.Element<M, Scope.Scope, Html.EventsOf<"button">, HTMLButtonElement, "button">
type LinkEl<M> = Html.Element<M, Scope.Scope, Html.EventsOf<"a">, HTMLAnchorElement, "a">

// How a chip set decorates the elements a chip draws: with its toolbar's
// parts and its refs. A chip on its own leaves them as they are.
interface Slots<M> {
  readonly button: (element: ButtonEl<M>, item: string) => ButtonEl<M>
  readonly link: (element: LinkEl<M>, item: string) => LinkEl<M>
}

const standalone: Slots<any> = { button: (element) => element, link: (element) => element }

type Kind = "assist" | "filter" | "input" | "suggestion"

interface Graphic {
  readonly icon?: IconInput | undefined
  readonly favicon?: string | undefined
  readonly logo?: string | undefined
  readonly avatar?: string | undefined
}

const hasGraphic = (g: Graphic) =>
  g.icon !== undefined || g.favicon !== undefined || g.logo !== undefined || g.avatar !== undefined

const graphic = <M>(h: Html.H<M>, g: Graphic) => {
  if (g.icon !== undefined) return Icon(h, g.icon).class("md-chip__icon")
  if (g.favicon !== undefined) {
    return h.img.class("md-chip__image", "md-chip__image--favicon").attrs({ src: g.favicon, alt: "" })
  }
  if (g.logo !== undefined) return h.img.class("md-chip__image").attrs({ src: g.logo, alt: "" })
  if (g.avatar !== undefined) return h.img.class("md-chip__avatar").attrs({ src: g.avatar, alt: "" })
  return null
}

interface SingleVisual extends Graphic {
  readonly kind: Exclude<Kind, "input">
  readonly label: string
  readonly style: ChipStyle
  readonly selected: boolean
  readonly checkable: boolean
  readonly trailingIcon?: IconInput | undefined
  readonly dragged: boolean
  readonly key?: string | undefined
  readonly variant?: ChipVariant | undefined
  readonly radio?: boolean | undefined
}

const singleClasses = (v: SingleVisual) =>
  [
    "md-chip",
    "md-interactive",
    `md-chip--${v.kind}`,
    `md-chip--${v.style}`,
    v.variant === "baseline" && "md-chip--baseline",
    hasGraphic(v) && "md-chip--with-leading",
    v.trailingIcon !== undefined && "md-chip--with-trailing"
  ] as const

const singleContent = <M>(h: Html.H<M>, v: SingleVisual) => [
  Ripple(h),
  TouchTarget(h),
  h.span.class("md-chip__outline").attr("aria-hidden", "true"),
  h.span
    .class("md-chip__leading")
    .attr("aria-hidden", "true")
    .children(graphic(h, v), v.checkable ? Icon(h, "check").class("md-chip__check") : null),
  h.span.class("md-chip__label").children(v.label),
  h.span
    .class("md-chip__trailing")
    .attr("aria-hidden", "true")
    .children(v.trailingIcon === undefined ? null : Icon(h, v.trailingIcon).class("md-chip__icon"))
]

type Interaction<M> =
  | { readonly _tag: "press"; readonly onPress: M | undefined }
  | { readonly _tag: "toggle"; readonly onToggle: ((selected: boolean) => M) | undefined }
  | { readonly _tag: "link"; readonly href: string; readonly target: string | undefined }

const drawSingle = <M>(
  h: Html.H<M>,
  v: SingleVisual,
  disabled: boolean,
  interaction: Interaction<M>,
  slots: Slots<M>,
  item: string
) => {
  const attrs = { "data-selected": v.selected ? "" : undefined, "data-dragged": v.dragged ? "" : undefined }
  if (interaction._tag === "link" && !disabled) {
    const link = h.a
      .class(...singleClasses(v))
      .attrs({
        ...attrs,
        href: interaction.href,
        target: interaction.target
      })
      .children(...singleContent(h, v))
    return slots.link(v.key === undefined ? link : link.key(v.key), item)
  }
  const button = h.button
    .class(...singleClasses(v))
    .attrs(attrs)
    .children(...singleContent(h, v))
  const element = slots.button(v.key === undefined ? button : button.key(v.key), item)
  if (interaction._tag === "toggle" && v.radio === true) {
    const onToggle = interaction.onToggle
    // A radio is never unchecked by pressing it again.
    return KitButton(h, {
      element: element.attrs({ role: "radio", "aria-checked": `${v.selected}` }),
      props: { disabled, type: "button" },
      onPress: v.selected ? undefined : onToggle?.(true)
    })
  }
  if (interaction._tag === "toggle") {
    const onToggle = interaction.onToggle
    return Toggle(h, {
      element,
      props: { pressed: v.selected, disabled },
      onToggle: onToggle === undefined ? undefined : ({ pressed }) => onToggle(pressed)
    })
  }
  return KitButton(h, {
    element,
    props: { disabled, type: "button" },
    onPress: interaction._tag === "press" ? interaction.onPress : undefined
  })
}

/**
 * What every chip takes.
 *
 * - `label`: also the accessible name.
 * - `dragged`: shows the dragged state; the caller owns the drag and drop.
 * - `key`: tells sibling chips apart. A `ChipSet` uses the item's `value`.
 *
 * @category models
 * @since 0.1.0
 */
export interface ChipOptions {
  readonly label: string
  readonly disabled?: boolean | undefined
  readonly dragged?: boolean | undefined
  readonly key?: string | undefined
}

/**
 * What an assist chip takes.
 *
 * - `icon`, `favicon`, `logo`: the leading graphic. A favicon is clipped to a
 *   circle.
 * - `href`: makes the chip a link.
 *
 * @category models
 * @since 0.1.0
 */
export interface AssistChipOptions<M> extends ChipOptions {
  readonly icon?: IconInput | undefined
  readonly favicon?: string | undefined
  readonly logo?: string | undefined
  readonly style?: ChipStyle | undefined
  readonly href?: string | undefined
  readonly target?: string | undefined
  readonly onPress?: M | undefined
}

const assist = <M>(h: Html.H<M>, options: AssistChipOptions<M>, slots: Slots<M>, item: string) =>
  drawSingle(
    h,
    {
      kind: "assist",
      label: options.label,
      key: options.key,
      dragged: options.dragged === true,
      style: options.style ?? "outlined",
      selected: false,
      checkable: false,
      icon: options.icon,
      favicon: options.favicon,
      logo: options.logo
    },
    options.disabled === true,
    options.href === undefined
      ? { _tag: "press", onPress: options.onPress }
      : { _tag: "link", href: options.href, target: options.target },
    slots,
    item
  )

/**
 * An assist chip.
 *
 * @category components
 * @since 0.1.0
 */
export const AssistChip = <M>(h: Html.H<M>, options: AssistChipOptions<M>) => assist(h, options, standalone, "")

/**
 * What a filter chip takes.
 *
 * - `icon`: replaced by the checkmark while selected.
 * - `trailingIcon`: such as `"arrow_drop_down"` for a chip that opens a menu.
 * - `single`: one of a single-select group, so a radio; wrap the group in a
 *   `radiogroup`, or use a `ChipSet`.
 *
 * @category models
 * @since 0.1.0
 */
export interface FilterChipOptions<M> extends ChipOptions {
  readonly selected: boolean
  readonly icon?: IconInput | undefined
  readonly trailingIcon?: IconInput | undefined
  readonly style?: ChipStyle | undefined
  readonly variant?: ChipVariant | undefined
  readonly single?: boolean | undefined
  readonly onToggle?: ((selected: boolean) => M) | undefined
}

const filter = <M>(h: Html.H<M>, options: FilterChipOptions<M>, slots: Slots<M>, item: string) =>
  drawSingle(
    h,
    {
      kind: "filter",
      label: options.label,
      key: options.key,
      dragged: options.dragged === true,
      style: options.style ?? "outlined",
      variant: options.variant,
      radio: options.single,
      selected: options.selected,
      checkable: true,
      icon: options.icon,
      trailingIcon: options.trailingIcon
    },
    options.disabled === true,
    { _tag: "toggle", onToggle: options.onToggle },
    slots,
    item
  )

/**
 * A filter chip.
 *
 * @category components
 * @since 0.1.0
 */
export const FilterChip = <M>(h: Html.H<M>, options: FilterChipOptions<M>) => filter(h, options, standalone, "")

/**
 * What a suggestion chip takes.
 *
 * - `selected`: with `onToggle`, makes it selectable; `onPress` is then unused.
 *
 * @category models
 * @since 0.1.0
 */
export interface SuggestionChipOptions<M> extends ChipOptions {
  readonly icon?: IconInput | undefined
  readonly style?: ChipStyle | undefined
  readonly selected?: boolean | undefined
  readonly onPress?: M | undefined
  readonly onToggle?: ((selected: boolean) => M) | undefined
}

const suggestion = <M>(h: Html.H<M>, options: SuggestionChipOptions<M>, slots: Slots<M>, item: string) =>
  drawSingle(
    h,
    {
      kind: "suggestion",
      label: options.label,
      key: options.key,
      dragged: options.dragged === true,
      style: options.style ?? "outlined",
      selected: options.selected === true,
      checkable: false,
      icon: options.icon
    },
    options.disabled === true,
    options.selected === undefined
      ? { _tag: "press", onPress: options.onPress }
      : { _tag: "toggle", onToggle: options.onToggle },
    slots,
    item
  )

/**
 * A suggestion chip.
 *
 * @category components
 * @since 0.1.0
 */
export const SuggestionChip = <M>(h: Html.H<M>, options: SuggestionChipOptions<M>) =>
  suggestion(h, options, standalone, "")

/**
 * What an input chip takes.
 *
 * - `avatar`: an image URL; the chip is then a pill.
 * - `onPress`, `onToggle`: without both, only the remove button is interactive.
 * - `removable`: shows the remove button; by default when `onRemove` is set.
 * - `removeLabel`: its accessible name, `Remove <label>` by default.
 *
 * @category models
 * @since 0.1.0
 */
export interface InputChipOptions<M> extends ChipOptions {
  readonly icon?: IconInput | undefined
  readonly avatar?: string | undefined
  readonly selected?: boolean | undefined
  readonly onPress?: M | undefined
  readonly onToggle?: ((selected: boolean) => M) | undefined
  readonly onRemove?: M | undefined
  readonly removable?: boolean | undefined
  readonly removeLabel?: string | undefined
  readonly variant?: ChipVariant | undefined
}

const isDeleteKey = (key: string) => key === "Backspace" || key === "Delete"

const input = <M>(
  h: Html.H<M>,
  options: InputChipOptions<M>,
  slots: Slots<M>,
  items: { readonly primary: string; readonly remove: string }
) => {
  const disabled = options.disabled === true
  const selected = options.selected === true
  const removable = options.removable ?? options.onRemove !== undefined
  const onRemove = options.onRemove
  const leading = options.avatar !== undefined ? "avatar" : options.icon !== undefined ? "icon" : "none"
  const onDelete = (b: ButtonEl<M>) =>
    onRemove === undefined || disabled
      ? b
      : b.on("keydown", ({ key }) => (isDeleteKey(key) ? onRemove : undefined), { preventDefault: true })
  const content = [
    leading === "none"
      ? null
      : h.span
          .class("md-chip__leading")
          .attr("aria-hidden", "true")
          .children(
            graphic(h, { icon: options.icon, avatar: options.avatar }),
            leading === "avatar" ? h.span.class("md-chip__avatar-check").children(Icon(h, "check")) : null
          ),
    h.span.class("md-chip__label").children(options.label)
  ]
  const interactive = options.onToggle !== undefined || options.onPress !== undefined
  const primaryElement = () =>
    onDelete(
      slots.button(
        h.button.class("md-chip__primary", "md-interactive").children(Ripple(h), TouchTarget(h), ...content),
        items.primary
      )
    )
  const onToggle = options.onToggle
  const primary = !interactive
    ? h.span.class("md-chip__primary").children(...content)
    : onToggle !== undefined
      ? Toggle(h, {
          element: primaryElement(),
          props: { pressed: selected, disabled },
          onToggle: ({ pressed }) => onToggle(pressed)
        })
      : KitButton(h, { element: primaryElement(), props: { disabled, type: "button" }, onPress: options.onPress })
  const trailing = removable
    ? KitButton(h, {
        element: onDelete(
          slots.button(
            h.button
              .class("md-chip__remove", "md-interactive")
              .attr("aria-label", options.removeLabel ?? `Remove ${options.label}`)
              .children(Ripple(h), TouchTarget(h), Icon(h, "close").class("md-chip__icon")),
            items.remove
          )
        ),
        props: { disabled, type: "button" },
        onPress: onRemove
      })
    : null
  const chip = h.div
    .class(
      "md-chip",
      "md-chip--input",
      `md-chip--leading-${leading}`,
      removable && "md-chip--removable",
      options.variant === "baseline" && "md-chip--baseline"
    )
    .attrs({
      "data-selected": selected ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      "data-dragged": options.dragged === true ? "" : undefined
    })
    .children(h.span.class("md-chip__outline").attr("aria-hidden", "true"), primary, trailing)
  return options.key === undefined ? chip : chip.key(options.key)
}

/**
 * An input chip.
 *
 * @category components
 * @since 0.1.0
 */
export const InputChip = <M>(h: Html.H<M>, options: InputChipOptions<M>) =>
  input(h, options, standalone, { primary: "", remove: "" })

// ---------------------------------------------------------------------------
// Chip sets
// ---------------------------------------------------------------------------

const IconInputSchema = Schema.Union([Schema.String, IconSource])

/**
 * One chip of a `ChipSet`, as data. `value` identifies it in the set's
 * events and must be unique in the set.
 *
 * - `Assist`: a button, or a link with `href`. Pressing it reports `Pressed`.
 * - `Filter`: reports `Toggled`.
 * - `Input`: with `selected`, pressing it reports `Toggled`; with
 *   `removeOnly`, only its remove button is interactive; otherwise pressing
 *   it reports `Pressed`. `removable` (default true) shows the remove button,
 *   which reports `RequestedRemove`.
 * - `Suggestion`: with `selected`, reports `Toggled`; otherwise `Pressed`.
 *
 * Each takes `dragged`, which shows the dragged state.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipSetItem = UiSchema.TaggedEnum({
  Assist: {
    value: Schema.String,
    label: Schema.String,
    icon: Schema.optional(IconInputSchema),
    favicon: Schema.optional(Schema.String),
    logo: Schema.optional(Schema.String),
    style: Schema.optional(ChipStyle),
    href: Schema.optional(Schema.String),
    disabled: Schema.optional(Schema.Boolean),
    dragged: Schema.optional(Schema.Boolean)
  },
  Filter: {
    value: Schema.String,
    label: Schema.String,
    selected: Schema.Boolean,
    icon: Schema.optional(IconInputSchema),
    trailingIcon: Schema.optional(IconInputSchema),
    style: Schema.optional(ChipStyle),
    disabled: Schema.optional(Schema.Boolean),
    dragged: Schema.optional(Schema.Boolean),
    variant: Schema.optional(ChipVariant)
  },
  Input: {
    value: Schema.String,
    label: Schema.String,
    icon: Schema.optional(IconInputSchema),
    avatar: Schema.optional(Schema.String),
    selected: Schema.optional(Schema.Boolean),
    removeOnly: Schema.optional(Schema.Boolean),
    removable: Schema.optional(Schema.Boolean),
    disabled: Schema.optional(Schema.Boolean),
    dragged: Schema.optional(Schema.Boolean),
    variant: Schema.optional(ChipVariant)
  },
  Suggestion: {
    value: Schema.String,
    label: Schema.String,
    icon: Schema.optional(IconInputSchema),
    style: Schema.optional(ChipStyle),
    selected: Schema.optional(Schema.Boolean),
    disabled: Schema.optional(Schema.Boolean),
    dragged: Schema.optional(Schema.Boolean)
  }
})

/**
 * One chip of a chip set: an assist, filter, input or suggestion chip.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipSetItem = typeof ChipSetItem.Type

/**
 * The props of a `ChipSet`: its accessible `label`, its `chips` and its
 * `layout` (`"wrap"` by default).
 *
 * @category schemas
 * @since 0.1.0
 */
export const ChipSetProps = Schema.Struct({
  label: Schema.String,
  chips: Schema.Array(ChipSetItem),
  layout: Schema.optional(ChipSetLayout),
  selection: Schema.optional(ChipSelection),
  disabled: Schema.optional(Schema.Boolean)
})

/**
 * What a chip set takes: its label, chips, layout and selection.
 *
 * @category models
 * @since 0.1.0
 */
export type ChipSetProps = typeof ChipSetProps.Type

/**
 * What a chip set's chips tell it.
 *
 * @category events
 * @since 0.1.0
 */
export const ChipSetMessage = UiSchema.TaggedEnum({
  ClickedChip: { value: Schema.String },
  ToggledChip: { value: Schema.String, selected: Schema.Boolean },
  RequestedRemoveChip: { value: Schema.String }
})

/**
 * A fact a chip set's chips tell it.
 *
 * @category events
 * @since 0.1.0
 */
export type ChipSetMessage = typeof ChipSetMessage.Type

/**
 * What a chip set reports: a press, the selection a chip asks for, and a
 * request to remove an input chip. The caller owns the chips, so it stores
 * the selection and drops the removed chip.
 *
 * @category events
 * @since 0.1.0
 */
export const ChipSetEvents = UiSchema.TaggedEnum({
  Pressed: { value: Schema.String },
  Toggled: { value: Schema.String, selected: Schema.Boolean },
  RequestedRemove: { value: Schema.String }
})

/**
 * What a chip set reports to its parent: a press, a toggle or a removal request.
 *
 * @category events
 * @since 0.1.0
 */
export type ChipSetEvents = typeof ChipSetEvents.Type

const ChipButton = Html.ref("ChipSet.button", "button")
const ChipLink = Html.ref("ChipSet.link", "a")

const primaryItem = (value: string) => `chip:${value}`
const removeItem = (value: string) => `remove:${value}`

interface SetEntry {
  readonly chip: string
  readonly item: ToolbarItem
  readonly link: boolean
}

// Every action of the set, in order: what the toolbar moves between.
const entriesOf = (props: ChipSetProps): ReadonlyArray<SetEntry> =>
  props.chips.flatMap((chip): ReadonlyArray<SetEntry> => {
    const disabled = props.disabled === true || chip.disabled === true
    const entry = (item: string, link = false): SetEntry => ({
      chip: chip.value,
      item: link ? { value: item } : { value: item, disabled, focusableWhenDisabled: false },
      link
    })
    switch (chip._tag) {
      case "Assist":
        return [entry(primaryItem(chip.value), chip.href !== undefined && !disabled)]
      case "Filter":
      case "Suggestion":
        return [entry(primaryItem(chip.value))]
      case "Input":
        return [
          ...(chip.removeOnly === true ? [] : [entry(primaryItem(chip.value))]),
          ...(chip.removable === false ? [] : [entry(removeItem(chip.value))])
        ]
    }
  })

const silent = () => Component.noop

/**
 * A set of chips with one tab stop, on a kit `Toolbar`. Removing a chip moves
 * focus to the next action, or the previous one when it was the last.
 *
 * @category components
 * @since 0.1.0
 */
export const ChipSet = Html.component({
  name: "ChipSet",
  props: ChipSetProps,
  model: Schema.Null,
  message: ChipSetMessage,
  events: ChipSetEvents
}).make({
  init: () => null,
  update: {
    ClickedChip: ($, { value }) => $.emit(ChipSetEvents.Pressed({ value })),
    ToggledChip: ($, { selected, value }) => $.emit(ChipSetEvents.Toggled({ value, selected })),
    RequestedRemoveChip: ($, { value }) => {
      const entries = entriesOf($.props).filter((entry) => entry.item.disabled !== true)
      const first = entries.findIndex((entry) => entry.chip === value)
      const after = entries.slice(first).find((entry) => entry.chip !== value)
      const before = entries.slice(0, Math.max(first, 0)).at(-1)
      const target = first < 0 ? undefined : (after ?? before)
      const emitted = $.emit(ChipSetEvents.RequestedRemove({ value }))
      if (target === undefined) return emitted
      return emitted.run(
        target.link
          ? HtmlCommand.focus(ChipLink.at(target.item.value), silent)
          : HtmlCommand.focus(ChipButton.at(target.item.value), silent)
      )
    }
  },
  view: (h, _model) => {
    const props = h.props
    return Toolbar(h, {
      key: "toolbar",
      props: { items: entriesOf(props).map((entry) => entry.item), disabled: props.disabled },
      view: (toolbar) => {
        const slots: Slots<ChipSetMessage> = {
          button: (element, item) => toolbar.button({ element: element.ref(ChipButton.at(item)), value: item }),
          link: (element, item) => toolbar.link({ element: element.ref(ChipLink.at(item)), value: item })
        }
        const disabledOf = (chip: { readonly disabled?: boolean | undefined }) =>
          props.disabled === true || chip.disabled === true
        const chips = props.chips.map((chip) =>
          ChipSetItem.match(chip, {
            Assist: (c) =>
              assist(
                h,
                {
                  label: c.label,
                  icon: c.icon,
                  favicon: c.favicon,
                  logo: c.logo,
                  style: c.style,
                  href: c.href,
                  disabled: disabledOf(c),
                  dragged: c.dragged,
                  onPress: ChipSetMessage.ClickedChip({ value: c.value })
                },
                slots,
                primaryItem(c.value)
              ),
            Filter: (c) =>
              filter(
                h,
                {
                  label: c.label,
                  selected: c.selected,
                  icon: c.icon,
                  trailingIcon: c.trailingIcon,
                  style: c.style,
                  variant: c.variant,
                  single: props.selection === "single",
                  disabled: disabledOf(c),
                  dragged: c.dragged,
                  onToggle: (selected) => ChipSetMessage.ToggledChip({ value: c.value, selected })
                },
                slots,
                primaryItem(c.value)
              ),
            Suggestion: (c) =>
              suggestion(
                h,
                {
                  label: c.label,
                  icon: c.icon,
                  style: c.style,
                  selected: c.selected,
                  disabled: disabledOf(c),
                  dragged: c.dragged,
                  onPress: ChipSetMessage.ClickedChip({ value: c.value }),
                  onToggle: (selected) => ChipSetMessage.ToggledChip({ value: c.value, selected })
                },
                slots,
                primaryItem(c.value)
              ),
            Input: (c) =>
              input(
                h,
                {
                  key: c.value,
                  label: c.label,
                  icon: c.icon,
                  avatar: c.avatar,
                  variant: c.variant,
                  selected: c.selected,
                  disabled: disabledOf(c),
                  dragged: c.dragged,
                  removable: c.removable !== false,
                  onPress:
                    c.removeOnly === true || c.selected !== undefined
                      ? undefined
                      : ChipSetMessage.ClickedChip({ value: c.value }),
                  onToggle:
                    c.removeOnly === true || c.selected === undefined
                      ? undefined
                      : (selected) => ChipSetMessage.ToggledChip({ value: c.value, selected }),
                  onRemove: ChipSetMessage.RequestedRemoveChip({ value: c.value })
                },
                slots,
                { primary: primaryItem(c.value), remove: removeItem(c.value) }
              )
          })
        )
        const root = toolbar.root(
          h.div.class("md-chip-set", `md-chip-set--${props.layout ?? "wrap"}`).attr("aria-label", props.label)
        )
        // Single-select sets are a radio group inside the toolbar.
        return root.children(
          props.selection === "single"
            ? h.div
                .class("md-chip-set__radios")
                .attrs({ role: "radiogroup", "aria-label": props.label })
                .children(chips)
            : chips
        )
      }
    })
  }
})
