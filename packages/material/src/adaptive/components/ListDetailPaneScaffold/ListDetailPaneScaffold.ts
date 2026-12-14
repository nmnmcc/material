/**
 * List-detail pane scaffold: a list and the details of its selected item, one
 * pane at a time in narrow windows and side by side in wide ones, with an
 * optional third pane.
 *
 * @see https://m3.material.io/foundations/layout/canonical-examples/list-detail
 * @see https://m3.material.io/foundations/layout/scaffold
 *
 * **Anatomy** A row of panes inside the window margins: the list, the drag
 * handle (with `resizable`), the detail, which shows the selected item or,
 * with nothing selected, the `placeholder`, and the `extra` pane.
 *
 * **Behaviour** As the list-detail page asks:
 *
 * | Breakpoint      | Panes                                                       |
 * | --------------- | ----------------------------------------------------------- |
 * | Compact         | One: the detail when an item is selected, else the list     |
 * | Medium          | One, or two of 50% each with `medium: "split"`              |
 * | Expanded        | Two: a 360dp list beside a flexible detail                  |
 * | Large           | Two: a 412dp list beside a flexible detail                  |
 * | Extra-large     | Two, and the extra pane as a standard side sheet, the third |
 *
 * `medium` is the shared `MediumPanes`: give the navigation suite around the
 * scaffold the same value, so two panes get a navigation bar.
 *
 * The extra pane (`extra`, shown while `extraOpen`) follows Compose's
 * `ListDetailPaneScaffold`: in extra-large windows it is the third pane, "a
 * standard side sheet" (scaffold page) with its headline and close button;
 * with room for two panes it takes the list's place beside the detail (or the
 * detail's, with nothing selected); with room for one it is the only pane.
 *
 * Margins are 16dp in compact windows and 24dp from medium up, with a 24dp
 * spacer between panes. The scaffold fills its container and each pane
 * scrolls on its own; a pane that is not shown stays mounted, so the list
 * keeps its scroll position and the detail its state. The caller's closures
 * get what differs between the layouts, so they need not test the window: the
 * list gets `selected` only while list and detail show together (the site
 * keeps the selected state to two-pane layouts), and the detail and extra
 * panes get `back`, a top app bar navigation action, only while they replace
 * another pane. Back clears the selection, so widening the window then shows
 * the placeholder, as the site asks when nothing is selected.
 *
 * The system's back (the back button and gesture, `history.back()`) and a
 * close request (Escape, Android's back gesture) leave a pane that replaces
 * another, as Compose's `NavigableListDetailPaneScaffold`: they close the
 * extra pane, or clear the selection in a single pane. The scaffold adds a
 * history entry while such a pane shows and takes it off when the pane goes.
 *
 * On a foldable in book posture, two panes meet at the hinge, each on its own
 * side, as Compose's `calculatePaneScaffoldDirective` with
 * `HingePolicy.AvoidSeparating` places them (`hingePolicy` changes which
 * hinges count); a drag of the handle sets the panes over the hinge instead.
 *
 * With `resizable`, the drag handle between list and detail resizes them,
 * collapses either and snaps to `anchors` (by default the scaffold page's
 * 360dp, 412dp and centred split, and both collapsed widths); see
 * `PaneExpansion`. The width is persistent, as the site asks of most
 * resizable layouts: it stays through breakpoint changes (a collapsed pane
 * stays collapsed), and `onResize` reports each new anchor so the caller can
 * keep it across sessions and give it back as `expansion`.
 *
 * **Accessibility** A hidden pane is `display: none`, so focus and reading
 * order follow what shows: list, detail, extra. When the panes that show
 * change because the person went somewhere, focus moves to the pane they went
 * to, as Compose's `shouldAutoFocusCurrentDestination` does. Name the panes
 * with `listLabel`, `detailLabel` and `extraLabel` to make them regions.
 *
 * **Deviations** The site gives the third pane to extra-large windows;
 * Compose gives it from large windows, and the site is followed.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { ListDetailPaneScaffold } from "@nmnmcc/material/adaptive/ListDetailPaneScaffold"
 * import { TopAppBar } from "@nmnmcc/material/TopAppBar"
 *
 * const MailMessage = UiSchema.TaggedEnum({ OpenedMail: { id: Schema.String }, ClickedBack: {} })
 * const mails = [
 *   { id: "1", subject: "Lunch?" },
 *   { id: "2", subject: "Quarterly report" }
 * ]
 *
 * export const Mail = Html.component({
 *   name: "Mail",
 *   model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
 *   message: MailMessage
 * }).make({
 *   init: () => ({ open: null }),
 *   update: {
 *     OpenedMail: ($, { id }) => $.evolve({ open: () => id }),
 *     ClickedBack: ($) => $.evolve({ open: () => null })
 *   },
 *   view: (h, model) =>
 *     ListDetailPaneScaffold(h, {
 *       selected: model.open,
 *       onBack: MailMessage.ClickedBack(),
 *       list: (pane) => [
 *         h.ul(
 *           mails.map((mail) =>
 *             h.li.key(mail.id).children(
 *               h.button
 *                 .attrs({ type: "button", "aria-current": pane.selected === mail.id ? "true" : undefined })
 *                 .on("click", MailMessage.OpenedMail({ id: mail.id }))
 *                 .children(mail.subject)
 *             )
 *           )
 *         )
 *       ],
 *       detail: (id, pane) => [
 *         TopAppBar(h, { title: mails.find((mail) => mail.id === id)?.subject ?? "", navigation: pane.back }),
 *         h.p(`Mail ${id}`)
 *       ],
 *       placeholder: [h.p("Select a mail to read it.")],
 *       resizable: true,
 *       listLabel: "Inbox",
 *       detailLabel: "Mail"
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
  type Breakpoint,
  compactWindow,
  fixedPaneWidth,
  HeightBreakpoint,
  HingePolicy,
  MediumPanes,
  onBreakpoint,
  onHeightBreakpoint,
  paneScaffoldDirective,
  ReadWindow,
  WindowInfo,
  Breakpoint as BreakpointSchema,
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
 * What the list closure gets: the breakpoint, whether list and detail show
 * together, and the item to draw as selected, which is `null` otherwise.
 *
 * @category models
 * @since 0.4.0
 */
