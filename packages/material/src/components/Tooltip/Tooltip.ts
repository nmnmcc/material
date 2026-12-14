/**
 * Tooltip: a plain label or a rich note beside an element.
 *
 * @see https://m3.material.io/components/tooltips/specs
 *
 * **Anatomy** A plain tooltip is one container of text, 40 × 24dp at least
 * and 320 × 56dp at most: three lines of body small, the third ending in an
 * ellipsis when the text runs longer. A rich tooltip holds an optional
 * subhead, supporting text and, when persistent, up to two text buttons.
 *
 * **Behaviour** `PlainTooltip` and `RichTooltip` own `open`: hover (after
 * 500ms), keyboard focus or a touch long press opens them, and they stay 1.5s
 * after the pointer or finger leaves. `PersistentRichTooltip` opens on a press
 * or on load, and closes on an outside press, Escape or an action. Wrap the
 * app in the kit's `TooltipProvider` to show one tooltip at a time.
 *
 * **Accessibility** Plain and rich tooltips have `role="tooltip"` and describe
 * their trigger, which still needs its own name. The pointer can rest on an
 * open tooltip (WCAG 1.4.13). The description is the whole text, past the
 * ellipsis too. A persistent one is a non-modal dialog named by its subhead;
 * don't put one on an icon button.
 *
 * **Deviations** The specs diagram draws a four-line plain tooltip, 72dp
 * tall, against the `md.comp.plain-tooltip.max-height` token's 56dp. This
 * follows the token, as the guidelines advise against wrapping a plain
 * tooltip to more lines.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { IconButton } from "@nmnmcc/material/IconButton"
 * import { PlainTooltip } from "@nmnmcc/material/Tooltip"
 *
 * const ArticleMessage = UiSchema.TaggedEnum({ ClickedSave: {} })
 *
 * export const Article = Html.component({
 *   name: "Article",
 *   model: Schema.Struct({ saved: Schema.Boolean }),
 *   message: ArticleMessage
 * }).make({
 *   init: () => ({ saved: false }),
 *   update: { ClickedSave: ($) => $.evolve({ saved: true }) },
 *   view: (h) =>
 *     PlainTooltip(h, {
 *       props: {},
 *       view: (tooltip) =>
 *         tooltip
 *           .anchor(h.span)
 *           .children(
 *             tooltip.trigger(
 *               IconButton(h, { icon: "bookmark", ariaLabel: "Save", onPress: ArticleMessage.ClickedSave() })
 *             ),
 *             tooltip.positioner(h.div).children(tooltip.popup(h.div).children("Save to favorites"))
 *           )
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Struct } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover, PopoverProps, Tooltip as KitTooltip, TooltipProps as KitTooltipProps } from "effect/ui/kit"
import { className } from "../../Typography.ts"

// ---------- Timing ----------

/** How long a touch rests on the trigger before the tooltip opens (Compose). */
const LONG_PRESS = 500

/** How long a tooltip stays after the pointer or finger leaves. */
const LINGER = 1500

/** The hover delay before a tooltip opens (material-web). */
const HOVER_DELAY = 500

/** The gap between the trigger and the tooltip. */
const SPACING = 4

// ---------- Props ----------

const { open: _open, ...hoverFields } = KitTooltipProps.fields

/**
 * The kit `Tooltip`'s props without `open`. `delay` defaults to 500ms,
 * `closeDelay` to 1.5s and `sideOffset` to 4; a plain tooltip shows above its
 * trigger, a rich one below from its start.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TooltipProps = Schema.Struct(hoverFields)

/**
 * The props a plain or rich tooltip receives from its parent.
 *
 * @category models
 * @since 0.1.0
 */
export type TooltipProps = typeof TooltipProps.Type

/**
 * The messages of a plain or rich tooltip.
 *
 * @category events
 * @since 0.1.0
 */
