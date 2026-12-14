/**
 * Supporting pane scaffold: the main content and a pane of content that only
 * means something beside it, below the main pane in narrow windows and
 * beside it in wide ones, with an optional third pane.
 *
 * @see https://m3.material.io/foundations/layout/canonical-examples/supporting-pane
 * @see https://m3.material.io/foundations/layout/scaffold
 *
 * **Anatomy** Inside the window margins, the main pane, the drag handle (with
 * `resizable`), the supporting pane, an `aside` named by `supportingLabel`,
 * and the `extra` pane.
 *
 * **Behaviour** As the supporting pane page asks:
 *
 * | Breakpoint        | Supporting pane                                       |
 * | ----------------- | ----------------------------------------------------- |
 * | Compact or medium | Below the main pane, flexible                         |
 * | Expanded          | Leading or trailing, fixed at 360dp                   |
 * | Large             | Leading or trailing, fixed at 412dp                   |
 * | Extra-large       | As large, and the extra pane as a standard side sheet |
 *
 * Margins are 16dp in compact windows and 24dp from medium up, with a 24dp
 * spacer. Stacked, the two scroll together. Where the window takes two panes
 * down (Compose's `calculatePaneScaffoldDirective`: the tabletop posture, or
 * one pane across in a window of expanded height), the supporting pane is
 * reflowed below the main one as Compose's `AdaptStrategy.Reflow` does: each
 * scrolls on its own, the supporting pane 420dp tall or half the height; in
 * the tabletop posture they meet at the hinge, the main pane above it, as
 * Compose's `Posture` suggests for that posture. Side by side, each scrolls
 * on its own, and on a foldable in book posture they meet at the hinge.
 *
 * The extra pane (`extra`, shown while `extraOpen`) follows Compose's
 * `SupportingPaneScaffold`: in extra-large windows it is the third pane, "a
 * standard side sheet" (scaffold page); with room for two panes it takes the
 * supporting pane's place beside the main one; with room for one it is the
 * only pane, and the system's back or a close request closes it (see
 * `ListDetailPaneScaffold`).
 *
 * With `resizable`, the drag handle between the panes side by side resizes
 * them, collapses either and snaps to `anchors` (see `PaneExpansion`). The
 * resizing is temporary, as the site asks of supporting pane layouts: the
 * panes return to their default widths once the supporting pane is no longer
 * beside the main one, and when the scaffold is drawn again.
 *
 * **Accessibility** The DOM order is the visual order at every breakpoint: a
 * leading supporting pane comes first only while it is beside the main one.
 * When the extra pane opens or closes, focus moves to it or back to the main
 * pane.
 *
 * **Deviations** The site gives 360dp for expanded windows only; large and up
 * take the 412dp of every fixed pane there (breakpoints page). The site keeps
 * the supporting pane below the main one in compact and medium windows, where
 * Compose's directive hides it unless the window takes two panes down; the
 * site is followed. Compose gives the third pane from large windows; the site
 * gives it to extra-large ones and is followed.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { Html } from "effect/ui/html"
 * import { SupportingPaneScaffold } from "@nmnmcc/material/adaptive/SupportingPaneScaffold"
 *
 * export const Video = Html.component({ name: "Video", model: Schema.Null, message: Schema.Never }).make({
 *   init: () => null,
 *   update: ($) => $.model,
 *   view: (h) =>
 *     SupportingPaneScaffold(h, {
 *       main: [h.h1("Sunrise over the bay"), h.p("A time-lapse from the pier.")],
 *       supporting: [h.h2("Up next"), h.p("Low tide")],
 *       supportingLabel: "Up next",
 *       resizable: true
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import { Schema } from "effect"
import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { SideSheet } from "../../../components/SideSheet/SideSheet.ts"
import type { TopAppBarAction } from "../../../components/TopAppBar/TopAppBar.ts"
import {
  Breakpoint,
  compactWindow,
  HeightBreakpoint,
  HingePolicy,
  onBreakpoint,
  onHeightBreakpoint,
  type PaneScaffoldDirective,
  paneScaffoldDirective,
  ReadWindow,
  WindowInfo,
  windowMargin
} from "../../Breakpoint.ts"
import { HandleBack } from "../../internal/backHandler.ts"
import {
  anchorCss,
  anchorWidth,
  defaultAnchors,
  dragHandleAttrs,
  PaneDragReport,
  PaneExpansionAnchor,
  settleAnchor,
  stepAnchor,
  stepOfKey,
  TrackPaneDrag
} from "../../PaneExpansion.ts"

/**
 * The side the supporting pane takes beside the main pane.
 *
 * @category schemas
 * @since 0.4.0
 */
