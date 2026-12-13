/**
 * ButtonGroup: standard and connected rows of buttons of one size.
 *
 * @see https://m3.material.io/components/button-groups/specs
 *
 * **Anatomy** A `<div role="group">` `.md-button-group` holding `Button` or
 * `IconButton` elements (`ButtonGroup`), or toggle buttons drawn from items
 * (`ToggleButtonGroup`), all of the group's size.
 *
 * **Behaviour** Stateless: the caller owns the selection. In a standard group
 * the pressed button grows by 15% of its width and its neighbours give way,
 * long enough after a quick tap for the movement to be seen.
 *
 * **Accessibility** One tab stop; the arrow keys, Home and End move between
 * the buttons (effect/ui `Toolbar` and `ToggleGroup`), Space and Enter press.
 * `ariaLabel` names the group; toggle buttons report `aria-pressed`.
 *
 * **Deviations** The press timing and ratio are Compose Material 3's.
 *
 * @example
 * ```ts
 * import { ToggleButtonGroup } from "@nmnmcc/material/ButtonGroup"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const ViewMessage = UiSchema.TaggedEnum({ ChangedRange: { value: Schema.Array(Schema.String) } })
 *
 * export const Calendar = Html.component({
 *   name: "Calendar",
 *   model: Schema.Struct({ range: Schema.Array(Schema.String) }),
 *   message: ViewMessage
 * }).make({
 *   init: () => ({ range: ["week"] }),
 *   update: { ChangedRange: ($, { value }) => $.evolve({ range: value }) },
 *   view: (h, model) =>
 *     ToggleButtonGroup(h, {
 *       ariaLabel: "Range",
 *       required: true,
 *       items: [
 *         { value: "day", label: "Day" },
 *         { value: "week", label: "Week" },
 *         { value: "month", label: "Month" }
 *       ],
 *       value: model.range,
 *       onChange: (value) => ViewMessage.ChangedRange({ value })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Clock, Duration, Effect, Schema, type Scope, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ToggleGroup, Toolbar } from "effect/ui/kit"
import { toggleButtonElement } from "../Button/Button.ts"
import type { IconInput } from "../../Icon.ts"
import { toggleIconButtonElement } from "../IconButton/IconButton.ts"
import * as Motion from "../../Motion.ts"

/**
 * The variants: spaced-apart standard groups and connected groups.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonGroupVariant = Schema.Literals(["standard", "connected"])

/**
 * A button group variant: `"standard"` or `"connected"`.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonGroupVariant = typeof ButtonGroupVariant.Type

/**
 * The sizes, matching the sizes of the buttons inside: 32, 40, 56, 96 and
 * 136dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonGroupSize = Schema.Literals(["extraSmall", "small", "medium", "large", "extraLarge"])

/**
 * A button group size, which its buttons share.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonGroupSize = typeof ButtonGroupSize.Type

/**
 * The shape of the buttons. In a connected group it also picks the outer
 * corners: fully round, or the inner corner size for `square`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonGroupShape = Schema.Literals(["round", "square"])

/**
 * The shape of a group's buttons: `"round"` or `"square"`.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonGroupShape = typeof ButtonGroupShape.Type

/**
 * The colors a selection group's buttons take. Icon buttons have no elevated
 * style, so an icon-only elevated group draws them filled.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonGroupColor = Schema.Literals(["filled", "tonal", "outlined", "elevated"])

/**
 * A color style of a selection group's buttons.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonGroupColor = typeof ButtonGroupColor.Type

/**
 * What a group container takes.
 *
 * - `variant`: `"standard"` by default.
 * - `size`: the size of the buttons inside, `"small"` by default.
 * - `shape`: `"round"` by default; picks a connected group's outer corners.
 * - `ariaLabel`: the group's accessible name.
 * - `key`: tells two groups under one parent apart.
 * - `attributes`: more attributes of the group element, such as `data-*`.
 *
 * @category models
 * @since 0.1.0
 */
export interface ButtonGroupOptions {
  readonly variant?: ButtonGroupVariant | undefined
  readonly size?: ButtonGroupSize | undefined
  readonly shape?: ButtonGroupShape | undefined
  readonly ariaLabel?: string | undefined
  readonly key?: string | undefined
  readonly attributes?: { readonly [name: string]: string | undefined } | undefined
}

const sizeClass: { readonly [S in ButtonGroupSize]: string } = {
  extraSmall: "md-button-group--xs",
  small: "md-button-group--s",
  medium: "md-button-group--m",
  large: "md-button-group--l",
  extraLarge: "md-button-group--xl"
}

/** How much a pressed button grows, as a share of its width (Compose's `ExpandedRatio`). */
const EXPANDED_RATIO = 0.15

