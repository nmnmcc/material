/**
 * Scroll field: picks one value from a list by scrolling it, or by typing it.
 *
 * @see https://m3.material.io/components/scroll-fields/specs
 *
 * **Anatomy** `.md-scroll-field` holds the container `.md-scroll-field__box`,
 * an optional label and an error message. The container holds a listbox of
 * values, one 52dp slot each, with the selected one in the middle, or in input
 * mode a text field over it. `ScrollFieldGroup` puts fields side by side with
 * an optional separator and the button that swaps scrolling for typing.
 *
 * **Behaviour** The caller owns `value` and stores what `Picked` reports: a
 * tap on a neighbor, a key, a finished swipe or a typed value. The field owns
 * the scroll position, the text being typed and whether Space or Enter opened
 * it. A finger, pen or mouse drags the list and flings it on release; a wheel
 * or trackpad scrolls it. Either way the list then settles as Compose's
 * `ScrollField` pager does: on with the spline decay at the release speed,
 * then onto the nearest value on the snap spring, so that a value always ends
 * centred. A press on a moving list stops it. A typed number is picked once
 * nothing longer matches, other text on Enter or blur. A looping list repeats
 * its values and jumps back to the middle copy when it comes to rest. The
 * text field draws the specs' caret: 2dp wide, 48dp tall and primary (error
 * when the text matches nothing), at the selection, blinking 500ms on and
 * 500ms off from each change, as Compose's cursor; hidden while a range is
 * selected or the window is in the background, and still without motion.
 * The group's `mode` is the caller's, with `RequestedMode`.
 *
 * **Accessibility** A `listbox` named by `label`, its selected `option` as the
 * active descendant. Up and Down select the value above and below, PageUp and
 * PageDown move five, Home and End go to the ends, typing jumps to a match,
 * and Space or Enter opens the text field. In the text field Enter confirms,
 * Escape restores and Up and Down step. Neighbor targets are at least 48dp,
 * reaching outside the container. The caret is drawn in CanvasText in forced
 * colors, as the high-contrast diagram draws it.
 *
 * **Deviations** The guidelines text gives the medium size a 144dp minimum
 * width; the token and the measurement diagram give 120dp, used here. The
 * default height is the diagrams' and Compose's 120dp, not the 200dp of the
 * `container.height` token. The site gives no item pitch and no motion for a
 * fling or its snap; those follow Compose Material 3. Compose's `ScrollFieldDefaults.flingBehavior` flings one value per
 * swipe by default; the guidelines ask that values be quick to scroll to, up
 * to four digits long, so a fling here carries as far as its decay goes, as
 * that behaviour does with no `maxFlingItems` limit.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { ScrollField, scrollFieldRange } from "@nmnmcc/material/ScrollField"
 *
 * const TimerMessage = UiSchema.TaggedEnum({ PickedMinute: { value: Schema.String } })
 *
 * export const Timer = Html.component({
 *   name: "Timer",
 *   model: Schema.Struct({ minute: Schema.String }),
 *   message: TimerMessage
 * }).make({
 *   init: () => ({ minute: "05" }),
 *   update: { PickedMinute: ($, { value }) => $.evolve({ minute: value }) },
 *   view: (h, model) =>
 *     ScrollField(h, {
 *       key: "minute",
 *       props: { label: "Minute", value: model.minute, options: scrollFieldRange(0, 59, { digits: 2 }), loop: true },
 *       onEmit: {
 *         Picked: ({ value }) => TimerMessage.PickedMinute({ value }),
 *         Rejected: () => undefined,
 *         Focused: () => undefined
 *       }
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Typeahead } from "effect/ui/kit"
import { IconButton } from "../IconButton/IconButton.ts"
import * as Motion from "../../Motion.ts"
import * as Fling from "./internal/fling.ts"

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * The sizes, by digits: one or two (100dp wide at least), three (120dp) and
 * four (186dp).
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldSize = Schema.Literals(["small", "medium", "large"])

/**
 * A field width, chosen by the number of digits.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldSize = typeof ScrollFieldSize.Type

/**
 * How values are chosen: by scrolling or by typing.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldMode = Schema.Literals(["scroll", "input"])

/**
 * How a group's values are chosen: by scrolling or by typing.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldMode = typeof ScrollFieldMode.Type

const fieldProps = {
  label: Schema.String,
  options: Schema.Array(Schema.String),
  value: Schema.String,
  size: Schema.optional(ScrollFieldSize),
  loop: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  showLabel: Schema.optional(Schema.Boolean),
  fill: Schema.optional(Schema.Boolean),
  errorText: Schema.optional(Schema.String),
  invalidText: Schema.optional(Schema.String)
}

/**
 * The props of `ScrollField`.
 *
 * - `label`: the accessible name, and the visible label with `showLabel`.
 * - `options`: the values as shown, each one different.
 * - `loop`: the list repeats endlessly.
 * - `fill`: the field takes its share of the width of a flex parent.
 * - `errorText`: an error of the caller's, shown under the field.
 * - `invalidText`: the message for typed text that matches no option.
 * - `input`: the field is a text field.
 * - `autoFocus`: the text field takes focus when `input` turns on.
 * - `autoFocusByPointer`: a pointer turned `input` on, so no focus ring shows.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldProps = Schema.Struct({
  ...fieldProps,
  input: Schema.optional(Schema.Boolean),
  autoFocus: Schema.optional(Schema.Boolean),
  autoFocusByPointer: Schema.optional(Schema.Boolean)
})

/**
 * The decoded props of `ScrollField`.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldProps = typeof ScrollFieldProps.Type

/**
 * What a field owns: the value being selected (`target`) and the one in the
 * middle right now (`centred`), as indexes into the repeated list; the scroll
 * asked of the list (`request`, `shift`, `instant`); and the text field's
 * state.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldModel = Schema.Struct({
  target: Schema.Finite,
  centred: Schema.Finite,
  request: Schema.Finite,
  shift: Schema.Finite,
  instant: Schema.Boolean,
  editing: Schema.Boolean,
  draft: Schema.NullOr(Schema.String),
  rejected: Schema.Boolean,
  fresh: Schema.Boolean,
  pointer: Schema.Boolean,
  typeahead: Typeahead.State
})

/**
 * The scroll position and text field state a field owns.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldModel = typeof ScrollFieldModel.Type

/**
 * The internal messages of `ScrollField`: scrolling, presses, keys and typing.
 *
 * @category events
 * @since 0.1.0
 */
