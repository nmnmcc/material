// The text field's markup around a control, shared by TextField and by the
// fields other components draw with a kit control of their own, such as the
// date picker's date inputs. One frame, one stylesheet (text-field.css): a
// field looks and moves alike wherever it is.
// https://m3.material.io/components/text-fields/specs
import { Effect } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Field } from "effect/ui/kit"

type Builder<M> = ReturnType<Html.H<M>["div"]["class"]>
type Child<M, R> = View.Children<M, R>[number]

/** The kit `Field` parts a frame draws with. */
export type FrameField = Parameters<Parameters<typeof Field>[1]["view"]>[0]

export interface TextFieldFrameOptions<M, R> {
  readonly style: "filled" | "outlined"
  /** The label's content, built afresh for each of its two copies; none for a field named by `aria-label`. */
  readonly label?: (() => ReadonlyArray<Child<M, R>>) | undefined
  /** Modifier classes for the root, as `md-text-field--<name>`, and any other classes. */
  readonly classes?: ReadonlyArray<string | false | undefined>
  /** Wraps the root before the field's `root` part, such as with `field.focusWithin`. */
  readonly wrapRoot?: ((root: Builder<M>) => Builder<M>) | undefined
  /** A `.md-text-field__leading` slot. */
  readonly leading?: Child<M, R> | undefined
  /** The body's children: the control, with any affixes around it. */
  readonly body: ReadonlyArray<Child<M, R>>
  /** A `.md-text-field__trailing` slot. */
  readonly trailing?: Child<M, R> | undefined
  /** The `.md-text-field__supporting` row, if any: see `textFieldSupporting`. */
  readonly supporting?: Child<M, R> | undefined
  /** An id for the container, for a popup anchored to the field. */
  readonly containerId?: string | undefined
  /** More children of the root after the supporting row, such as a popup's positioner. */
  readonly after?: ReadonlyArray<Child<M, R>> | undefined
}

// Reports the notch's layout width (the floating label and 4dp each side) to
// the container as `--_notch-width`, the length the outline's clip-path cuts
// from its top edge. Measurement only. The layout width is fractional and
// ignores an ancestor's transform, unlike a bounding box.
export const NotchWidth = Mount.make("NotchWidth", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const container = node.parentElement
    const view = node.ownerDocument.defaultView
    if (container === null || view === null) return Component.noop
    const report = (width: number) => container.style.setProperty("--_notch-width", `${width}px`)
    report(Number.parseFloat(view.getComputedStyle(node).inlineSize) || 0)
    const observer = new view.ResizeObserver((entries) => {
      const size = entries.at(-1)?.borderBoxSize[0]
      if (size !== undefined) report(size.inlineSize)
    })
    observer.observe(node)
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        observer.disconnect()
        container.style.removeProperty("--_notch-width")
      })
    )
    return Component.noop
  })
)

/**
 * Draws a text field around `options.body`'s control: the root with the
 * kit field's state attributes; the container with its outline, whose notch
 * holds the floated label beside it, or its active indicator; the label at
 * rest; the slots; and the supporting row.
 */
export const textFieldFrame = <M, R = never>(h: Html.H<M>, field: FrameField, options: TextFieldFrameOptions<M, R>) => {
  const label = options.label
  const outlined = options.style === "outlined"
  // Beside the outline, never in it: the outline's clip-path would cut it.
  const floatingLabel =
    label === undefined
      ? null
      : h.span
          .class("md-text-field__floating-label")
          .attr("aria-hidden", "true")
          .children(...label())
  const root = h.div.class(
    "md-text-field",
    `md-text-field--${options.style}`,
    label === undefined && "md-text-field--no-label",
    options.leading !== undefined && "md-text-field--with-leading",
    options.trailing !== undefined && "md-text-field--with-trailing",
    ...(options.classes ?? [])
  )
  return field.root(options.wrapRoot === undefined ? root : options.wrapRoot(root)).children(
    h.div
      .class("md-text-field__container")
      .attr("id", options.containerId)
      .children(
        outlined
          ? h.span.class("md-text-field__outline").attr("aria-hidden", "true")
          : h.span.class("md-text-field__active-indicator").attr("aria-hidden", "true"),
        outlined && floatingLabel !== null
          ? h.span
              .class("md-text-field__notch")
              .attr("aria-hidden", "true")
              .onMount(NotchWidth())
              .children(floatingLabel)
          : null,
        outlined ? null : floatingLabel,
        label === undefined
          ? null
          : field
              .label(h.label.class("md-text-field__label"))
              .children(h.span.class("md-text-field__label-text").children(...label())),
        options.leading ?? null,
        h.div.class("md-text-field__body").children(...options.body),
        options.trailing ?? null
      ),
    options.supporting ?? null,
    ...(options.after ?? [])
  )
}

/**
 * The supporting row: the error while there is one, otherwise the supporting
 * text, each the kit field's part so the control points at it; then the
 * counter, if any.
 */
export const textFieldSupporting = <M, R = never>(
  h: Html.H<M>,
  field: FrameField,
  options: {
    readonly text?: string | undefined
    readonly error?: string | undefined
    readonly counter?: Child<M, R> | undefined
  }
) =>
  h.div
    .class("md-text-field__supporting")
    .children(
      options.error !== undefined
        ? field.error(h.div.class("md-text-field__supporting-text"))?.children(options.error)
        : options.text !== undefined
          ? field.description(h.div.class("md-text-field__supporting-text")).children(options.text)
          : null,
      options.counter ?? null
    )