/** The direct child of `root` that holds `target`, if any. */
const childOf = (root: HTMLElement, target: EventTarget | null): HTMLElement | undefined => {
  let element = target instanceof Element ? target : null
  while (element !== null && element.parentElement !== root) element = element.parentElement
  return element instanceof HTMLElement ? element : undefined
}

const isDisabled = (element: Element) => element.matches(":disabled, [aria-disabled='true']")

const PRESSED = "data-group-pressed"

/**
 * How long a press lasts at least. Compose lets a released button shrink back
 * once the fast spatial spring is three quarters of the way, and carries its
 * velocity on to about nine tenths; a CSS transition reverses without it, so
 * the press is held until the spring itself is there.
 */
const MINIMUM_PRESS_MS = (() => {
  let ms = 0
  while (Motion.position(Motion.expressive.fastSpatial, ms / 1000) < 0.9) ms++
  return ms
})()

const isPressKey = (event: KeyboardEvent) => event.key === " " || event.key === "Enter"

const listen = <E extends Event>(target: EventTarget, type: string) =>
  Stream.fromEventListener<E>(target, type, { passive: true })

/**
 * Follows the presses of a standard group, the parent of the element it is
 * mounted on: writes how much the pressed button grows to the group and marks
 * the button with `data-group-pressed`, where the stylesheet widens it and
 * narrows its neighbours. The mark outlasts a quick tap, so the spring is seen.
 * It has its own element because the group's takes the kit's mount.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AnimateButtonGroupPress = Mount.make("AnimateButtonGroupPress", {}, (anchor: HTMLElement) =>
  Effect.gen(function* () {
    const node = anchor.parentElement
    if (node === null) return Component.noop
    let pressed: { readonly button: HTMLElement; readonly at: number } | undefined

    const press = Effect.fnUntraced(function* (target: EventTarget | null) {
      const button = childOf(node, target)
      if (button === undefined || isDisabled(button)) return
      const at = yield* Clock.currentTimeMillis
      pressed?.button.removeAttribute(PRESSED)
      // A press that interrupts another measures the width mid-flight,
      // which is what the spring continues from.
      const width = button.getBoundingClientRect().width
      node.style.setProperty("--_press-delta", `${Math.round(width * EXPANDED_RATIO * 100) / 100}px`)
      button.setAttribute(PRESSED, "")
      pressed = { button, at }
    })

    const release = Effect.fnUntraced(function* () {
      const current = pressed
      if (current === undefined) return
      const elapsed = (yield* Clock.currentTimeMillis) - current.at
      if (elapsed < MINIMUM_PRESS_MS) yield* Effect.sleep(Duration.millis(MINIMUM_PRESS_MS - elapsed))
      if (pressed !== current) return
      current.button.removeAttribute(PRESSED)
      pressed = undefined
    })

    const presses = Stream.merge(
      listen<PointerEvent>(node, "pointerdown").pipe(
        Stream.filter((event) => event.isPrimary && (event.pointerType !== "mouse" || event.button === 0)),
        Stream.map((event) => event.target)
      ),
      listen<KeyboardEvent>(node, "keydown").pipe(
        Stream.filter((event) => isPressKey(event) && !event.repeat),
        Stream.map((event) => event.target)
      )
    )
    // The pointer may lift, or the key, anywhere; a pointer that leaves the
    // button lets go too.
    const document = node.ownerDocument
    const releases = Stream.mergeAll(
      [
        listen<Event>(document, "pointerup"),
        listen<Event>(document, "pointercancel"),
        listen<KeyboardEvent>(document, "keyup").pipe(Stream.filter(isPressKey)),
        listen<FocusEvent>(node, "focusout"),
        listen<PointerEvent>(node, "pointerout").pipe(
          Stream.filter(
            (event) =>
              pressed !== undefined &&
              childOf(node, event.target) === pressed.button &&
              childOf(node, event.relatedTarget) !== pressed.button
          )
        )
      ],
      { concurrency: "unbounded" }
    )

    yield* presses.pipe(Stream.runForEach(press), Effect.forkScoped)
    yield* releases.pipe(
      Stream.runForEach(() => Effect.forkScoped(release())),
      Effect.forkScoped
    )
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        pressed?.button.removeAttribute(PRESSED)
        node.style.removeProperty("--_press-delta")
      })
    )
    return Component.noop
  })
)

const groupElement = <M>(h: Html.H<M>, options: ButtonGroupOptions) =>
  h.div
    .class(
      "md-button-group",
      `md-button-group--${options.variant ?? "standard"}`,
      sizeClass[options.size ?? "small"],
      `md-button-group--${options.shape ?? "round"}`
    )
    .attrs({ "aria-label": options.ariaLabel, ...options.attributes })

/** The element a standard group follows its presses from, after its buttons. */
const pressAnchor = <M>(h: Html.H<M>, options: ButtonGroupOptions) =>
  (options.variant ?? "standard") === "standard"
    ? h.span.class("md-button-group__press").attr("aria-hidden", "true").onMount(AnimateButtonGroupPress())
    : null