export const TooltipMessage = UiSchema.TaggedEnum({
  /** The kit asked to open or close: hover, focus, Escape, a click. */
  RequestedTooltip: { open: Schema.Boolean },
  /** A touch went down on the trigger. */
  PressedTouch: {},
  /** The touch lifted. */
  ReleasedTouch: {},
  /** The browser took the touch over, to scroll or zoom. */
  CancelledTouch: {},
  /** The touch rested long enough to open the tooltip. */
  CompletedLongPress: {},
  /** The system recognised a long press first and offered its context menu. */
  LongPressedTrigger: {},
  /** A tooltip opened by touch has shown long enough. */
  CompletedTouchDisplay: {}
})

/**
 * A message a plain or rich tooltip handles.
 *
 * @category events
 * @since 0.1.0
 */
export type TooltipMessage = typeof TooltipMessage.Type

/**
 * `idle`, `pressing` (a touch is down, the long press not yet complete), or
 * `held` (a long press opened the tooltip and the finger is still down).
 *
 * @category schemas
 * @since 0.1.0
 */
export const TouchPhase = Schema.Literals(["idle", "pressing", "held"])

/**
 * Where a touch on a tooltip's trigger is in its long press.
 *
 * @category models
 * @since 0.1.0
 */
export type TouchPhase = typeof TouchPhase.Type

/**
 * The Model of a plain or rich tooltip.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TooltipModel = Schema.Struct({
  open: Schema.Boolean,
  touch: TouchPhase
})

/**
 * The state a plain or rich tooltip keeps.
 *
 * @category models
 * @since 0.1.0
 */
export type TooltipModel = typeof TooltipModel.Type

/**
 * Waits out a long press.
 *
 * @category utils
 * @since 0.1.0
 */
export const WaitForLongPress = Command.make("WaitForLongPress", { mode: "switch" }, () =>
  Effect.sleep(LONG_PRESS).pipe(Effect.as(TooltipMessage.CompletedLongPress()))
)

/**
 * Keeps a tooltip opened by touch on screen for a moment after the finger
 * lifts.
 *
 * @category utils
 * @since 0.1.0
 */
export const WaitForTouchDisplay = Command.make("WaitForTouchDisplay", { mode: "switch" }, () =>
  Effect.sleep(LINGER).pipe(Effect.as(TooltipMessage.CompletedTouchDisplay()))
)

const kitProps = (props: TooltipProps, open: boolean, rich: boolean): KitTooltipProps => ({
  ...props,
  open,
  delay: props.delay ?? HOVER_DELAY,
  closeDelay: props.closeDelay ?? LINGER,
  sideOffset: props.sideOffset ?? SPACING,
  collisionPadding: props.collisionPadding ?? 8,
  // `role="tooltip"`, linked to the trigger as its description.
  describesTrigger: props.describesTrigger ?? true,
  ...(rich ? { side: props.side ?? "bottom", align: props.align ?? "start" } : {})
})

const isTouch = ({ pointerType }: { readonly pointerType: string }) => pointerType === "touch"

/**
 * One tooltip component per look: the hover, focus and long-press logic is
 * the same, the popup's classes differ.
 */
