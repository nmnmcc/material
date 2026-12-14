/**
 * Navigation suite scaffold: one set of three to five destinations, drawn as
 * the navigation component each window calls for, around the page's content.
 *
 * @see https://m3.material.io/foundations/layout/breakpoints
 * @see https://m3.material.io/foundations/layout/scaffold
 *
 * **Anatomy** A grid of the rail region (leading edge), the content slot and
 * the bar region (bottom), which carries the floating FAB 16dp above its
 * end. The navigation is the library's `NavigationBar` and
 * `NavigationRail`, unchanged; the FAB is its `Fab` and `ExtendedFab`. The
 * `railFooter` slot is the rail's footer, pinned to its bottom.
 *
 * **Behaviour** As the breakpoints page and the bar and rail guidelines ask,
 * and as Compose's `navigationSuiteType` reads the window's height and
 * posture:
 *
 * | Window                              | Navigation                                     | FAB                           |
 * | ----------------------------------- | ---------------------------------------------- | ----------------------------- |
 * | Compact width                       | Navigation bar, vertical items                 | Medium FAB above the bar      |
 * | Compact height, or tabletop posture | Navigation bar, horizontal items               | Medium FAB above the bar      |
 * | Medium width                        | Collapsed rail, or with `medium: "split"` a bar of horizontal items | In the rail, or above the bar |
 * | Expanded width and up               | Collapsed rail, or expanded from `expandFrom`  | In the rail                   |
 *
 * A rail needs the window's height for its destinations and FAB; a window
 * under 480dp high, such as a phone held sideways, takes the bar instead, and
 * so does a foldable half open flat on a table, whose lower half is the one
 * within reach. The bar takes three to five destinations, so one set fits
 * every window; for more, the site suggests tabs within pages.
 *
 * `medium` is the pane layout of medium windows, as the breakpoints page pairs
 * them: a rail beside one pane, a bar under two, which keeps them the full
 * width. Give the pane scaffold inside the same value.
 *
 * The rail's menu button expands it: over the page (modal) in medium windows,
 * beside it (standard) from expanded windows up, where the FAB becomes an
 * extended FAB. The scaffold owns that state: picking a destination or the FAB
 * closes a modal rail, and crossing between modal and standard collapses it.
 * With `expandFrom`, the rail opens expanded on entering that breakpoint or a
 * wider one ("an expanded navigation rail is best suited for extra-large
 * windows") and collapses on leaving it; the menu button still toggles it in
 * between. `hideNavigation` takes the navigation and its FAB away, as the
 * site allows "in secondary destinations as long as the primary destination
 * can still be accessed using a back button".
 *
 * Which region shows comes from width and height media queries, so the first
 * paint, and a page rendered on the server, is already right; the posture,
 * from viewport segments and device posture, is read before the first paint. The bar's container reaches under
 * the bottom safe area and the rail clears the leading one, for pages with
 * `viewport-fit=cover`.
 *
 * With `scroll: "content"` (the default) the scaffold fills its container and
 * the content scrolls inside it, as an app's panes do. With `"page"` the
 * document scrolls: the rail stays in view at the full window height and the
 * bar at the bottom, as a site's pages do.
 *
 * Where there is no rail (compact windows, and medium ones with a bar) its
 * footer is not drawn and, with `fab.float: false`, neither is the FAB: the
 * caller offers those actions elsewhere, such as in a top app bar.
 *
 * **Accessibility** One navigation landmark is visible at a time, never the
 * bar and rail together; the hidden one is `display: none`. The DOM order
 * (rail, content, bar with its FAB) is the visual order.
 *
 * **Deviations** The site sets no FAB margin; Compose's `Scaffold` is
 * followed (16dp).
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { NavigationSuiteScaffold } from "@nmnmcc/material/adaptive/NavigationSuiteScaffold"
 *
 * const AppMessage = UiSchema.TaggedEnum({ SelectedPage: { page: Schema.String }, ClickedCompose: {} })
 *
 * export const App = Html.component({
 *   name: "App",
 *   model: Schema.Struct({ page: Schema.String }),
 *   message: AppMessage
 * }).make({
 *   init: () => ({ page: "inbox" }),
 *   update: {
 *     SelectedPage: ($, { page }) => $.evolve({ page }),
 *     ClickedCompose: ($) => $.model
 *   },
 *   view: (h, model) =>
 *     NavigationSuiteScaffold(h, {
 *       props: {
 *         label: "Main",
 *         value: model.page,
 *         destinations: [
 *           { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
 *           { value: "sent", label: "Sent", icon: "send" },
 *           { value: "trash", label: "Trash", icon: "delete" }
 *         ],
 *         fab: { icon: "edit", label: "Compose" }
 *       },
 *       slots: { content: h.main(h.h1(model.page)) },
 *       onEmit: {
 *         RequestedSelect: ({ value }) => AppMessage.SelectedPage({ page: value }),
 *         PressedFab: () => AppMessage.ClickedCompose()
 *       }
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import { Schema } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ExtendedFab, Fab, FabColor } from "../../../components/Fab/Fab.ts"
import { NavigationBar } from "../../../components/NavigationBar/NavigationBar.ts"
import { NavigationRail } from "../../../components/NavigationRail/NavigationRail.ts"
import { IconSource } from "../../../Icon.ts"
import {
  Breakpoint,
  HeightBreakpoint,
  isAtLeast,
  MediumPanes,
  onBreakpoint,
  onHeightBreakpoint,
  ReadWindow,
  WindowInfo
} from "../../Breakpoint.ts"

/**
 * A destination, as data: the fields of `NavigationDestination`.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteDestination = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  icon: Schema.Union([Schema.String, IconSource]),
  href: Schema.optional(Schema.String),
  badge: Schema.optional(Schema.Union([Schema.Literal(true), Schema.String])),
  badgeLabel: Schema.optional(Schema.String)
})

/**
 * A place the navigation suite leads to.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteDestination = typeof NavigationSuiteDestination.Type

/**
 * The page's one FAB: its icon and its label, which names the FAB and shows
 * in the expanded rail.
 *
 * - `size`: the floating FAB's; medium by default, as the FAB guidelines recommend.
 * - `color`: `primaryContainer` by default.
 * - `float`: whether a floating FAB stands in for the rail's where there is no
 *   rail; `true` by default.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteFab = Schema.Struct({
  icon: Schema.Union([Schema.String, IconSource]),
  label: Schema.String,
  size: Schema.optional(Schema.Literals(["default", "medium", "large"])),
  color: Schema.optional(FabColor),
  float: Schema.optional(Schema.Boolean)
})

/**
 * The FAB a navigation suite places.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteFab = typeof NavigationSuiteFab.Type

/**
 * The breakpoints a rail can open expanded from: the standard expanded rail
 * starts at expanded windows.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteExpandFrom = Schema.Literals(["expanded", "large", "extraLarge"])

/**
 * Where a navigation suite's rail opens expanded.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteExpandFrom = typeof NavigationSuiteExpandFrom.Type

/**
 * Who scrolls: the content inside the scaffold, or the document around it.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteScroll = Schema.Literals(["content", "page"])

/**
 * How a navigation suite scrolls.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteScroll = typeof NavigationSuiteScroll.Type

/**
 * What a navigation suite scaffold takes.
 *
 * - `label`: names the navigation landmark.
 * - `destinations`: three to five, which every form can show.
 * - `value`: the current destination, or `null`.
 * - `medium`: the pane layout of medium windows, `"single"` (a rail) by default.
 * - `expandFrom`: the breakpoint from which the rail opens expanded; it opens
 *   collapsed everywhere by default.
 * - `hideNavigation`: `true` hides the bar or rail and the FAB.
 * - `menuLabel`: the rail's menu button, `"Menu"` by default.
 * - `expandable`: `false` keeps the rail collapsed, with no menu button.
 * - `railFooter`: `true` places the `railFooter` slot at the bottom of the rail
 *   (a view can't tell whether a slot was filled, and the rail is laid out
 *   differently with a footer).
 * - `scroll`: `"content"` by default.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteScaffoldProps = Schema.Struct({
  label: Schema.String,
  destinations: Schema.Array(NavigationSuiteDestination).check(Schema.isMinLength(3), Schema.isMaxLength(5)),
  value: Schema.NullOr(Schema.String),
  fab: Schema.optional(NavigationSuiteFab),
  medium: Schema.optional(MediumPanes),
  expandFrom: Schema.optional(NavigationSuiteExpandFrom),
  hideNavigation: Schema.optional(Schema.Boolean),
  menuLabel: Schema.optional(Schema.String),
  expandable: Schema.optional(Schema.Boolean),
  railFooter: Schema.optional(Schema.Boolean),
  scroll: Schema.optional(NavigationSuiteScroll)
})

/**
 * The decoded props of `NavigationSuiteScaffold`.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteScaffoldProps = typeof NavigationSuiteScaffoldProps.Type

/**
 * The navigation component a navigation suite draws.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteType = Schema.Literals(["bar", "rail"])

/**
 * A navigation bar or a navigation rail.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteType = typeof NavigationSuiteType.Type

/**
 * The navigation component for `window`, as Compose's
 * `NavigationSuiteScaffoldDefaults.navigationSuiteType`: a bar in compact
 * windows; a bar of horizontal items in the tabletop posture and in windows
 * of compact height, and with `medium: "split"` in medium windows; a collapsed
 * rail otherwise.
 *
 * @category utils
 * @since 0.4.0
 */