export const ScrollFieldMessage = UiSchema.TaggedEnum({
  ScrolledList: { position: Schema.Finite, user: Schema.Boolean },
  SettledList: { position: Schema.Finite, user: Schema.Boolean },
  ClickedOption: { position: Schema.Finite },
  ClickedNeighbor: { delta: Schema.Finite },
  PressedListKey: { key: Schema.String },
  PressedTypeaheadKey: { key: Schema.String },
  ElapsedTypeahead: {},
  FocusedList: {},
  PressedList: {},
  BlurredList: {},
  FocusedInput: {},
  PressedInput: {},
  ClickedInput: {},
  SteppedInput: { delta: Schema.Finite },
  TypedInput: { value: Schema.String, inputType: Schema.String },
  PressedEnter: {},
  PressedEscape: {},
  BlurredInput: {},
  ChangedProps: { options: Schema.Boolean, input: Schema.Boolean }
})

/**
 * One internal message of `ScrollField`.
 *
 * @category events
 * @since 0.1.0
 */
export type ScrollFieldMessage = typeof ScrollFieldMessage.Type

/**
 * `Picked` carries the chosen value; `Rejected` typed text that matches no
 * option; `Focused` that focus entered the field.
 *
 * @category events
 * @since 0.1.0
 */
export const ScrollFieldEvents = UiSchema.TaggedEnum({
  Picked: { value: Schema.String },
  Rejected: { text: Schema.String },
  Focused: {}
})

/**
 * An event `ScrollField` reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type ScrollFieldEvents = typeof ScrollFieldEvents.Type

// ---------------------------------------------------------------------------
// Pure list logic
// ---------------------------------------------------------------------------

/**
 * The numbers from `from` to `to` as options, `step` apart and padded to
 * `digits`.
 *
 * @category utils
 * @since 0.1.0
 */
export const scrollFieldRange = (
  from: number,
  to: number,
  options?: { readonly step?: number; readonly digits?: number }
): ReadonlyArray<string> => {
  const step = options?.step ?? 1
  const digits = options?.digits ?? 1
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) =>
    String(from + i * step).padStart(digits, "0")
  )
}

const numberOf = (text: string): number | undefined => {
  const t = text.trim().replace(",", ".")
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? Number(t) : undefined
}

const fold = (text: string) => text.trim().toLocaleLowerCase()

/**
 * The option typed text stands for, or -1: the same text in any case, the same
 * number ("7" is "07"), or for words the first one it begins.
 *
 * @category utils
 * @since 0.1.0
 */
export const matchOption = (text: string, options: ReadonlyArray<string>): number => {
  const typed = fold(text)
  if (typed === "") return -1
  const exact = options.findIndex((option) => fold(option) === typed)
  if (exact >= 0) return exact
  const number = numberOf(typed)
  if (number !== undefined) return options.findIndex((option) => numberOf(option) === number)
  return options.findIndex((option) => fold(option).startsWith(typed))
}

/** Whether typing more could still turn the text into option `index`. */
const couldBecome = (text: string, option: string): boolean => {
  const typed = fold(text)
  if (fold(option).startsWith(typed)) return true
  return (
    numberOf(option) !== undefined &&
    fold(option)
      .replace(/^0+(?=\d)/, "")
      .startsWith(typed)
  )
}

const inputModeOf = (options: ReadonlyArray<string>): "numeric" | "decimal" | "text" =>
  options.some((option) => numberOf(option) === undefined || option.startsWith("-"))
    ? "text"
    : options.some((option) => option.includes(".") || option.includes(","))
      ? "decimal"
      : "numeric"

// Items on each side of the middle copy: more than the fastest fling carries
// (8000dp/s on the spline decay is about 7200dp, 139 values 52dp apart).
const LOOP_REACH = 160

/**
 * How many times a list is repeated: once unless it loops, otherwise an odd
 * number of at least three, with room on each side of the middle copy for
 * the fastest fling.
 *
 * @category utils
 * @since 0.1.0
 */
export const loopCycles = (count: number, loop: boolean): number =>
  !loop || count < 2 ? 1 : 2 * Math.ceil(LOOP_REACH / count) + 1

const mod = (n: number, m: number) => ((n % m) + m) % m

interface List {
  readonly count: number
  readonly cycles: number
  /** The first index of the middle copy. */
  readonly middle: number
}

const listOf = (props: ScrollFieldProps): List => {
  const count = props.options.length
  const cycles = loopCycles(count, props.loop === true)
  return { count, cycles, middle: Math.floor(cycles / 2) * count }
}

const homeOf = (props: ScrollFieldProps) => listOf(props).middle + Math.max(0, props.options.indexOf(props.value))

const valueAt = (props: ScrollFieldProps, position: number) => props.options[mod(position, props.options.length)] ?? ""

const initial = (props: ScrollFieldProps): ScrollFieldModel => ({
  target: homeOf(props),
  centred: homeOf(props),
  request: 0,
  shift: 0,
  instant: true,
  editing: false,
  draft: null,
  rejected: false,
  fresh: true,
  pointer: false,
  typeahead: Typeahead.initial
})

/** Asks the list to show `target`, after moving it `shift` items without moving what is on screen. */
const scrollTo = (model: ScrollFieldModel, target: number, shift: number, instant: boolean): ScrollFieldModel => ({
  ...model,
  target,
  centred: model.centred + shift,
  request: model.request + 1,
  shift,
  instant
})

/** `delta` values on from the target: clamped, or round a loop from its middle copy. */
const stepped = (model: ScrollFieldModel, props: ScrollFieldProps, delta: number): ScrollFieldModel => {
  const { count, cycles, middle } = listOf(props)
  if (cycles === 1) {
    const next = Math.min(Math.max(model.target + delta, 0), count - 1)
    return next === model.target ? model : scrollTo(model, next, 0, false)
  }
  const shift = middle + mod(model.target, count) - model.target
  return scrollTo(model, model.target + shift + delta, shift, false)
}

// ---------------------------------------------------------------------------
// The scrolling list
// ---------------------------------------------------------------------------