const hoverTooltip = (name: string, rich: boolean) =>
  Html.component({
    name,
    props: TooltipProps,
    model: TooltipModel,
    message: TooltipMessage
  }).make({
    init: () => ({ open: false, touch: "idle" as const }),
    update: {
      RequestedTooltip: ($, { open }) =>
        open
          ? $.evolve({ open: true })
          : $.evolve({ open: false, touch: "idle" }).run(
              Command.interrupt(WaitForLongPress),
              Command.interrupt(WaitForTouchDisplay)
            ),
      PressedTouch: ($) =>
        $.props.disabled === true
          ? $.model
          : $.evolve({ touch: "pressing" }).run(WaitForLongPress.make(), Command.interrupt(WaitForTouchDisplay)),
      CompletedLongPress: ($) => ($.model.touch === "pressing" ? $.evolve({ open: true, touch: "held" }) : $.model),
      LongPressedTrigger: ($) =>
        $.model.touch === "pressing"
          ? $.evolve({ open: true, touch: "held" }).run(Command.interrupt(WaitForLongPress))
          : $.model,
      ReleasedTouch: ($) =>
        $.model.touch === "held"
          ? $.evolve({ touch: "idle" }).run(WaitForTouchDisplay.make())
          : $.evolve({ touch: "idle" }).run(Command.interrupt(WaitForLongPress)),
      CancelledTouch: ($) =>
        $.model.touch === "held"
          ? $.evolve({ touch: "idle" }).run(WaitForTouchDisplay.make())
          : $.evolve({ touch: "idle" }).run(Command.interrupt(WaitForLongPress)),
      CompletedTouchDisplay: ($) => $.evolve({ open: false })
    },
    parts: (p, model) =>
      p.child(KitTooltip, {
        props: kitProps(p.props, model.open, rich),
        onEmit: {
          RequestedOpen: () => TooltipMessage.RequestedTooltip({ open: true }),
          RequestedClose: () => TooltipMessage.RequestedTooltip({ open: false })
        },
        parts: (tooltip) => ({
          open: tooltip.open,
          side: tooltip.side,
          align: tooltip.align,
          /**
           * An inline wrapper around the trigger and the positioner, for a
           * view that must return one node. It draws no box.
           */
          anchor: p.part(["span", "div"], (b) => b.class("md-tooltip-anchor")),
          trigger: p.part(tooltip.trigger, (b) =>
            b
              .class("md-tooltip-trigger")
              .on("pointerdown", (event) => (isTouch(event) ? TooltipMessage.PressedTouch() : undefined))
              .on("pointerup", (event) => (isTouch(event) ? TooltipMessage.ReleasedTouch() : undefined))
              .on("pointercancel", (event) => (isTouch(event) ? TooltipMessage.CancelledTouch() : undefined))
              .on("contextmenu", () => (model.touch === "idle" ? undefined : TooltipMessage.LongPressedTrigger()), {
                preventDefault: true
              })
          ),
          positioner: p.part(tooltip.positioner, (b) => b.class("md-tooltip-positioner")),
          popup: p.part(tooltip.popup, (b) =>
            rich ? b.class("md-rich-tooltip") : b.class("md-plain-tooltip", className("bodySmall"))
          )
        })
      })
  })

/**
 * A short label for its trigger. Parts: `anchor`, `trigger`, `positioner`,
 * `popup`; values `open`, `side`, `align`.
 *
 * @category components
 * @since 0.1.0
 */
export const PlainTooltip = hoverTooltip("PlainTooltip", false)

/**
 * A rich tooltip shown on hover, focus and long press, for a subhead and text.
 * One with actions is a `PersistentRichTooltip`.
 *
 * @category components
 * @since 0.1.0
 */
export const RichTooltip = hoverTooltip("RichTooltip", true)

// ---------- Rich tooltip content ----------

/**
 * The subhead of a rich tooltip: title small, on-surface-variant.
 *
 * @category components
 * @since 0.1.0
 */
export const RichTooltipSubhead = <M>(h: Html.H<M>, text: string) =>
  h.div.class("md-rich-tooltip__subhead", className("titleSmall")).children(text)

/**
 * The supporting text of a rich tooltip: body medium, on-surface-variant.
 *
 * @category components
 * @since 0.1.0
 */
export const RichTooltipText = <M>(h: Html.H<M>, text: string) =>
  h.div.class("md-rich-tooltip__supporting-text", className("bodyMedium")).children(text)

/**
 * The row of text buttons at the end of a persistent rich tooltip.
 *
 * @category components
 * @since 0.1.0
 */
export const RichTooltipActions = <M>(h: Html.H<M>) => h.div.class("md-rich-tooltip__actions")

// ---------- Persistent rich tooltip ----------