export interface ListPane {
  readonly breakpoint: Breakpoint
  readonly twoPane: boolean
  readonly selected: string | null
}

/**
 * What the detail closure gets: the breakpoint, whether list and detail show
 * together, and the back action for its top app bar, which is `undefined`
 * unless the detail replaces the list.
 *
 * @category models
 * @since 0.4.0
 */
export interface DetailPane<M> {
  readonly breakpoint: Breakpoint
  readonly twoPane: boolean
  readonly back: TopAppBarAction<M> | undefined
}

/**
 * What the extra closure gets: the breakpoint, whether it is drawn in a side
 * sheet (the third pane, whose header has the headline and close button), and
 * the back action for its own top app bar otherwise.
 *
 * @category models
 * @since 0.4.0
 */
export interface ExtraPane<M> {
  readonly breakpoint: Breakpoint
  readonly sheet: boolean
  readonly back: TopAppBarAction<M> | undefined
}

/**
 * What a list-detail pane scaffold takes.
 *
 * - `selected`: the item whose details show, or `null`.
 * - `onBack`: sent by the back action and the system's back; it should clear
 *   `selected`.
 * - `backLabel`: the back action's name, `"Back"` by default.
 * - `placeholder`: the detail pane while nothing is selected and both panes show.
 * - `medium`: the pane layout of medium windows, `"single"` by default.
 * - `extra`, `extraOpen`, `onCloseExtra`: the third pane, whether it shows,
 *   and what its back and close send; `extraLabel` is the side sheet's
 *   headline and names the pane.
 * - `resizable`: draw the drag handle; `anchors` the widths it snaps to;
 *   `expansion` the anchor to start from (or follow); `onResize` hears each
 *   new anchor.
 * - `hingePolicy`: which hinges the panes keep clear of, `"avoidSeparating"`
 *   by default.
 * - `listLabel`, `detailLabel`: name the panes, which makes them regions.
 *
 * @category models
 * @since 0.4.0
 */
export interface ListDetailPaneScaffoldOptions<M, R = never> {
  readonly key?: string | undefined
  readonly selected: string | null
  readonly list: (pane: ListPane) => View.Children<M, R>
  readonly detail: (selected: string, pane: DetailPane<M>) => View.Children<M, R>
  readonly placeholder?: View.Children<M, R> | undefined
  readonly onBack: M
  readonly backLabel?: string | undefined
  readonly medium?: MediumPanes | undefined
  readonly extra?: ((pane: ExtraPane<M>) => View.Children<M, R>) | undefined
  readonly extraOpen?: boolean | undefined
  readonly extraLabel?: string | undefined
  readonly onCloseExtra?: M | undefined
  readonly resizable?: boolean | undefined
  readonly anchors?: ReadonlyArray<PaneExpansionAnchor> | undefined
  readonly expansion?: PaneExpansionAnchor | null | undefined
  readonly onResize?: ((expansion: PaneExpansionAnchor) => M) | undefined
  readonly handleLabel?: string | undefined
  readonly hingePolicy?: HingePolicy | undefined
  readonly listLabel?: string | undefined
  readonly detailLabel?: string | undefined
}

