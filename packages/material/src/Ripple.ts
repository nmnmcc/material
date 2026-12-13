/**
 * Ripple: the state layer, pressed ripple and touch target of every control.
 *
 * @see https://m3.material.io/foundations/interaction/states/state-layers
 *
 * **Anatomy** A `span.md-ripple`, the control's first child or inside the part
 * that shows the state layer (a switch's handle). CSS draws hover and focus on
 * its `::before`, the ripple on its `::after`.
 *
 * **Behaviour** A visual effect outside the Model: a mount follows the pointer
 * events of the closest `.md-interactive` element and measures the
 * `.md-ripple` itself. A mouse or pen press grows from the pointer at once; a
 * touch waits 150ms so a scroll shows nothing; a click without a press
 * (keyboard) grows from the centre. A ripple shows for at least 225ms.
 * `--md-ripple-color` tints both layers, `--md-ripple-pressed-color` only the
 * ripple.
 *
 * **Accessibility** Hidden from assistive technology.
 *
 * **Deviations** The spec gives no ripple geometry or timing; they are
 * material-web's.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { Ripple } from "@nmnmcc/material/Ripple"
 *
 * // A custom control: `md-interactive` and the ripple as its first child.
 * export const Tile = Html.component({ name: "Tile", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) => h.button.class("tile", "md-interactive").attr("type", "button").children(Ripple(h), "Photos")
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Duration, Effect, Ref, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

const PRESS_GROW_MS = 450
const MINIMUM_PRESS_MS = 225
const INITIAL_ORIGIN_SCALE = 0.2
const PADDING = 10
const SOFT_EDGE_MINIMUM_SIZE = 75
const SOFT_EDGE_CONTAINER_RATIO = 0.35
const TOUCH_DELAY_MS = 150
const EASING = "cubic-bezier(0.2, 0, 0, 1)"

type Phase =
  /** No press. */
  | "inactive"
  /** A touch is down, waiting to tell a tap from a scroll. */
  | "touchDelay"
  /** A touch is held and its ripple is showing. */
  | "holding"
  /** The pointer is up and the click it causes is awaited. */
  | "waitingForClick"

interface State {
  readonly phase: Phase
  readonly start: PointerEvent | undefined
  readonly animation: Animation | undefined
}

type DomEvent =
  | { readonly _tag: "pointerdown"; readonly event: PointerEvent }
  | { readonly _tag: "pointerup"; readonly event: PointerEvent }
  | { readonly _tag: "pointercancel"; readonly event: PointerEvent }
  | { readonly _tag: "pointerleave"; readonly event: PointerEvent }
  | { readonly _tag: "click"; readonly event: MouseEvent }
  | { readonly _tag: "contextmenu"; readonly event: MouseEvent }

const isDisabled = (control: Element) => control.matches(":disabled, [aria-disabled='true']")

/** The ripple's geometry for a state layer of this size. */
const geometry = (rect: DOMRect) => {
  const maxDim = Math.max(rect.width, rect.height)
  const softEdgeSize = Math.max(SOFT_EDGE_CONTAINER_RATIO * maxDim, SOFT_EDGE_MINIMUM_SIZE)
  const initialSize = Math.max(Math.floor(maxDim * INITIAL_ORIGIN_SCALE), 1)
  const maxRadius = Math.hypot(rect.width, rect.height) + PADDING
  return { initialSize, scale: (maxRadius + softEdgeSize) / initialSize }
}

/**
 * Grows the ripple from `event`'s position, or from the centre when there is
 * no pointer, and returns the animation.
 */
const grow = (node: HTMLElement, event: PointerEvent | undefined) =>
  Effect.sync(() => {
    const rect = node.getBoundingClientRect()
    const { initialSize, scale } = geometry(rect)
    const centre = { x: (rect.width - initialSize) / 2, y: (rect.height - initialSize) / 2 }
    const start =
      event === undefined
        ? centre
        : { x: event.clientX - rect.left - initialSize / 2, y: event.clientY - rect.top - initialSize / 2 }
    node.style.setProperty("--md-ripple-size", `${initialSize}px`)
    node.setAttribute("data-pressed", "")
    return node.animate(
      {
        transform: [
          `translate(${start.x}px, ${start.y}px) scale(1)`,
          `translate(${centre.x}px, ${centre.y}px) scale(${scale})`
        ]
      },
      { pseudoElement: "::after", duration: PRESS_GROW_MS, easing: EASING, fill: "forwards" }
    )
  })

const fork = <A, E>(effect: Effect.Effect<A, E>) => Effect.asVoid(Effect.forkScoped(effect))