/**
 * What the list reports: the item in its middle changed, or it came to rest.
 * `user` is false when the scroll was the field's own.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldReport = Schema.Struct({
  settled: Schema.Boolean,
  position: Schema.Finite,
  user: Schema.Boolean
})

/**
 * A scroll report from the list: its middle item, and whether it settled.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldReport = typeof ScrollFieldReport.Type

// Compose's `animateScrollToPage` spring: critically damped, medium stiffness.
const SCROLL_SPRING: Motion.Spring = { stiffness: 1500, dampingRatio: 1 }
const SCROLL_SECONDS = Motion.settlingTime(SCROLL_SPRING)
// Compose's `ScrollProgressTimeout`: a wheel or trackpad has stopped once
// 50ms pass without a scroll.
const WHEEL_STOPPED_MS = 50

/**
 * Keeps a list of equal-height items at the position the field asks for,
 * reports the item in the middle, and moves it as Compose's `ScrollField`
 * does: a finger, pen or mouse drags it and flings it on release, and a
 * wheel or trackpad scrolls it; either way it then settles on a value with
 * Compose's pager fling (spline decay, then the snap spring).
 *
 * @category mounts
 * @since 0.1.0
 */
export const TrackScrollField = Mount.makeStream(
  "TrackScrollField",
  { args: { target: Schema.Finite, request: Schema.Finite, shift: Schema.Finite, instant: Schema.Boolean } },
  (node: HTMLElement, args, changes) =>
    Stream.callback<ScrollFieldReport>(
      Effect.fnUntraced(function* (queue) {
        const view = node.ownerDocument.defaultView
        if (view === null) return
        let request = args.request
        let goal = args.target
        let reported = args.target
        // Whether the movement under way is our own.
        let programmatic = false
        let frame = 0
        let thaw = 0
        let quiet = 0
        // The scroll position last set here, to tell a wheel's scroll from ours.
        let own = Number.NaN
        let wheel: Array<Fling.Sample> = []
        let dragged = false
        let drag:
          | {
              readonly id: number
              readonly downX: number
              readonly downY: number
              originY: number
              top: number
              active: boolean
              readonly slop: number
              readonly samples: Array<Fling.Sample>
            }
          | undefined

        const disabled = () => node.getAttribute("aria-disabled") === "true"
        const pitch = () => node.querySelector<HTMLElement>("[role='option']")?.offsetHeight ?? 52
        const index = () => Math.round(node.scrollTop / pitch())
        const reduced = () => view.matchMedia("(prefers-reduced-motion: reduce)").matches
        const report = (settled: boolean, position: number) =>
          Queue.offerUnsafe(queue, { settled, position, user: !programmatic })

        const moving = () => frame !== 0 || quiet !== 0
        const settle = () => {
          if (moving() || drag?.active === true || node.clientHeight === 0) return
          goal = index()
          report(true, goal)
          programmatic = false
        }

        // Reports the item now in the middle, the list where it is.
        const follow = () => {
          own = node.scrollTop
          const at = index()
          if (at !== reported && node.clientHeight > 0) {
            reported = at
            report(false, at)
          }
        }

        // Moves the list and reports the item now in the middle.
        const setTop = (top: number) => {
          node.scrollTop = top
          follow()
        }

        const stop = () => {
          if (frame !== 0) view.cancelAnimationFrame(frame)
          frame = 0
        }

        // Runs `at`, seconds to scroll position, every frame for `duration` seconds.
        const run = (at: (t: number) => number, duration: number) => {
          stop()
          let start: number | undefined
          const tick = (now: number) => {
            start ??= now
            const t = (now - start) / 1000
            if (t >= duration) {
              frame = 0
              setTop(at(duration))
              return settle()
            }
            setTop(at(t))
            frame = view.requestAnimationFrame(tick)
          }
          frame = view.requestAnimationFrame(tick)
        }

        // The field's own movement: a key, a tap or the caller's value.
        const animate = (to: number, instant: boolean, mine: boolean) => {
          stop()
          goal = to
          programmatic = mine
          const top = to * pitch()
          if (instant || Math.abs(node.scrollTop - top) < 0.5 || node.clientHeight === 0 || reduced()) {
            setTop(top)
            return settle()
          }
          const from = node.scrollTop
          run((t) => from + (top - from) * Motion.position(SCROLL_SPRING, t), SCROLL_SECONDS)
        }

        // The user's movement, ended: a fling from here that settles on a value.
        // Without motion it lands where it would have come to rest.
        const fling = (velocity: number, travel: Fling.Drag) => {
          programmatic = false
          const items = node.querySelectorAll("[role='option']").length
          const plan = Fling.planFling(
            { pitch: pitch(), viewport: node.clientHeight, count: items },
            node.scrollTop,
            velocity,
            travel
          )
          if (plan.duration === 0 || reduced()) {
            stop()
            setTop(plan.end)
            return settle()
          }
          run(plan.at, plan.duration)
        }

        // Restyles without transitions while the list jumps between copies.
        const freeze = () => {
          view.cancelAnimationFrame(thaw)
          node.setAttribute("data-instant", "")
          thaw = view.requestAnimationFrame(() => {
            thaw = view.requestAnimationFrame(() => node.removeAttribute("data-instant"))
          })
        }

        // A drag that stops a fling of a loop starts again from the middle
        // copy, so the next fling has room on both sides.
        const recentre = () => {
          const all = node.querySelectorAll("[role='option']").length
          const count = node.querySelectorAll("[role='option']:not([aria-hidden])").length
          if (count === 0 || all <= count) return 0
          const at = index()
          const shift = Math.floor(all / count / 2) * count + (((at % count) + count) % count) - at
          if (shift === 0) return 0
          freeze()
          setTop(node.scrollTop + shift * pitch())
          return shift * pitch()
        }

        const takeOver = () => {
          stop()
          programmatic = false
        }

        // ---------- Wheel and trackpad ----------
        // Their deltas scroll the list as the platform maps them, as Compose
        // takes them from the platform's `ScrollConfig`; once they stop, the
        // list flings on at the speed they left it.
        const stopped = () => {
          quiet = 0
          const velocity = Fling.velocityOf(wheel)
          wheel = []
          if (drag?.active !== true) fling(velocity, Fling.NO_DRAG)
        }
        const wait = () => {
          view.clearTimeout(quiet)
          quiet = view.setTimeout(stopped, WHEEL_STOPPED_MS)
        }
        // A wheel stops the list's own movement, which would overwrite the
        // scroll it brings. A list at rest waits for that scroll instead: an
        // engine that animates a wheel's scroll starts it a frame or more
        // later, and settling first would cancel it.
        const onWheel = () => {
          if (disabled() || !moving()) return
          takeOver()
          wait()
        }
        // Writing the position, even the same one, would end the engine's
        // own animation of a wheel's or trackpad's scroll: only follow it.
        const onScroll = (event: Event) => {
          if (Math.abs(node.scrollTop - own) < 0.5 || drag?.active === true) return
          takeOver()
          follow()
          wheel.push({ time: event.timeStamp, position: node.scrollTop })
          wait()
        }

        // ---------- Pointers ----------
        const begin = (event: PointerEvent) => {
          if (drag === undefined) return
          drag.active = true
          dragged = true
          drag.top += recentre()
          node.setPointerCapture(event.pointerId)
          node.setAttribute("data-dragging", "")
        }
        const onPointerDown = (event: PointerEvent) => {
          dragged = false
          if (disabled() || drag !== undefined || !event.isPrimary) return
          if (event.pointerType === "mouse" && event.button !== 0) return
          // A press on a moving list stops it and drags at once, as Compose
          // scrolls without a slop while a scroll is in progress: never a tap.
          const interrupted = moving()
          view.clearTimeout(quiet)
          quiet = 0
          wheel = []
          takeOver()
          drag = {
            id: event.pointerId,
            downX: event.clientX,
            downY: event.clientY,
            originY: event.clientY,
            top: node.scrollTop,
            active: false,
            slop: event.pointerType === "mouse" ? Fling.MOUSE_SLOP : Fling.TOUCH_SLOP,
            samples: [{ time: event.timeStamp, position: -event.clientY }]
          }
          if (interrupted) begin(event)
        }
        const onPointerMove = (event: PointerEvent) => {
          if (drag === undefined || drag.id !== event.pointerId) return
          if (event.pointerType === "mouse" && (event.buttons & 1) === 0) return end(event, true)
          const coalesced = event.getCoalescedEvents?.() ?? []
          for (const move of coalesced.length > 0 ? coalesced : [event]) {
            drag.samples.push({ time: move.timeStamp, position: -move.clientY })
          }
          const dy = event.clientY - drag.originY
          if (!drag.active) {
            if (Math.abs(dy) < drag.slop) return
            begin(event)
            // What moved past the slop moves the list, as Compose's overSlop.
            drag.originY += Math.sign(dy) * drag.slop
          }
          setTop(drag.top - (event.clientY - drag.originY))
        }
        const end = (event: PointerEvent, cancelled: boolean) => {
          if (drag === undefined || drag.id !== event.pointerId) return
          const ended = drag
          drag = undefined
          node.removeAttribute("data-dragging")
          if (!ended.active) return
          // Compose's tracker leaves the release out, and forgets the
          // movement once 40ms passed since the last.
          const last = ended.samples.at(-1)?.time ?? event.timeStamp
          const velocity = cancelled || event.timeStamp - last > 40 ? 0 : Fling.velocityOf(ended.samples)
          fling(velocity, {
            x: event.clientX - ended.downX,
            y: event.clientY - ended.downY
          })
        }
        const onPointerUp = (event: PointerEvent) => end(event, false)
        const onPointerCancel = (event: PointerEvent) => end(event, true)
        // A drag ends in a click on whatever is under the pointer.
        const onClick = (event: MouseEvent) => {
          if (dragged) event.stopPropagation()
          dragged = false
        }
        // WebKit scrolls a list after a mouse dragged past its edge, against the
        // drag. Refusing the press stops that, and the focus it would give.
        const onMouseDown = (event: MouseEvent) => {
          if (disabled()) return
          event.preventDefault()
          node.focus({ preventScroll: true })
        }

        // Aborted as the mount's scope closes, which removes every listener below.
        const signal = yield* Effect.abortSignal
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            node.addEventListener("scroll", onScroll, { passive: true, signal })
            node.addEventListener("wheel", onWheel, { passive: true, signal })
            node.addEventListener("pointerdown", onPointerDown, { passive: true, signal })
            // On the window: a press that has not become a drag is not captured.
            view.addEventListener("pointermove", onPointerMove, { passive: true, signal })
            view.addEventListener("pointerup", onPointerUp, { passive: true, signal })
            view.addEventListener("pointercancel", onPointerCancel, { passive: true, signal })
            node.addEventListener("click", onClick, { capture: true, signal })
            node.addEventListener("mousedown", onMouseDown, { signal })
            // A list shown again after `display: none` starts from the top.
            const observer = new view.ResizeObserver(() => {
              if (frame !== 0 || drag?.active === true || node.clientHeight === 0) return
              if (Math.abs(node.scrollTop - goal * pitch()) < 0.5) return
              programmatic = true
              setTop(goal * pitch())
              settle()
            })
            observer.observe(node)
            if (goal !== 0) {
              programmatic = true
              setTop(goal * pitch())
              settle()
            }
            return observer
          }),
          (observer) =>
            Effect.sync(() => {
              observer.disconnect()
              stop()
              view.clearTimeout(quiet)
              view.cancelAnimationFrame(thaw)
              node.removeAttribute("data-dragging")
            })
        )
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            if (next.request === request) return
            request = next.request
            if (next.shift !== 0) {
              freeze()
              programmatic = true
              reported += next.shift
              setTop(node.scrollTop + next.shift * pitch())
            }
            animate(next.target, next.instant, true)
          })
        ).pipe(Effect.forkScoped)
      })
    )
)