export const SupportingPaneSide = Schema.Literals(["start", "end"])

/**
 * Leading (`start`) or trailing (`end`).
 *
 * @category models
 * @since 0.4.0
 */
export type SupportingPaneSide = typeof SupportingPaneSide.Type

/**
 * What the extra closure gets: the breakpoint, whether it is drawn in a side
 * sheet (the third pane, whose header has the headline and close button), and
 * the back action for its own top app bar while it replaces another pane.
 *
 * @category models
 * @since 0.4.0
 */
export interface SupportingExtraPane<M> {
  readonly breakpoint: Breakpoint
  readonly sheet: boolean
  readonly back: TopAppBarAction<M> | undefined
}

/**
 * What a supporting pane scaffold takes.
 *
 * - `supportingLabel`: names the supporting pane's `aside`.
 * - `side`: `"end"` by default.
 * - `extra`, `extraOpen`, `onCloseExtra`, `extraLabel`: the third pane, as in
 *   `ListDetailPaneScaffold`.
 * - `resizable`: draw the drag handle; `anchors` the widths it snaps to.
 * - `hingePolicy`: which hinges the panes keep clear of.
 *
 * @category models
 * @since 0.4.0
 */
export interface SupportingPaneScaffoldOptions<M, R = never> {
  readonly key?: string | undefined
  readonly main: View.Children<M, R>
  readonly supporting: View.Children<M, R>
  readonly supportingLabel?: string | undefined
  readonly side?: SupportingPaneSide | undefined
  readonly extra?: ((pane: SupportingExtraPane<M>) => View.Children<M, R>) | undefined
  readonly extraOpen?: boolean | undefined
  readonly extraLabel?: string | undefined
  readonly onCloseExtra?: M | undefined
  readonly backLabel?: string | undefined
  readonly resizable?: boolean | undefined
  readonly anchors?: ReadonlyArray<PaneExpansionAnchor> | undefined
  readonly handleLabel?: string | undefined
  readonly hingePolicy?: HingePolicy | undefined
}

/**
 * How the panes are arranged: side by side (`row`), the supporting pane below
 * the main one with one scroll (`stack`), or reflowed below it in a partition
 * of its own (`partitions`).
 *
 * @category schemas
 * @since 0.4.0
 */
export const SupportingArrangement = Schema.Literals(["row", "stack", "partitions"])

/**
 * An arrangement of the supporting pane layout.
 *
 * @category models
 * @since 0.4.0
 */
export type SupportingArrangement = typeof SupportingArrangement.Type

/**
 * Which panes show and how they are arranged.
 *
 * @category models
 * @since 0.4.0
 */
export interface SupportingLayout {
  readonly partitions: 1 | 2 | 3
  readonly arrangement: SupportingArrangement
  readonly main: boolean
  readonly supporting: boolean
  readonly extra: boolean
}

/**
 * The panes that show, as Compose's `calculateThreePaneScaffoldValue` gives
 * them for the supporting pane order, with the supporting pane below the main
 * one where a single pane fits across, as the site asks.
 *
 * @category utils
 * @since 0.4.0
 */
export const supportingLayout = (directive: PaneScaffoldDirective, extraOpen: boolean): SupportingLayout => {
  const partitions = directive.maxHorizontalPartitions
  if (partitions === 3) return { partitions, arrangement: "row", main: true, supporting: true, extra: extraOpen }
  if (partitions === 2) return { partitions, arrangement: "row", main: true, supporting: !extraOpen, extra: extraOpen }
  return extraOpen
    ? { partitions, arrangement: "stack", main: false, supporting: false, extra: true }
    : {
        partitions,
        arrangement: directive.maxVerticalPartitions === 2 ? "partitions" : "stack",
        main: true,
        supporting: true,
        extra: false
      }
}

/**
 * What the panes component takes.
 *
 * @category schemas
 * @since 0.4.0
 */
export const SupportingPanesProps = Schema.Struct({
  side: SupportingPaneSide,
  extraOpen: Schema.optional(Schema.Boolean),
  resizable: Schema.optional(Schema.Boolean),
  anchors: Schema.optional(Schema.Array(PaneExpansionAnchor)),
  hingePolicy: Schema.optional(HingePolicy)
})