/**
 * One button of a group: a `value` unique in the group and the `button` built
 * with `Button` or `IconButton`. Disable it here, not on the button.
 *
 * @category models
 * @since 0.1.0
 */
export interface ButtonGroupItem<M> {
  readonly value: string
  readonly button: Html.Element<M, Scope.Scope, Html.Events, HTMLButtonElement, "button">
  readonly disabled?: boolean | undefined
}

/**
 * A group of buttons that act on their own, such as playback controls.
 *
 * @category components
 * @since 0.1.0
 */
export const ButtonGroup = <M>(
  h: Html.H<M>,
  options: ButtonGroupOptions & { readonly items: ReadonlyArray<ButtonGroupItem<M>> }
) =>
  Toolbar(h, {
    key: options.key,
    props: {
      items: options.items.map((item) => ({
        value: item.value,
        disabled: item.disabled === true,
        focusableWhenDisabled: false
      }))
    },
    view: (toolbar) =>
      toolbar
        .root(groupElement(h, options))
        // Chained after the part, which would write `role="toolbar"`.
        .attr("role", "group")
        .children(
          options.items.map((item) => toolbar.button({ element: item.button, value: item.value })),
          pressAnchor(h, options)
        )
  })

/**
 * One choice of a selection group: the `value` it stands for, its `label`
 * (shown, or the accessible name of an icon-only button), an optional
 * `icon` and `selectedIcon`, and whether it is `disabled`.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToggleButtonGroupItem {
  readonly value: string
  readonly label: string
  readonly icon?: IconInput | undefined
  readonly selectedIcon?: IconInput | undefined
  readonly disabled?: boolean | undefined
}

/**
 * What a selection group takes, beside the container's options.
 *
 * - `value`: the values of the selected items. The caller owns it.
 * - `multiple`: several items can be selected; off by default.
 * - `required`: a single-select group keeps its one selected item.
 * - `iconOnly`: draws icon buttons (wide by default), named by each label.
 * - `onChange`: the value the user asked for, in item order.
 *
 * @category models
 * @since 0.1.0
 */
export interface ToggleButtonGroupOptions<M> extends ButtonGroupOptions {
  readonly items: ReadonlyArray<ToggleButtonGroupItem>
  readonly value: ReadonlyArray<string>
  readonly multiple?: boolean | undefined
  readonly required?: boolean | undefined
  readonly color?: ButtonGroupColor | undefined
  readonly iconOnly?: boolean | undefined
  readonly iconWidth?: "narrow" | "default" | "wide" | undefined
  readonly disabled?: boolean | undefined
  readonly onChange?: ((value: ReadonlyArray<string>) => M) | undefined
}

/**
 * A button group of toggle buttons that select values: single select, or
 * multi select with `multiple`.
 *
 * @category components
 * @since 0.1.0
 */
export const ToggleButtonGroup = <M>(h: Html.H<M>, options: ToggleButtonGroupOptions<M>) => {
  const selected = new Set(options.value)
  const onChange = options.onChange
  const color = options.color ?? "tonal"
  const size = options.size ?? "small"
  const shape = options.shape ?? "round"
  return ToggleGroup(h, {
    key: options.key,
    props: {
      value: options.value,
      items: options.items.map((item) => ({ value: item.value, disabled: item.disabled === true })),
      multiple: options.multiple === true,
      disabled: options.disabled === true
    },
    onEmit: ({ value }) =>
      onChange === undefined || (options.required === true && options.multiple !== true && value.length === 0)
        ? undefined
        : onChange(options.items.map((item) => item.value).filter((item) => value.includes(item))),
    view: (toggleGroup) =>
      toggleGroup.root(groupElement(h, options)).children(
        options.items.map((item) => {
          const element =
            options.iconOnly === true
              ? toggleIconButtonElement(h, {
                  icon: item.icon ?? "radio_button_unchecked",
                  selectedIcon: item.selectedIcon,
                  ariaLabel: item.label,
                  color: color === "elevated" ? "filled" : color,
                  size,
                  shape,
                  width: options.iconWidth ?? "wide",
                  selected: selected.has(item.value)
                })
              : toggleButtonElement(h, {
                  label: item.label,
                  icon: item.icon,
                  color,
                  size,
                  shape,
                  selected: selected.has(item.value)
                })
          return toggleGroup.item({ element: element.key(item.value), value: item.value })
        }),
        pressAnchor(h, options)
      )
  })
}