// Compose's `CursorAnimationState`: shown for 500ms and hidden for 500ms,
// starting shown at each change of the text or the selection.
const BLINK_MS = 500
// The caret of the specs' anatomy diagram, 2dp wide (`--_caret-width`).
const CARET_WIDTH = 2

/**
 * Draws the caret of the text field beside it as the specs show it: a 2dp
 * primary bar at the selection, blinking as Compose's cursor does, hidden
 * while a range is selected or the window is in the background. A hidden copy
 * of the text, laid out as the field lays it out, gives its position.
 *
 * @category mounts
 * @since 0.1.0
 */
export const PlaceScrollFieldCaret = Mount.make("PlaceScrollFieldCaret", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const document = node.ownerDocument
    const view = document.defaultView
    const input = node.parentElement?.querySelector<HTMLInputElement>(":scope > .md-scroll-field__input")
    if (view === null || input === null || input === undefined) return Component.noop
    const mirror = document.createElement("span")
    mirror.className = "md-scroll-field__mirror"
    node.append(mirror)
    const motion = view.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let blink = 0
    // What was last drawn: the text with the caret's offset, and the layout.
    let content = ""
    let layout = ""

    const show = (visible: boolean) => node.toggleAttribute("data-visible", visible)
    // Without motion the caret holds still, as Compose's does when it may
    // not blink (`LocalCursorBlinkEnabled`).
    const restart = () => {
      view.clearTimeout(blink)
      show(true)
      if (motion.matches) return
      const toggle = (visible: boolean) => {
        blink = view.setTimeout(() => {
          show(!visible)
          toggle(!visible)
        }, BLINK_MS)
      }
      toggle(true)
    }
    const hide = () => {
      view.clearTimeout(blink)
      show(false)
      content = ""
    }

    // The caret's left edge at `offset`, from the copy's own left edge. A
    // collapsed range has the caret's box; where an engine gives it none,
    // the edge of the character beside it in the line's direction.
    const caretX = (offset: number): number => {
      const text = mirror.firstChild
      const origin = mirror.getBoundingClientRect().left
      if (!(text instanceof view.Text)) return mirror.clientWidth / 2
      const length = text.length
      const range = document.createRange()
      range.setStart(text, Math.min(offset, length))
      range.collapse(true)
      const caret = range.getClientRects()[0]
      if (caret !== undefined) return caret.left - origin
      const rtl = view.getComputedStyle(mirror).direction === "rtl"
      if (offset < length) {
        range.setEnd(text, offset + 1)
        const box = range.getBoundingClientRect()
        return (rtl ? box.right : box.left) - origin
      }
      range.setStart(text, Math.max(0, offset - 1))
      range.setEnd(text, offset)
      const box = range.getBoundingClientRect()
      return (rtl ? box.left : box.right) - origin
    }

    const measure = () => {
      const start = input.selectionStart
      const collapsed = start !== null && start === input.selectionEnd
      if (document.activeElement !== input || !document.hasFocus() || !collapsed) {
        if (content !== "") hide()
        return
      }
      const nextContent = `${start}\u0000${input.value}`
      const nextLayout = `${input.scrollLeft} ${input.clientWidth}`
      if (nextContent === content && nextLayout === layout) return
      // A zero-width space stands for no text, so the caret sits centred.
      const shown = input.value === "" ? "​" : input.value
      if (mirror.textContent !== shown) mirror.textContent = shown
      mirror.scrollLeft = input.scrollLeft
      const ratio = view.devicePixelRatio || 1
      const x = Math.min(Math.max(caretX(start), 0), Math.max(0, mirror.clientWidth - CARET_WIDTH))
      node.style.setProperty("--_caret-x", `${Math.round(x * ratio) / ratio}px`)
      if (nextContent !== content) restart()
      content = nextContent
      layout = nextLayout
    }

    // Read every frame while the field has focus: no event reports every
    // change of the selection, an input method's included, in every engine.
    const tick = () => {
      measure()
      frame = view.requestAnimationFrame(tick)
    }
    const start = () => {
      if (frame === 0) frame = view.requestAnimationFrame(tick)
    }
    const stop = () => {
      view.cancelAnimationFrame(frame)
      frame = 0
      hide()
    }
    const relayout = () => {
      layout = ""
    }
    const motionChanged = () => {
      if (content !== "") restart()
    }

    // Aborted as the mount's scope closes, which removes every listener below.
    const signal = yield* Effect.abortSignal
    input.addEventListener("focus", start, { signal })
    input.addEventListener("blur", stop, { signal })
    motion.addEventListener("change", motionChanged, { signal })
    document.fonts?.addEventListener("loadingdone", relayout, { signal })
    if (document.activeElement === input) start()
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        view.cancelAnimationFrame(frame)
        view.clearTimeout(blink)
        mirror.remove()
        node.removeAttribute("data-visible")
        node.style.removeProperty("--_caret-x")
      })
    )
    return Component.noop
  })
)