/**
 * The props of `SupportingPanes`.
 *
 * @category models
 * @since 0.4.0
 */
export type SupportingPanesProps = typeof SupportingPanesProps.Type

/**
 * What the panes own: the window, and the temporary anchor of the drag
 * handle with what it measured.
 *
 * @category schemas
 * @since 0.4.0
 */
export const SupportingPanesModel = Schema.Struct({
  window: WindowInfo,
  expansion: Schema.NullOr(PaneExpansionAnchor),
  available: Schema.Finite,
  rtl: Schema.Boolean,
  revision: Schema.Finite
})

/**
 * The state of `SupportingPanes`.
 *
 * @category models
 * @since 0.4.0
 */
export type SupportingPanesModel = typeof SupportingPanesModel.Type

/**
 * What the panes hear.
 *
 * @category events
 * @since 0.4.0
 */
export const SupportingPanesMessage = UiSchema.TaggedEnum({
  ChangedBreakpoint: { breakpoint: Breakpoint },
  ChangedHeight: { height: HeightBreakpoint },
  ReadWindow: { window: WindowInfo },
  ToggledExtra: { open: Schema.Boolean },
  ReportedDrag: { report: PaneDragReport },
  PressedHandleKey: { key: Schema.String },
  WentBack: {}
})

/**
 * One message of `SupportingPanes`.
 *
 * @category events
 * @since 0.4.0
 */
export type SupportingPanesMessage = typeof SupportingPanesMessage.Type

/**
 * `RequestedCloseExtra`: the system's back left the extra pane.
 *
 * @category events
 * @since 0.4.0
 */
export const SupportingPanesEvents = UiSchema.TaggedEnum({
  RequestedCloseExtra: {}
})

/**
 * An event of `SupportingPanes`.
 *
 * @category events
 * @since 0.4.0
 */
export type SupportingPanesEvents = typeof SupportingPanesEvents.Type

const MainPaneRef = Html.ref("SupportingPaneScaffold.main", "div")
const ExtraPaneRef = Html.ref("SupportingPaneScaffold.extra", "div")

// Focus that finds no pane changes nothing, so its result is dropped.
const silent = () => Component.noop

const SPACER = 24

const directiveOf = (window: WindowInfo, props: SupportingPanesProps) =>
  paneScaffoldDirective(window, { hingePolicy: props.hingePolicy })

const layoutOf = (window: WindowInfo, props: SupportingPanesProps) =>
  supportingLayout(directiveOf(window, props), props.extraOpen === true)

// The drag handle shows between main and supporting panes side by side.
const resizing = (layout: SupportingLayout, props: SupportingPanesProps) =>
  props.resizable === true && layout.arrangement === "row" && layout.main && layout.supporting

const anchorsOf = (props: SupportingPanesProps) =>
  props.anchors ?? defaultAnchors(props.side === "start" ? "first" : "second")

// Where the boundary rests before any drag: the fixed supporting pane's
// width from the start or from the end.
const restingAnchor = (model: SupportingPanesModel, props: SupportingPanesProps): PaneExpansionAnchor => {
  if (model.expansion !== null) return model.expansion
  const offset = paneScaffoldDirective(model.window).defaultPanePreferredWidth
  return props.side === "start"
    ? PaneExpansionAnchor.cases.FromStart.make({ offset })
    : PaneExpansionAnchor.cases.FromEnd.make({ offset })
}

// The first pane's width now, in dp.
const firstWidth = (model: SupportingPanesModel, props: SupportingPanesProps) =>
  anchorWidth(restingAnchor(model, props), model.available)

// The resizing is temporary: it lasts while the panes stay side by side.
const kept = (model: SupportingPanesModel, props: SupportingPanesProps, window: WindowInfo) =>
  resizing(layoutOf(window, props), props) ? model.expansion : null

/**
 * The headless panes under `SupportingPaneScaffold`: they follow the window,
 * arrange the panes, handle the drag handle and the system's back, and give
 * the `root`, `main`, `handle`, `supporting` and `extra` parts.
 *
 * @category components
 * @since 0.4.0
 */