export const navigationSuiteType = (window: WindowInfo, medium: MediumPanes = "single"): NavigationSuiteType =>
  window.breakpoint === "compact" ||
  window.posture.tabletop ||
  window.height === "compact" ||
  (window.breakpoint === "medium" && medium === "split")
    ? "bar"
    : "rail"

/**
 * What a navigation suite owns: the window's breakpoint, height class and
 * posture, and whether the rail is expanded.
 *
 * @category schemas
 * @since 0.4.0
 */
export const NavigationSuiteScaffoldModel = Schema.Struct({
  breakpoint: Breakpoint,
  height: HeightBreakpoint,
  tabletop: Schema.Boolean,
  expanded: Schema.Boolean
})

/**
 * The state of a navigation suite.
 *
 * @category models
 * @since 0.4.0
 */
export type NavigationSuiteScaffoldModel = typeof NavigationSuiteScaffoldModel.Type

/**
 * What a navigation suite hears from the window and its navigation.
 *
 * @category events
 * @since 0.4.0
 */
export const NavigationSuiteScaffoldMessage = UiSchema.TaggedEnum({
  ChangedBreakpoint: { breakpoint: Breakpoint },
  ChangedHeight: { height: HeightBreakpoint },
  ReadWindow: { window: WindowInfo },
  ToggledRail: { expanded: Schema.Boolean },
  SelectedDestination: { value: Schema.String },
  ClickedFab: {}
})