// ---------------------------------------------------------------------------
// ScrollField
// ---------------------------------------------------------------------------

const List = Html.ref("ScrollField.list", "div")
const Input = Html.ref("ScrollField.input", "input")
const silent = () => Component.noop

const isEditing = (props: ScrollFieldProps, model: ScrollFieldModel) => props.input === true || model.editing

/** Puts the caret after the value, as the active state is drawn. */
const caretAtEnd = (text: string) => HtmlCommand.select(Input, silent, { start: text.length, end: text.length })

/** The model and the value it now shows, after the typed text is confirmed. */
const confirmed = (model: ScrollFieldModel, props: ScrollFieldProps) => {
  if (model.draft === null) return { model, value: undefined, rejected: undefined }
  if (model.draft.trim() === "") {
    return { model: { ...model, draft: null, rejected: false }, value: undefined, rejected: undefined }
  }
  const match = matchOption(model.draft, props.options)
  if (match < 0) return { model: { ...model, rejected: true }, value: undefined, rejected: model.draft }
  const value = props.options[match]!
  return {
    model: scrollTo({ ...model, draft: null, rejected: false }, listOf(props).middle + match, 0, true),
    value: value === props.value ? undefined : value,
    rejected: undefined
  }
}

/**
 * One scroll field.
 *
 * @category components
 * @since 0.1.0
 */