/**
 * Which panes show: each pane's state, and how many panes the window takes
 * across.
 *
 * @category models
 * @since 0.4.0
 */
export interface ListDetailLayout {
  readonly partitions: 1 | 2 | 3
  readonly list: boolean
  readonly detail: boolean
  readonly extra: boolean
}

/**
 * The panes that show, as Compose's `calculateThreePaneScaffoldValue` gives
 * them for the list-detail order, with the extra pane the destination while
 * open and the detail while an item is selected: the destination first, then
 * the panes visited before it, then the detail, the list and the extra pane,
 * as many as fit.
 *
 * @category utils
 * @since 0.4.0
 */
export const listDetailLayout = (partitions: 1 | 2 | 3, selected: boolean, extraOpen: boolean): ListDetailLayout => {
  if (partitions === 3) return { partitions, list: true, detail: true, extra: extraOpen }
  if (partitions === 2)
    return extraOpen
      ? { partitions, list: !selected, detail: selected, extra: true }
      : { partitions, list: true, detail: true, extra: false }
  return { partitions, list: !extraOpen && !selected, detail: !extraOpen && selected, extra: extraOpen }
}

/**
 * The pane the system's back leaves, if one replaces another: the extra pane
 * while it shows with fewer than three panes, else the detail when it shows
 * alone, as Compose's back behaviour `PopUntilScaffoldValueChange` finds it.
 *
 * @category utils
 * @since 0.4.0
 */
export const backTarget = (layout: ListDetailLayout): "extra" | "detail" | undefined =>
  layout.extra && layout.partitions < 3 ? "extra" : layout.partitions === 1 && layout.detail ? "detail" : undefined

/**
 * What the panes component takes.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ListDetailPanesProps = Schema.Struct({
  selected: Schema.NullOr(Schema.String),
  medium: MediumPanes,
  extraOpen: Schema.optional(Schema.Boolean),
  resizable: Schema.optional(Schema.Boolean),
  anchors: Schema.optional(Schema.Array(PaneExpansionAnchor)),
  expansion: Schema.optional(Schema.NullOr(PaneExpansionAnchor)),
  hingePolicy: Schema.optional(HingePolicy)
})

/**
 * The props of `ListDetailPanes`.
 *
 * @category models
 * @since 0.4.0
 */
export type ListDetailPanesProps = typeof ListDetailPanesProps.Type

/**
 * What the panes own: the window, the anchor the boundary rests at (`null`
 * for the default), and what the drag handle measured.
 *
 * @category schemas
 * @since 0.4.0
 */
export const ListDetailPanesModel = Schema.Struct({
  window: WindowInfo,
  expansion: Schema.NullOr(PaneExpansionAnchor),
  available: Schema.Finite,
  rtl: Schema.Boolean,
  revision: Schema.Finite
})

/**
 * The state of `ListDetailPanes`.
 *
 * @category models
 * @since 0.4.0
 */
export type ListDetailPanesModel = typeof ListDetailPanesModel.Type

/**
 * What the panes hear: the window, a change of destination, the drag handle,
 * and the system's back.
 *
 * @category events
 * @since 0.4.0
 */
export const ListDetailPanesMessage = UiSchema.TaggedEnum({
  ChangedBreakpoint: { breakpoint: BreakpointSchema },
  ChangedHeight: { height: HeightBreakpoint },
  ReadWindow: { window: WindowInfo },
  ChangedDestination: {
    selected: Schema.Boolean,
    extraOpen: Schema.Boolean,
    expansion: Schema.optional(Schema.NullOr(PaneExpansionAnchor))
  },
  ChangedExpansion: { expansion: Schema.NullOr(PaneExpansionAnchor) },
  ReportedDrag: { report: PaneDragReport },
  PressedHandleKey: { key: Schema.String },
  WentBack: {}
})

/**
 * One message of `ListDetailPanes`.
 *
 * @category events
 * @since 0.4.0
 */
export type ListDetailPanesMessage = typeof ListDetailPanesMessage.Type

/**
 * `RequestedBack` asks the caller to leave `pane`; `Resized` reports the
 * anchor a drag or key settled at.
 *
 * @category events
 * @since 0.4.0
 */