/**
 * One message of a navigation suite.
 *
 * @category events
 * @since 0.4.0
 */
export type NavigationSuiteScaffoldMessage = typeof NavigationSuiteScaffoldMessage.Type

/**
 * `RequestedSelect` asks the caller to show a button destination;
 * `PressedFab` reports a press on the FAB in whichever form it shows.
 *
 * @category events
 * @since 0.4.0
 */
export const NavigationSuiteScaffoldEvents = UiSchema.TaggedEnum({
  RequestedSelect: { value: Schema.String },
  PressedFab: {}
})

/**
 * An event a navigation suite reports to its parent.
 *
 * @category events
 * @since 0.4.0
 */
export type NavigationSuiteScaffoldEvents = typeof NavigationSuiteScaffoldEvents.Type

// The rail expands over the page below expanded windows, beside it from there.
const modal = (breakpoint: Breakpoint) => !isAtLeast(breakpoint, "expanded")

// Whether the rail is expanded after the window moves from `from` to `to`:
// crossing `expandFrom` opens or closes it, crossing between modal and
// standard closes it, and otherwise it stays as it was.
const expandedAfter = (
  from: Breakpoint,
  to: Breakpoint,
  expanded: boolean,
  expandFrom: NavigationSuiteExpandFrom | undefined
) =>
  expandFrom !== undefined && isAtLeast(from, expandFrom) !== isAtLeast(to, expandFrom)
    ? isAtLeast(to, expandFrom)
    : modal(from) === modal(to) && expanded

/**
 * The navigation suite scaffold, with `content` and `railFooter` slots.
 *
 * @category components
 * @since 0.4.0
 */
