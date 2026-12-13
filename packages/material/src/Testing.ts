/**
 * Testing: Scene helpers for views that draw Material components.
 *
 * Every interactive component mounts a ripple, which a Scene counts as work in
 * flight until a step acknowledges it.
 *
 * @example
 * ```ts
 * import { Effect, Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
 * import { Button } from "@nmnmcc/material/Button"
 * import { acknowledgeRipples } from "@nmnmcc/material/Testing"
 *
 * const Actions = Html.component({ name: "Actions", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) => h.div(Button(h, { label: "Save" }), Button(h, { label: "Share" }))
 * })
 *
 * Effect.gen(function* () {
 *   const scene = acknowledgeRipples(yield* HtmlScene.make(Actions, {}), 2)
 *   scene.expect(HtmlLocator.role("button", { name: "Save" })).toHaveAttribute("type", "button")
 * }).pipe(Effect.scoped, Effect.runPromise)
 * ```
 *
 * @since 0.1.0
 */
import type { Mount } from "effect/ui"
import { Locator } from "effect/ui/testing"
import { AttachRipple } from "./Ripple.ts"

const isRipple = (node: Locator.Node) => node.attrs?.["class"]?.split(" ").includes("md-ripple") === true

/**
 * The `index`th ripple in document order.
 *
 * @category utils
 * @since 0.1.0
 */
export const rippleAt = (index: number): Locator.Locator =>
  Locator.make(`ripple #${index}`, (root) => {
    const ripple = Locator.elements(root).filter(isRipple)[index]
    return ripple === undefined ? [] : [ripple]
  })

/**
 * The ripples inside the elements `container` matches.
 *
 * @category utils
 * @since 0.1.0
 */
export const rippleIn = (container: Locator.Locator): Locator.Locator =>
  Locator.className("md-ripple").pipe(Locator.inside(container))

/**
 * Acknowledges the first `count` ripple mounts of a Scene as running.
 *
 * @category utils
 * @since 0.1.0
 */
export const acknowledgeRipples = <S extends { expectMount(locator: Locator.Locator, mount: Mount.Any): S }>(
  scene: S,
  count: number
): S => {
  let s = scene
  for (let i = 0; i < count; i++) s = s.expectMount(rippleAt(i), AttachRipple())
  return s
}