export const ListDetailPanesEvents = UiSchema.TaggedEnum({
  RequestedBack: { pane: Schema.Literals(["detail", "extra"]) },
  Resized: { expansion: PaneExpansionAnchor }
})

/**
 * An event of `ListDetailPanes`.
 *
 * @category events
 * @since 0.4.0
 */
export type ListDetailPanesEvents = typeof ListDetailPanesEvents.Type

const ListPaneRef = Html.ref("ListDetailPaneScaffold.list", "div")
const DetailPaneRef = Html.ref("ListDetailPaneScaffold.detail", "div")
const ExtraPaneRef = Html.ref("ListDetailPaneScaffold.extra", "div")

// Focus that finds no pane changes nothing, so its result is dropped.
const silent = () => Component.noop

const paneAttrs = (label: string | undefined, shown: boolean) =>
  ({
    tabindex: "-1",
    role: label === undefined ? undefined : "region",
    "aria-label": label,
    "data-shown": shown ? "" : undefined
  }) as const

const SPACER = 24

const layoutOf = (model: ListDetailPanesModel, props: ListDetailPanesProps) =>
  listDetailLayout(
    paneScaffoldDirective(model.window, { medium: props.medium }).maxHorizontalPartitions,
    props.selected !== null,
    props.extraOpen === true
  )

// The drag handle shows between list and detail when both show.
const resizing = (layout: ListDetailLayout, props: ListDetailPanesProps) =>
  props.resizable === true && layout.list && layout.detail

const anchorsOf = (props: ListDetailPanesProps) => props.anchors ?? defaultAnchors("first")

// Where the boundary rests before any drag: half and half in medium windows,
// the fixed list width from expanded ones.
/** The number an anchor holds: its proportion, or its offset. */
const anchorValue = (anchor: PaneExpansionAnchor): number =>
  anchor._tag === "Proportion" ? anchor.proportion : anchor.offset

/** Whether two anchors, either of them absent, are the same width. */
const sameAnchor = (a: PaneExpansionAnchor | null | undefined, b: PaneExpansionAnchor | null | undefined): boolean =>
  a === b ||
  (a !== null &&
    a !== undefined &&
    b !== null &&
    b !== undefined &&
    a._tag === b._tag &&
    anchorValue(a) === anchorValue(b))

const restingAnchor = (model: ListDetailPanesModel): PaneExpansionAnchor =>
  model.expansion ??
  (model.window.breakpoint === "medium"
    ? PaneExpansionAnchor.cases.Proportion.make({ proportion: 0.5 })
    : PaneExpansionAnchor.cases.FromStart.make({ offset: fixedPaneWidth(model.window.breakpoint) }))

// The list's width now, in dp, for the drag handle.
const listWidth = (model: ListDetailPanesModel) => anchorWidth(restingAnchor(model), model.available)

/**
 * The headless panes under `ListDetailPaneScaffold`: they follow the window,
 * decide which panes show, move focus when they change, handle the system's
 * back and the drag handle, and give the `root`, `list`, `handle`, `detail`
 * and `extra` parts.
 *
 * @category components
 * @since 0.4.0
 */