/**
 * Attaches the ripple to the control around the element it is mounted on.
 *
 * Draw it with `Ripple(h)`, which places the element and the mount.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AttachRipple = Mount.make("AttachRipple", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const control = node.closest<HTMLElement>(".md-interactive") ?? node.parentElement
    if (control === null) return Component.noop
    const state = yield* Ref.make<State>({ phase: "inactive", start: undefined, animation: undefined })

    const startPress = Effect.fnUntraced(function* (event: PointerEvent | undefined) {
      const previous = (yield* Ref.get(state)).animation
      previous?.cancel()
      const animation = yield* grow(node, event)
      yield* Ref.update(state, (s) => ({ ...s, animation }))
    })

    // Lets the ripple show for at least the minimum press, then fades it,
    // unless another press took over meanwhile.
    const endPress = Effect.fnUntraced(function* () {
      const { animation } = yield* Ref.get(state)
      yield* Ref.update(state, (s) => ({ ...s, phase: "inactive" as const, start: undefined }))
      if (animation === undefined) return
      const elapsed = Number(animation.currentTime ?? 0)
      if (elapsed < MINIMUM_PRESS_MS) yield* Effect.sleep(Duration.millis(MINIMUM_PRESS_MS - elapsed))
      if ((yield* Ref.get(state)).animation !== animation) return
      node.removeAttribute("data-pressed")
    })

    const isSamePointer = (s: State, event: PointerEvent) =>
      event.isPrimary && (s.start === undefined || s.start.pointerId === event.pointerId)

    const handle = Effect.fnUntraced(function* (dom: DomEvent) {
      const s = yield* Ref.get(state)
      switch (dom._tag) {
        case "pointerdown": {
          const { event } = dom
          if (!event.isPrimary || isDisabled(control)) return
          if (event.pointerType === "mouse" && event.button !== 0) return
          if (event.pointerType !== "touch") {
            yield* Ref.update(state, (current) => ({ ...current, phase: "waitingForClick" as const, start: event }))
            return yield* startPress(event)
          }
          yield* Ref.update(state, (current) => ({ ...current, phase: "touchDelay" as const, start: event }))
          return yield* fork(
            Effect.gen(function* () {
              yield* Effect.sleep(Duration.millis(TOUCH_DELAY_MS))
              if ((yield* Ref.get(state)).phase !== "touchDelay") return
              yield* Ref.update(state, (current) => ({ ...current, phase: "holding" as const }))
              yield* startPress(event)
            })
          )
        }
        case "pointerup": {
          if (!isSamePointer(s, dom.event)) return
          if (s.phase === "holding") {
            return yield* Ref.update(state, (current) => ({ ...current, phase: "waitingForClick" as const }))
          }
          if (s.phase === "touchDelay") {
            yield* Ref.update(state, (current) => ({ ...current, phase: "waitingForClick" as const }))
            return yield* startPress(s.start)
          }
          return
        }
        case "pointercancel": {
          if (!isSamePointer(s, dom.event)) return
          return yield* fork(endPress())
        }
        case "pointerleave": {
          // A touch "leaves" whenever it lifts; a touch that turns into a
          // scroll is cancelled instead.
          if (dom.event.pointerType === "touch") return
          if (!isSamePointer(s, dom.event) || s.phase === "inactive") return
          return yield* fork(endPress())
        }
        case "click": {
          if (s.phase === "waitingForClick") return yield* fork(endPress())
          if (s.phase === "inactive" && !isDisabled(control)) {
            yield* startPress(undefined)
            return yield* fork(endPress())
          }
          return
        }
        case "contextmenu":
          return yield* fork(endPress())
      }
    })

    const pointer = (tag: "pointerdown" | "pointerup" | "pointercancel" | "pointerleave") =>
      Stream.fromEventListener<PointerEvent>(control, tag, { passive: true }).pipe(
        Stream.map((event): DomEvent => ({ _tag: tag, event }))
      )
    const mouse = (tag: "click" | "contextmenu") =>
      Stream.fromEventListener<MouseEvent>(control, tag, { passive: true }).pipe(
        Stream.map((event): DomEvent => ({ _tag: tag, event }))
      )

    yield* Stream.mergeAll(
      [
        pointer("pointerdown"),
        pointer("pointerup"),
        pointer("pointercancel"),
        pointer("pointerleave"),
        mouse("click"),
        mouse("contextmenu")
      ],
      { concurrency: "unbounded" }
    ).pipe(Stream.runForEach(handle), Effect.forkScoped)
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        node.removeAttribute("data-pressed")
      })
    )
    return Component.noop
  })
)

/**
 * The state layer and ripple of an interactive element: draw it as the
 * element's first child. The element needs the `md-interactive` class.
 *
 * @category components
 * @since 0.1.0
 */
export const Ripple = <M>(h: Html.H<M>) => h.span.class("md-ripple").attr("aria-hidden", "true").onMount(AttachRipple())

/**
 * The invisible 48 × 48 touch target around a smaller control.
 *
 * @category components
 * @since 0.1.0
 */
export const TouchTarget = <M>(h: Html.H<M>) => h.span.class("md-touch-target").attr("aria-hidden", "true")