export const SupportingPanes = Html.component({
  name: "SupportingPanes",
  props: SupportingPanesProps,
  model: SupportingPanesModel,
  message: SupportingPanesMessage,
  events: SupportingPanesEvents
}).make({
  init: (): SupportingPanesModel => ({ window: compactWindow, expansion: null, available: 0, rtl: false, revision: 0 }),
  update: {
    ChangedBreakpoint: ($, { breakpoint }) => {
      const window = { ...$.model.window, breakpoint }
      return $.evolve({ window, expansion: kept($.model, $.props, window) })
    },
    ChangedHeight: ($, { height }) => {
      const window = { ...$.model.window, height }
      return $.evolve({ window, expansion: kept($.model, $.props, window) })
    },
    ReadWindow: ($, { window }) => $.evolve({ window, expansion: kept($.model, $.props, window) }),
    ToggledExtra: ($, { open }) =>
      $.evolve({ expansion: kept($.model, $.props, $.model.window) }).run(
        HtmlCommand.focus(open ? ExtraPaneRef : MainPaneRef, silent)
      ),
    ReportedDrag: ($, { report }) => {
      switch (report._tag) {
        case "Measured":
          return $.evolve({ available: report.available, rtl: report.rtl })
        case "Tapped":
          return $.evolve({
            expansion:
              stepAnchor(anchorsOf($.props), $.model.available, firstWidth($.model, $.props), "next") ??
              $.model.expansion,
            revision: $.model.revision + 1
          })
        case "Released":
          return $.evolve({
            expansion:
              settleAnchor(anchorsOf($.props), $.model.available, report.width, report.velocity) ?? $.model.expansion,
            revision: $.model.revision + 1
          })
      }
    },
    PressedHandleKey: ($, { key }) => {
      const step = stepOfKey(key, $.model.rtl)
      if (step === undefined) return $.model
      return $.evolve({
        expansion:
          stepAnchor(anchorsOf($.props), $.model.available, firstWidth($.model, $.props), step) ?? $.model.expansion,
        revision: $.model.revision + 1
      })
    },
    WentBack: ($) => {
      const layout = layoutOf($.model.window, $.props)
      return layout.extra && layout.partitions < 3 ? $.emit(SupportingPanesEvents.RequestedCloseExtra()) : $.model
    }
  },
  onPropsChange: (props, previous) =>
    (props.extraOpen === true) === (previous.extraOpen === true)
      ? undefined
      : SupportingPanesMessage.ToggledExtra({ open: props.extraOpen === true }),
  subscriptions: () => [
    ...onBreakpoint((breakpoint) => SupportingPanesMessage.ChangedBreakpoint({ breakpoint })),
    ...onHeightBreakpoint((height) => SupportingPanesMessage.ChangedHeight({ height }))
  ],
  parts: (p, model) => {
    const props = p.props
    const directive = directiveOf(model.window, props)
    const layout = supportingLayout(directive, props.extraOpen === true)
    const handle = resizing(layout, props)
    const across = [layout.main, layout.supporting, layout.extra].filter(Boolean).length
    // A vertical hinge between two panes side by side sets their boundary,
    // unless a drag has; a horizontal one sets the reflowed panes'.
    const vertical =
      layout.arrangement === "row" && across === 2 && model.expansion === null ? directive.excludedBounds[0] : undefined
    const horizontal =
      layout.arrangement === "partitions"
        ? model.window.posture.hinges.find((hinge) => !hinge.vertical && hinge.separating)
        : undefined
    const expansion = handle ? model.expansion : null
    const width = expansion === null ? undefined : anchorWidth(expansion, model.available)
    const collapsed =
      width === undefined || model.available <= 0
        ? undefined
        : width <= 0
          ? "first"
          : width >= model.available
            ? "second"
            : undefined
    const firstCss =
      vertical !== undefined
        ? `calc(${vertical.offset}px - var(--_margin))`
        : collapsed === "second"
          ? "100%"
          : expansion === null
            ? undefined
            : anchorCss(expansion, SPACER)
    return {
      breakpoint: model.window.breakpoint,
      layout,
      leading: props.side === "start" && layout.arrangement === "row",
      resizing: handle,
      sheet: layout.partitions === 3,
      root: p.part("div", (b) =>
        b
          .onMount(ReadWindow().pipe(Mount.map((window) => SupportingPanesMessage.ReadWindow({ window }))))
          .class("md-supporting-pane-scaffold")
          .attrs({
            "data-side": props.side,
            "data-arrangement": layout.arrangement,
            "data-panes": String(across),
            "data-sized": firstCss === undefined ? undefined : "",
            "data-collapsed": collapsed,
            "data-hinge": horizontal === undefined ? undefined : ""
          })
          .style({
            "--_first-width": firstCss,
            "--_spacer": vertical === undefined ? undefined : `${Math.max(vertical.thickness, SPACER)}px`,
            "--_main-height": horizontal === undefined ? undefined : `${horizontal.offset}px`,
            "--_row-spacer": horizontal === undefined ? undefined : `${Math.max(horizontal.thickness, SPACER)}px`
          })
      ),
      main: p.part("div", (b) =>
        b
          .ref(MainPaneRef)
          .class("md-supporting-pane-scaffold__pane", "md-supporting-pane-scaffold__main")
          .attrs({ tabindex: "-1", "data-shown": layout.main ? "" : undefined })
      ),
      handle: p.part("div", (b, label: string | undefined) =>
        b
          .class("md-pane-drag-handle")
          .attrs(
            dragHandleAttrs({
              width:
                vertical === undefined
                  ? firstWidth(model, props)
                  : vertical.offset - windowMargin(model.window.breakpoint),
              available: model.available,
              anchor: vertical === undefined ? restingAnchor(model, props) : null,
              label
            })
          )
          .onMount(
            TrackPaneDrag({ revision: model.revision }).pipe(
              Mount.map((report) => SupportingPanesMessage.ReportedDrag({ report }))
            )
          )
          .on(
            "keydown",
            ({ key }) =>
              stepOfKey(key, model.rtl) === undefined ? undefined : SupportingPanesMessage.PressedHandleKey({ key }),
            { preventDefault: true }
          )
      ),
      supporting: p.part("aside", (b, label: string | undefined) =>
        b
          .class("md-supporting-pane-scaffold__pane", "md-supporting-pane-scaffold__supporting")
          .attrs({ "aria-label": label, "data-shown": layout.supporting ? "" : undefined })
      ),
      extra: p.part("div", (b, label: string | undefined) =>
        b
          .ref(ExtraPaneRef)
          .class("md-supporting-pane-scaffold__pane", "md-supporting-pane-scaffold__extra")
          .attrs({
            tabindex: "-1",
            role: label === undefined ? undefined : "region",
            "aria-label": label,
            "data-shown": layout.extra ? "" : undefined,
            "data-sheet": layout.partitions === 3 ? "" : undefined
          })
          .onMount(
            HandleBack({ active: layout.extra && layout.partitions < 3 }).pipe(
              Mount.map(() => SupportingPanesMessage.WentBack())
            )
          )
      )
    }
  }
})