const omitDefaultOpen = (props: PersistentRichTooltipProps) => Struct.omit(props, ["defaultOpen"])

/**
 * The kit `Popover`'s placement props, and `defaultOpen` to show it on load,
 * as when introducing a feature.
 *
 * @category schemas
 * @since 0.1.0
 */
export const PersistentRichTooltipProps = Schema.Struct({
  defaultOpen: Schema.optional(Schema.Boolean),
  side: PopoverProps.fields.side,
  align: PopoverProps.fields.align,
  sideOffset: PopoverProps.fields.sideOffset,
  alignOffset: PopoverProps.fields.alignOffset,
  collisionAvoidance: PopoverProps.fields.collisionAvoidance,
  collisionPadding: PopoverProps.fields.collisionPadding,
  positionMethod: PopoverProps.fields.positionMethod,
  topLayer: PopoverProps.fields.topLayer
})

/**
 * The props a persistent rich tooltip receives from its parent.
 *
 * @category models
 * @since 0.1.0
 */
export type PersistentRichTooltipProps = typeof PersistentRichTooltipProps.Type

/**
 * The messages of a persistent rich tooltip.
 *
 * @category events
 * @since 0.1.0
 */
export const PersistentRichTooltipMessage = UiSchema.TaggedEnum({
  RequestedTooltip: { open: Schema.Boolean }
})

/**
 * A rich tooltip that stays until dismissed. Parts: `trigger`, `portal`
 * (`undefined` while closed), `positioner`, `popup`, `subhead`,
 * `supportingText`, `actions`, and `close` for each action button.
 *
 * @category components
 * @since 0.1.0
 */
export const PersistentRichTooltip = Html.component({
  name: "PersistentRichTooltip",
  props: PersistentRichTooltipProps,
  model: Schema.Struct({ open: Schema.Boolean }),
  message: PersistentRichTooltipMessage
}).make({
  init: ($) => ({ open: $.props.defaultOpen === true }),
  update: {
    RequestedTooltip: ($, { open }) => $.evolve({ open })
  },
  parts: (p, model) =>
    p.child(Popover, {
      props: {
        ...omitDefaultOpen(p.props),
        open: model.open,
        side: p.props.side ?? "bottom",
        align: p.props.align ?? "start",
        sideOffset: p.props.sideOffset ?? SPACING,
        collisionPadding: p.props.collisionPadding ?? 8
      },
      onEmit: {
        RequestedOpen: () => PersistentRichTooltipMessage.RequestedTooltip({ open: true }),
        RequestedClose: () => PersistentRichTooltipMessage.RequestedTooltip({ open: false }),
        Settled: () => undefined
      },
      parts: (popover) => ({
        open: popover.open,
        side: popover.side,
        align: popover.align,
        trigger: popover.trigger,
        portal: p.part(popover.portal, (b) => b.class("md-tooltip-portal")),
        positioner: popover.positioner,
        popup: p.part(popover.popup, (b) => b.class("md-rich-tooltip", "md-rich-tooltip--persistent")),
        subhead: p.part(popover.title, (b) => b.class("md-rich-tooltip__subhead", className("titleSmall"))),
        supportingText: p.part(popover.description, (b) =>
          b.class("md-rich-tooltip__supporting-text", className("bodyMedium"))
        ),
        actions: p.part("div", (b) => b.class("md-rich-tooltip__actions")),
        close: popover.close
      })
    })
})

// ---------- Static previews ----------

/**
 * A plain tooltip drawn without behaviour, for a static preview.
 *
 * @category components
 * @since 0.1.0
 */
export const PlainTooltipSurface = <M>(h: Html.H<M>, text: string) =>
  h.div.class("md-plain-tooltip", className("bodySmall")).children(text)

/**
 * A rich tooltip container drawn without behaviour, for a static preview.
 *
 * @category components
 * @since 0.1.0
 */
export const RichTooltipSurface = <M>(h: Html.H<M>) => h.div.class("md-rich-tooltip")