export const NavigationSuiteScaffold = Html.component({
  name: "NavigationSuiteScaffold",
  props: NavigationSuiteScaffoldProps,
  model: NavigationSuiteScaffoldModel,
  message: NavigationSuiteScaffoldMessage,
  events: NavigationSuiteScaffoldEvents,
  slots: ["content", "railFooter"]
}).make({
  init: () => ({ breakpoint: "compact" as const, height: "compact" as const, tabletop: false, expanded: false }),
  update: {
    ChangedBreakpoint: ($, { breakpoint }) =>
      $.evolve({
        breakpoint,
        expanded: expandedAfter($.model.breakpoint, breakpoint, $.model.expanded, $.props.expandFrom)
      }),
    ChangedHeight: ($, { height }) => $.evolve({ height }),
    ReadWindow: ($, { window }) =>
      $.evolve({
        breakpoint: window.breakpoint,
        height: window.height,
        tabletop: window.posture.tabletop,
        expanded: expandedAfter($.model.breakpoint, window.breakpoint, $.model.expanded, $.props.expandFrom)
      }),
    ToggledRail: ($, { expanded }) => $.evolve({ expanded }),
    SelectedDestination: ($, { value }) =>
      $.evolve({ expanded: $.model.expanded && !modal($.model.breakpoint) }).emit(
        NavigationSuiteScaffoldEvents.RequestedSelect({ value })
      ),
    ClickedFab: ($) =>
      $.evolve({ expanded: $.model.expanded && !modal($.model.breakpoint) }).emit(
        NavigationSuiteScaffoldEvents.PressedFab()
      )
  },
  subscriptions: () => [
    ...onBreakpoint((breakpoint) => NavigationSuiteScaffoldMessage.ChangedBreakpoint({ breakpoint })),
    ...onHeightBreakpoint((height) => NavigationSuiteScaffoldMessage.ChangedHeight({ height }))
  ],
  view: (h, model) => {
    const props = h.props
    const medium = props.medium ?? "single"
    const fab = props.fab
    const pressFab = NavigationSuiteScaffoldMessage.ClickedFab()
    const onSelect = (value: string) => NavigationSuiteScaffoldMessage.SelectedDestination({ value })
    return h.div
      .class("md-navigation-suite-scaffold")
      .onMount(ReadWindow().pipe(Mount.map((window) => NavigationSuiteScaffoldMessage.ReadWindow({ window }))))
      .attrs({
        "data-medium": medium,
        "data-scroll": props.scroll ?? "content",
        "data-navigation": props.hideNavigation === true ? "hidden" : undefined,
        "data-posture": model.tabletop ? "tabletop" : undefined
      })
      .children(
        h.div.class("md-navigation-suite-scaffold__rail").children(
          NavigationRail(h, {
            label: props.label,
            sections: [{ destinations: props.destinations }],
            value: props.value,
            expanded: model.expanded,
            modal: modal(model.breakpoint),
            menu:
              props.expandable === false
                ? undefined
                : {
                    label: props.menuLabel ?? "Menu",
                    onToggle: (expanded) => NavigationSuiteScaffoldMessage.ToggledRail({ expanded })
                  },
            fab:
              fab === undefined
                ? undefined
                : (expanded) => [
                    ExtendedFab(h, { icon: fab.icon, label: fab.label, color: fab.color, expanded, onPress: pressFab })
                  ],
            footer: props.railFooter === true ? () => [h.slots.railFooter] : undefined,
            onSelect
          })
        ),
        h.div.class("md-navigation-suite-scaffold__content").children(h.slots.content),
        h.div.class("md-navigation-suite-scaffold__bar").children(
          fab === undefined || fab.float === false
            ? null
            : h.div.class("md-navigation-suite-scaffold__fab").children(
                Fab(h, {
                  icon: fab.icon,
                  ariaLabel: fab.label,
                  color: fab.color,
                  size: fab.size ?? "medium",
                  onPress: pressFab
                })
              ),
          NavigationBar(h, {
            label: props.label,
            destinations: props.destinations,
            value: props.value,
            layout: model.breakpoint === "compact" ? "vertical" : "horizontal",
            onSelect
          })
        )
      )
  }
})