/**
 * A supporting pane scaffold.
 *
 * @category components
 * @since 0.4.0
 */
export const SupportingPaneScaffold = <M, R = never>(h: Html.H<M>, options: SupportingPaneScaffoldOptions<M, R>) => {
  const side = options.side ?? "end"
  // NoInfer: R comes from the caller's children, not from where the scaffold is drawn.
  const own = (children: View.Children<M, R>) => children as View.Children<M, NoInfer<R>>
  const closeExtra = options.onCloseExtra
  return SupportingPanes(h, {
    key: options.key,
    props: {
      side,
      extraOpen: options.extra !== undefined && options.extraOpen === true,
      resizable: options.resizable,
      anchors: options.anchors,
      hingePolicy: options.hingePolicy
    },
    onEmit: { RequestedCloseExtra: () => closeExtra },
    view: (panes) => {
      const main = panes.main(h.div.key("main")).children(own(options.main))
      const supporting = panes
        .supporting(h.aside.key("supporting"), options.supportingLabel)
        .children(own(options.supporting))
      const handle = panes.resizing ? panes.handle(h.div.key("drag-handle"), options.handleLabel) : null
      const extra = options.extra
      const { breakpoint, sheet } = panes
      return panes.root(h.div).children(
        ...(panes.leading ? [supporting, handle, main] : [main, handle, supporting]),
        extra === undefined
          ? null
          : panes.extra(h.div.key("extra"), options.extraLabel).children(
              sheet
                ? SideSheet(h, {
                    key: "extra-sheet",
                    props: { open: options.extraOpen === true, headline: options.extraLabel ?? "", modal: false },
                    slots: { content: own(extra({ breakpoint, sheet, back: undefined })), actions: [] },
                    onEmit: {
                      RequestedClose: () => closeExtra,
                      RequestedBack: () => undefined,
                      Settled: () => undefined
                    }
                  })
                : own(
                    extra({
                      breakpoint,
                      sheet,
                      back:
                        panes.layout.extra && closeExtra !== undefined
                          ? { icon: "arrow_back", label: options.backLabel ?? "Back", onPress: closeExtra }
                          : undefined
                    })
                  )
            )
      )
    }
  })
}