export const ScrollField = Html.component({
  name: "ScrollField",
  props: ScrollFieldProps,
  model: ScrollFieldModel,
  message: ScrollFieldMessage,
  events: ScrollFieldEvents
}).make({
  init: ($) => initial($.props),
  onPropsChange: (props, previous) => {
    const options =
      props.options.length !== previous.options.length ||
      props.loop !== previous.loop ||
      props.options.some((option, i) => option !== previous.options[i])
    const input = (props.input === true) !== (previous.input === true)
    return options || input || props.value !== previous.value
      ? ScrollFieldMessage.ChangedProps({ options, input })
      : undefined
  },
  update: {
    ScrolledList: ($, { position, user }) =>
      $.set({ ...$.model, centred: position, target: user ? position : $.model.target }),
    SettledList: ($, { position, user }) => {
      // A rest of our own movement that a newer request has overtaken.
      if (!user && position !== $.model.target) return $.set({ ...$.model, centred: position })
      const { count, cycles, middle } = listOf($.props)
      const home = cycles === 1 ? position : middle + mod(position, count)
      const at = { ...$.model, centred: position, target: position }
      const next = $.set(home === position ? at : scrollTo(at, home, home - position, true))
      const value = valueAt($.props, position)
      return user && value !== $.props.value ? next.emit(ScrollFieldEvents.Picked({ value })) : next
    },
    ClickedOption: ($, { position }) => {
      if (position === $.model.target && position === $.model.centred) return $.model
      const next = $.set(scrollTo($.model, position, 0, false))
      const value = valueAt($.props, position)
      return value === $.props.value ? next : next.emit(ScrollFieldEvents.Picked({ value }))
    },
    ClickedNeighbor: ($, { delta }) => {
      const model = stepped($.model, $.props, delta)
      const value = valueAt($.props, model.target)
      const next = $.set(model)
      return model === $.model || value === $.props.value ? next : next.emit(ScrollFieldEvents.Picked({ value }))
    },
    PressedListKey: ($, { key }) => {
      const current = { ...$.model, pointer: false }
      if (key === "Enter" || key === " ") {
        return $.set({ ...current, editing: true, draft: null, rejected: false, fresh: true }).run(
          HtmlCommand.focus(Input, silent)
        )
      }
      const { count } = listOf($.props)
      const here = mod($.model.target, count)
      const delta =
        key === "ArrowUp" ? -1 : key === "ArrowDown" ? 1 : key === "PageUp" ? -5 : key === "PageDown" ? 5 : undefined
      const model =
        delta !== undefined
          ? stepped(current, $.props, delta)
          : key === "Home"
            ? scrollTo(current, current.target - here, 0, false)
            : scrollTo(current, current.target - here + count - 1, 0, false)
      const value = valueAt($.props, model.target)
      const next = $.set(model)
      // A key at the end of a list picks nothing again.
      return value === $.props.value || valueAt($.props, $.model.target) === value
        ? next
        : next.emit(ScrollFieldEvents.Picked({ value }))
    },
    PressedTypeaheadKey: ($, { key }) => {
      const here = mod($.model.target, $.props.options.length)
      const step = Typeahead.step(
        $.model.typeahead,
        key,
        $.props.options.map((label) => ({ label })),
        here
      )
      const moved = step.index >= 0 && step.index !== here
      const model = { ...$.model, typeahead: step.state, pointer: false }
      const next = $.set(moved ? scrollTo(model, model.target - here + step.index, 0, false) : model).run(
        Typeahead.waitReset(() => ScrollFieldMessage.ElapsedTypeahead())
      )
      const value = valueAt($.props, moved ? model.target - here + step.index : model.target)
      return moved && value !== $.props.value ? next.emit(ScrollFieldEvents.Picked({ value })) : next
    },
    ElapsedTypeahead: ($) => $.evolve({ typeahead: Typeahead.reset }),
    FocusedList: ($) => $.emit(ScrollFieldEvents.Focused()),
    // Focus taken by a press shows no ring until a key is used.
    PressedList: ($) => $.evolve({ pointer: true }),
    BlurredList: ($) => $.evolve({ pointer: false }),
    FocusedInput: ($) =>
      $.set({ ...$.model, fresh: true })
        .run(caretAtEnd($.model.draft ?? $.props.value))
        .emit(ScrollFieldEvents.Focused()),
    PressedInput: ($) => $.evolve({ pointer: true }),
    // A press places the caret where it lands; until something is typed it
    // belongs after the value.
    ClickedInput: ($) => ($.model.fresh ? $.run(caretAtEnd($.model.draft ?? $.props.value)) : $.model),
    SteppedInput: ($, { delta }) => {
      // From what is typed, if it stands for a value.
      const typed = confirmed($.model, $.props).model
      const model = stepped({ ...typed, draft: null, rejected: false, fresh: true }, $.props, delta)
      const value = valueAt($.props, model.target)
      const next = $.set(model)
      return value === $.props.value ? next : next.emit(ScrollFieldEvents.Picked({ value }))
    },
    TypedInput: ($, { inputType, value }) => {
      const options = $.props.options
      // The first characters typed after the value replace it.
      const previous = $.model.draft ?? $.props.value
      const text =
        $.model.fresh && inputType.startsWith("insert") && value.startsWith(previous) && value.length > previous.length
          ? value.slice(previous.length)
          : value
      const match = matchOption(text, options)
      const possible = text === "" || match >= 0 || options.some((option) => couldBecome(text, option))
      const model = { ...$.model, draft: text, rejected: !possible, fresh: false }
      // Words complete from what is typed, with the rest selected.
      const option = options[match]
      if (
        inputType.startsWith("insert") &&
        option !== undefined &&
        numberOf(option) === undefined &&
        fold(option).startsWith(fold(text)) &&
        option.length > text.length
      ) {
        return $.set({ ...model, draft: option }).run(
          HtmlCommand.select(Input, silent, { start: text.length, end: option.length })
        )
      }
      // A number nothing longer could follow is picked as it is typed.
      if (
        match >= 0 &&
        option !== undefined &&
        numberOf(text) !== undefined &&
        options.every((other, i) => i === match || !couldBecome(text, other))
      ) {
        const next = $.set(scrollTo(model, listOf($.props).middle + match, 0, true))
        return option === $.props.value ? next : next.emit(ScrollFieldEvents.Picked({ value: option }))
      }
      return $.set(model)
    },
    PressedEnter: ($) => {
      const result = confirmed($.model, $.props)
      const forced = $.props.input === true
      const done = !forced && result.rejected === undefined
      const next = $.set(done ? { ...result.model, editing: false } : { ...result.model, fresh: true })
      const focused = done
        ? next.run(HtmlCommand.focus(List, silent, { preventScroll: true }))
        : result.rejected === undefined
          ? next.run(caretAtEnd(result.value ?? $.props.value))
          : next
      return result.rejected !== undefined
        ? focused.emit(ScrollFieldEvents.Rejected({ text: result.rejected }))
        : result.value !== undefined
          ? focused.emit(ScrollFieldEvents.Picked({ value: result.value }))
          : focused
    },
    PressedEscape: ($) => {
      const model = { ...$.model, draft: null, rejected: false, fresh: true }
      return $.props.input === true
        ? $.set(model).run(caretAtEnd($.props.value))
        : $.set({ ...model, editing: false }).run(HtmlCommand.focus(List, silent, { preventScroll: true }))
    },
    BlurredInput: ($) => {
      const result = confirmed({ ...$.model, pointer: false }, $.props)
      // Text that matches nothing stays, highlighted, until it is corrected.
      const next = $.set(result.rejected === undefined ? { ...result.model, editing: false } : result.model)
      return result.rejected !== undefined
        ? next.emit(ScrollFieldEvents.Rejected({ text: result.rejected }))
        : result.value !== undefined
          ? next.emit(ScrollFieldEvents.Picked({ value: result.value }))
          : next
    },
    ChangedProps: ($, { input, options }) => {
      let model = $.model
      if (options) {
        const home = homeOf($.props)
        model = { ...scrollTo(model, home, 0, true), centred: home }
      } else if (valueAt($.props, model.target) !== $.props.value) {
        const { count, middle } = listOf($.props)
        const at = Math.max(0, $.props.options.indexOf($.props.value))
        // Round a loop, the short way.
        const here = mod(model.target, count)
        const forward = mod(at - here, count)
        const delta = $.props.loop === true && count > 1 ? (forward > count / 2 ? forward - count : forward) : at - here
        const shift = $.props.loop === true ? middle + here - model.target : 0
        model = scrollTo(model, model.target + shift + delta, shift, false)
      }
      if (!input) return $.set(model)
      const next = $.set({
        ...model,
        editing: false,
        draft: null,
        rejected: false,
        fresh: true,
        pointer: $.props.autoFocusByPointer === true
      })
      return $.props.input === true && $.props.autoFocus === true && $.props.disabled !== true
        ? next.run(HtmlCommand.focus(Input, silent))
        : next
    }
  },
  view: (h, model) => {
    const props = h.props
    const options = props.options
    const { count, cycles } = listOf(props)
    const total = count * cycles
    const disabled = props.disabled === true
    const editing = isEditing(props, model)
    const cycle = Math.floor(model.target / Math.max(1, count))
    const message = props.errorText ?? (model.rejected ? (props.invalidText ?? "No matching value") : undefined)
    const messageId = h.id("error")
    const id = (position: number) => h.id("option", position)

    const longest = options.reduce((n, option) => Math.max(n, option.length), 0)
    // The longest values set the width, so it holds still while scrolling.
    const sizer = h.div
      .class("md-scroll-field__sizer")
      .attr("aria-hidden", "true")
      .children(
        options
          .filter((option) => option.length >= longest - (longest > 2 ? 1 : 0))
          .slice(0, 40)
          .map((option, i) => h.span.key(String(i)).children(option))
      )

    const list = h.div
      .ref(List)
      .class("md-scroll-field__list")
      .attrs({
        role: "listbox",
        tabindex: disabled ? "-1" : "0",
        "aria-label": props.label,
        "aria-disabled": disabled ? "true" : undefined,
        "aria-invalid": message === undefined ? undefined : "true",
        "aria-describedby": message === undefined ? undefined : messageId,
        "aria-activedescendant": count === 0 ? undefined : id(model.target)
      })
      .onMount(
        TrackScrollField({
          target: model.target,
          request: model.request,
          shift: model.shift,
          instant: model.instant
        }).pipe(
          Mount.map(({ position, settled, user }) =>
            settled
              ? ScrollFieldMessage.SettledList({ position, user })
              : ScrollFieldMessage.ScrolledList({ position, user })
          )
        )
      )
      .on("focus", ScrollFieldMessage.FocusedList())
      .on("blur", ScrollFieldMessage.BlurredList())
      .on("pointerdown", () => ScrollFieldMessage.PressedList())
      .on(
        "keydown",
        ({ alt, ctrl, key, meta, repeat }) => {
          if (disabled || alt || ctrl || meta || count === 0) return undefined
          if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(key)) {
            return ScrollFieldMessage.PressedListKey({ key })
          }
          if (key === "Enter" || (key === " " && model.typeahead.typed === "")) {
            return repeat ? undefined : ScrollFieldMessage.PressedListKey({ key })
          }
          return key.length === 1 ? ScrollFieldMessage.PressedTypeaheadKey({ key }) : undefined
        },
        { preventDefault: true }
      )
      .children(
        Array.from({ length: total }, (_, position) =>
          h.div
            .key(String(position))
            .id(id(position))
            .class("md-scroll-field__item")
            .attrs({
              role: "option",
              "aria-selected": position === model.target ? "true" : "false",
              // A loop is read once, whichever copy the selection is in.
              "aria-hidden": Math.floor(position / count) === cycle ? undefined : "true",
              "data-selected": position === model.centred ? "" : undefined
            })
            .on("click", () => (disabled ? undefined : ScrollFieldMessage.ClickedOption({ position })))
            .children(valueAt(props, position))
        )
      )

    const neighbor = (delta: -1 | 1) =>
      h.span
        .key(delta < 0 ? "above" : "below")
        .class(
          "md-scroll-field__target",
          delta < 0 ? "md-scroll-field__target--above" : "md-scroll-field__target--below"
        )
        .attr("aria-hidden", "true")
        .on("click", ScrollFieldMessage.ClickedNeighbor({ delta }))

    const input = h.input
      .ref(Input)
      .key("input")
      .class("md-scroll-field__input")
      .attrs({
        type: "text",
        inputmode: inputModeOf(options),
        autocomplete: "off",
        spellcheck: "false",
        autocapitalize: "off",
        enterkeyhint: "done",
        "aria-label": props.label,
        "aria-invalid": message === undefined ? undefined : "true",
        "aria-describedby": message === undefined ? undefined : messageId
      })
      .disabled(disabled)
      .value(model.draft ?? props.value)
      .on("focus", ScrollFieldMessage.FocusedInput())
      .on("blur", ScrollFieldMessage.BlurredInput())
      .on("pointerdown", () => ScrollFieldMessage.PressedInput())
      .on("click", ScrollFieldMessage.ClickedInput())
      .on("input", ({ inputType, value }) => ScrollFieldMessage.TypedInput({ value, inputType }))
      .on(
        "keydown",
        ({ composing, key }) => {
          if (composing) return undefined
          if (key === "Enter") return ScrollFieldMessage.PressedEnter()
          if (key === "Escape")
            return model.draft === null && props.input === true ? undefined : ScrollFieldMessage.PressedEscape()
          return key === "ArrowUp"
            ? ScrollFieldMessage.SteppedInput({ delta: -1 })
            : key === "ArrowDown"
              ? ScrollFieldMessage.SteppedInput({ delta: 1 })
              : undefined
        },
        { preventDefault: true }
      )

    // The specs' caret, drawn over the text field in place of the native one.
    const caret = h.span
      .key("caret")
      .class("md-scroll-field__caret")
      .attr("aria-hidden", "true")
      .onMount(PlaceScrollFieldCaret())

    return h.div
      .class("md-scroll-field")
      .attrs({
        "data-size": props.size ?? "small",
        "data-mode": editing ? "input" : "scroll",
        "data-disabled": disabled ? "" : undefined,
        "data-invalid": message === undefined ? undefined : "",
        "data-pointer": model.pointer ? "" : undefined,
        "data-fill": props.fill === true ? "" : undefined
      })
      .children(
        h.div
          .class("md-scroll-field__box", "md-focus-ring-within")
          .children(
            sizer,
            list,
            !editing && !disabled ? [neighbor(-1), neighbor(1)] : null,
            editing ? [input, caret] : null
          ),
        props.showLabel === true
          ? h.span.key("label").class("md-scroll-field__label").attr("aria-hidden", "true").children(props.label)
          : null,
        message === undefined
          ? null
          : h.span.key("error").id(messageId).class("md-scroll-field__error").attr("role", "alert").children(message)
      )
  }
})