export const ListDetailPanes = Html.component({
  name: "ListDetailPanes",
  props: ListDetailPanesProps,
  model: ListDetailPanesModel,
  message: ListDetailPanesMessage,
  events: ListDetailPanesEvents
}).make({
  init: ($): ListDetailPanesModel => ({
    window: compactWindow,
    expansion: $.props.expansion ?? null,
    available: 0,
    rtl: false,
    revision: 0
  }),
  update: {
    ChangedBreakpoint: ($, { breakpoint }) => $.evolve({ window: { ...$.model.window, breakpoint } }),
    ChangedHeight: ($, { height }) => $.evolve({ window: { ...$.model.window, height } }),
    ReadWindow: ($, { window }) => $.evolve({ window }),
    ChangedDestination: ($, { expansion, ...previous }) => {
      const model = expansion === undefined ? $.model : { ...$.model, expansion }
      const before = listDetailLayout(
        paneScaffoldDirective(model.window, { medium: $.props.medium }).maxHorizontalPartitions,
        previous.selected,
        previous.extraOpen
      )
      const after = layoutOf(model, $.props)
      if (before.list === after.list && before.detail === after.detail && before.extra === after.extra) {
        return expansion === undefined ? $.model : $.evolve({ expansion })
      }
      const ref = after.extra && $.props.extraOpen === true ? ExtraPaneRef : after.detail ? DetailPaneRef : ListPaneRef
      return $.evolve({ expansion: model.expansion }).run(HtmlCommand.focus(ref, silent))
    },
    ChangedExpansion: ($, { expansion }) => $.evolve({ expansion }),
    ReportedDrag: ($, { report }) => {
      switch (report._tag) {
        case "Measured":
          return $.evolve({ available: report.available, rtl: report.rtl })
        case "Tapped":
        case "Released": {
          const anchors = anchorsOf($.props)
          const anchor =
            report._tag === "Tapped"
              ? stepAnchor(anchors, $.model.available, listWidth($.model), "next")
              : settleAnchor(anchors, $.model.available, report.width, report.velocity)
          const next = $.evolve({ expansion: anchor ?? $.model.expansion, revision: $.model.revision + 1 })
          return anchor === undefined ? next : next.emit(ListDetailPanesEvents.Resized({ expansion: anchor }))
        }
      }
    },
    PressedHandleKey: ($, { key }) => {
      const step = stepOfKey(key, $.model.rtl)
      if (step === undefined) return $.model
      const anchor = stepAnchor(anchorsOf($.props), $.model.available, listWidth($.model), step)
      const next = $.evolve({ expansion: anchor ?? $.model.expansion, revision: $.model.revision + 1 })
      return anchor === undefined ? next : next.emit(ListDetailPanesEvents.Resized({ expansion: anchor }))
    },
    WentBack: ($) => {
      const pane = backTarget(layoutOf($.model, $.props))
      return pane === undefined ? $.model : $.emit(ListDetailPanesEvents.RequestedBack({ pane }))
    }
  },
  // A selection that appears or goes, or the extra pane opening or closing,
  // is a change of destination; another item keeps the panes where they are.
  // An anchor is compared by value, so one built afresh in each view is no
  // change; both changes at once travel in one message.
  onPropsChange: (props, previous) => {
    const expansion =
      props.expansion !== undefined && !sameAnchor(props.expansion, previous.expansion) ? props.expansion : undefined
    if (
      (props.selected === null) !== (previous.selected === null) ||
      (props.extraOpen === true) !== (previous.extraOpen === true)
    ) {
      return ListDetailPanesMessage.ChangedDestination({
        selected: previous.selected !== null,
        extraOpen: previous.extraOpen === true,
        expansion
      })
    }
    return expansion === undefined ? undefined : ListDetailPanesMessage.ChangedExpansion({ expansion })
  },
  subscriptions: () => [
    ...onBreakpoint((breakpoint) => ListDetailPanesMessage.ChangedBreakpoint({ breakpoint })),
    ...onHeightBreakpoint((height) => ListDetailPanesMessage.ChangedHeight({ height }))
  ],
  parts: (p, model) => {
    const props = p.props
    const directive = paneScaffoldDirective(model.window, { medium: props.medium, hingePolicy: props.hingePolicy })
    const layout = listDetailLayout(
      directive.maxHorizontalPartitions,
      props.selected !== null,
      props.extraOpen === true
    )
    const shown = [layout.list, layout.detail, layout.extra].filter(Boolean).length
    const handle = resizing(layout, props)
    // A vertical hinge between two panes sets their boundary, unless a drag has.
    const hinge = shown === 2 && model.expansion === null ? directive.excludedBounds[0] : undefined
    const collapsed =
      !layout.list || !layout.detail || model.expansion === null
        ? undefined
        : model.expansion._tag === "FromStart" && model.expansion.offset <= 0
          ? "first"
          : model.expansion._tag === "FromEnd" && model.expansion.offset <= 0
            ? "second"
            : model.expansion._tag === "Proportion" &&
                (model.expansion.proportion <= 0 || model.expansion.proportion >= 1)
              ? model.expansion.proportion <= 0
                ? "first"
                : "second"
              : undefined
    const width =
      hinge !== undefined
        ? `calc(${hinge.offset}px - var(--_margin))`
        : collapsed === "second"
          ? "100%"
          : model.expansion !== null && layout.detail
            ? anchorCss(model.expansion, SPACER)
            : model.window.breakpoint === "medium"
              ? `calc((100% - ${SPACER}px) / 2)`
              : `${directive.defaultPanePreferredWidth}px`
    return {
      breakpoint: model.window.breakpoint,
      layout,
      twoPane: layout.list && layout.detail,
      back: backTarget(layout),
      root: p.part("div", (b) =>
        b
          .onMount(ReadWindow().pipe(Mount.map((window) => ListDetailPanesMessage.ReadWindow({ window }))))
          .class("md-list-detail-pane-scaffold")
          .attrs({
            "data-panes": String(shown),
            "data-collapsed": collapsed,
            "data-hinge": hinge === undefined ? undefined : ""
          })
          .style({
            "--_list-width": width,
            "--_spacer": hinge === undefined ? undefined : `${Math.max(hinge.thickness, SPACER)}px`
          })
      ),
      list: p.part("div", (b, label: string | undefined) =>
        b
          .ref(ListPaneRef)
          .class("md-list-detail-pane-scaffold__pane", "md-list-detail-pane-scaffold__list")
          .attrs(paneAttrs(label, layout.list))
      ),
      resizing: handle,
      handle: p.part("div", (b, label: string | undefined) =>
        b
          .class("md-pane-drag-handle")
          .attrs(
            dragHandleAttrs({
              width: hinge === undefined ? listWidth(model) : hinge.offset - windowMargin(model.window.breakpoint),
              available: model.available,
              anchor: hinge === undefined ? restingAnchor(model) : null,
              label
            })
          )
          .onMount(
            TrackPaneDrag({ revision: model.revision }).pipe(
              Mount.map((report) => ListDetailPanesMessage.ReportedDrag({ report }))
            )
          )
          .on(
            "keydown",
            ({ key }) =>
              stepOfKey(key, model.rtl) === undefined ? undefined : ListDetailPanesMessage.PressedHandleKey({ key }),
            { preventDefault: true }
          )
      ),
      detail: p.part("div", (b, label: string | undefined) =>
        b
          .ref(DetailPaneRef)
          .class("md-list-detail-pane-scaffold__pane", "md-list-detail-pane-scaffold__detail")
          .attrs(paneAttrs(label, layout.detail))
          .onMount(
            HandleBack({ active: backTarget(layout) !== undefined }).pipe(
              Mount.map(() => ListDetailPanesMessage.WentBack())
            )
          )
      ),
      extra: p.part("div", (b, label: string | undefined) =>
        b
          .ref(ExtraPaneRef)
          .class("md-list-detail-pane-scaffold__pane", "md-list-detail-pane-scaffold__extra")
          .attrs({ ...paneAttrs(label, layout.extra), "data-sheet": layout.partitions === 3 ? "" : undefined })
      )
    }
  }
})