// ---------------------------------------------------------------------------
// ScrollFieldGroup
// ---------------------------------------------------------------------------

/**
 * One field of a group: the props of a `ScrollField` under its own `id`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldSpec = Schema.Struct({ id: Schema.String, ...fieldProps })

/**
 * One field of a `ScrollFieldGroup`, with its `id`.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldSpec = typeof ScrollFieldSpec.Type

/**
 * The props of `ScrollFieldGroup`.
 *
 * - `label`: the group's accessible name.
 * - `mode`: scrolling by default.
 * - `separator`: drawn between fields, such as `":"`.
 * - `toggle`: false leaves out the mode button, for one of the caller's own.
 * - `inputLabel`, `scrollLabel`: the mode button's names.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ScrollFieldGroupProps = Schema.Struct({
  label: Schema.String,
  fields: Schema.Array(ScrollFieldSpec),
  mode: Schema.optional(ScrollFieldMode),
  separator: Schema.optional(Schema.String),
  toggle: Schema.optional(Schema.Boolean),
  inputLabel: Schema.optional(Schema.String),
  scrollLabel: Schema.optional(Schema.String)
})

/**
 * The decoded props of `ScrollFieldGroup`.
 *
 * @category models
 * @since 0.1.0
 */
export type ScrollFieldGroupProps = typeof ScrollFieldGroupProps.Type

/**
 * The internal messages of `ScrollFieldGroup`, relayed from its fields and
 * mode button.
 *
 * @category events
 * @since 0.1.0
 */
export const ScrollFieldGroupMessage = UiSchema.TaggedEnum({
  PickedField: { id: Schema.String, value: Schema.String },
  RejectedField: { id: Schema.String, text: Schema.String },
  FocusedField: { id: Schema.String },
  ClickedToggle: { byPointer: Schema.Boolean }
})

/**
 * One internal message of `ScrollFieldGroup`.
 *
 * @category events
 * @since 0.1.0
 */
export type ScrollFieldGroupMessage = typeof ScrollFieldGroupMessage.Type

/**
 * A field's `Picked` and `Rejected` under its `id`, and `RequestedMode` from
 * the mode button.
 *
 * @category events
 * @since 0.1.0
 */
export const ScrollFieldGroupEvents = UiSchema.TaggedEnum({
  Picked: { id: Schema.String, value: Schema.String },
  Rejected: { id: Schema.String, text: Schema.String },
  RequestedMode: { mode: ScrollFieldMode }
})

/**
 * An event `ScrollFieldGroup` reports to its parent.
 *
 * @category events
 * @since 0.1.0
 */
export type ScrollFieldGroupEvents = typeof ScrollFieldGroupEvents.Type

/**
 * Scroll fields that set one thing together, with the button that swaps them
 * for text fields. The field last used takes focus when typing starts.
 *
 * @category components
 * @since 0.1.0
 */
export const ScrollFieldGroup = Html.component({
  name: "ScrollFieldGroup",
  props: ScrollFieldGroupProps,
  model: Schema.Struct({ focused: Schema.NullOr(Schema.String), byPointer: Schema.Boolean }),
  message: ScrollFieldGroupMessage,
  events: ScrollFieldGroupEvents
}).make({
  init: () => ({ focused: null, byPointer: false }),
  update: {
    PickedField: ($, { id, value }) => $.emit(ScrollFieldGroupEvents.Picked({ id, value })),
    RejectedField: ($, { id, text }) => $.emit(ScrollFieldGroupEvents.Rejected({ id, text })),
    FocusedField: ($, { id }) => $.evolve({ focused: id }),
    ClickedToggle: ($, { byPointer }) =>
      $.set({ ...$.model, byPointer }).emit(
        ScrollFieldGroupEvents.RequestedMode({ mode: $.props.mode === "input" ? "scroll" : "input" })
      )
  },
  view: (h, model) => {
    const props = h.props
    const input = props.mode === "input"
    const first = props.fields.find((field) => field.disabled !== true)?.id
    const fields = props.fields.flatMap((spec, i) => {
      const { id, ...field } = spec
      const view = h.div
        .key(id)
        .class("md-scroll-field-group__field")
        .attr("data-fill", field.fill === true ? "" : undefined)
        .children(
          ScrollField(h, {
            key: id,
            props: { ...field, input, autoFocus: id === (model.focused ?? first), autoFocusByPointer: model.byPointer },
            onEmit: {
              Picked: ({ value }) => ScrollFieldGroupMessage.PickedField({ id, value }),
              Rejected: ({ text }) => ScrollFieldGroupMessage.RejectedField({ id, text }),
              Focused: () => ScrollFieldGroupMessage.FocusedField({ id })
            }
          })
        )
      return props.separator === undefined || i === 0
        ? [view]
        : [
            h.span
              .key(`${id}-separator`)
              .class("md-scroll-field-group__separator")
              .attr("aria-hidden", "true")
              .children(props.separator),
            view
          ]
    })
    return h.div
      .class("md-scroll-field-group")
      .attrs({ role: "group", "aria-label": props.label })
      .children(
        fields,
        props.toggle === false
          ? null
          : h.div
              .key("toggle")
              .class("md-scroll-field-group__toggle")
              .children(
                IconButton(h, {
                  icon: input ? "swipe_vertical" : "keyboard",
                  ariaLabel: input
                    ? (props.scrollLabel ?? "Switch to scrolling")
                    : (props.inputLabel ?? "Switch to text input")
                }).on("click", ({ pointerType }) =>
                  ScrollFieldGroupMessage.ClickedToggle({ byPointer: pointerType !== "" })
                )
              )
      )
  }
})