/**
 * A list-detail pane scaffold.
 *
 * @category components
 * @since 0.4.0
 */
export const ListDetailPaneScaffold = <M, R = never>(h: Html.H<M>, options: ListDetailPaneScaffoldOptions<M, R>) => {
  const medium = options.medium ?? "single"
  const selected = options.selected
  const backLabel = options.backLabel ?? "Back"
  // NoInfer: R comes from the caller's closures, not from where the scaffold is drawn.
  const own = (children: View.Children<M, R>) => children as View.Children<M, NoInfer<R>>
  const closeExtra = options.onCloseExtra
  return ListDetailPanes(h, {
    key: options.key,
    props: {
      selected,
      medium,
      extraOpen: options.extra !== undefined && options.extraOpen === true,
      resizable: options.resizable,
      anchors: options.anchors,
      expansion: options.expansion,
      hingePolicy: options.hingePolicy
    },
    onEmit: {
      RequestedBack: ({ pane }) => (pane === "detail" ? options.onBack : closeExtra),
      Resized: ({ expansion }) => options.onResize?.(expansion)
    },
    view: (panes) => {
      const { breakpoint, layout, twoPane } = panes
      const extra = options.extra
      const sheet = layout.partitions === 3
      return panes.root(h.div).children(
        panes
          .list(h.div.key("list"), options.listLabel)
          .children(own(options.list({ breakpoint, twoPane, selected: twoPane ? selected : null }))),
        panes.resizing ? panes.handle(h.div.key("drag-handle"), options.handleLabel) : null,
        panes.detail(h.div.key("detail"), options.detailLabel).children(
          own(
            selected === null
              ? (options.placeholder ?? [])
              : options.detail(selected, {
                  breakpoint,
                  twoPane,
                  back:
                    panes.back === "detail"
                      ? { icon: "arrow_back", label: backLabel, onPress: options.onBack }
                      : undefined
                })
          )
        ),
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
                        panes.back === "extra" && closeExtra !== undefined
                          ? { icon: "arrow_back", label: backLabel, onPress: closeExtra }
                          : undefined
                    })
                  )
            )
      )
    }
  })
}
