/**
 * Material 3 Adaptive for Effect UI: wrappers that draw the standard
 * components in the form each breakpoint calls for, so a layout is written
 * once and adapts as the site's layout pages ask. The components they wrap
 * are used unchanged.
 *
 * @see https://m3.material.io/foundations/layout/layout-overview
 * @since 0.4.0
 */

/**
 * A dialog that is full-screen in compact windows and basic from medium up.
 *
 * @category components
 * @since 0.4.0
 */
export * as AdaptiveDialog from "./components/AdaptiveDialog/AdaptiveDialog.ts"
/**
 * A choice of actions from a button: a bottom sheet in compact windows and a
 * menu from medium up.
 *
 * @category components
 * @since 0.4.0
 */
export * as AdaptiveMenu from "./components/AdaptiveMenu/AdaptiveMenu.ts"
/**
 * The window size classes (five widths, three heights), a foldable's posture,
 * the pane scaffold directive, and the headless `Adaptive` that follows them.
 *
 * @category utils
 * @since 0.4.0
 */
export * as Breakpoint from "./Breakpoint.ts"
/**
 * Items in a grid of one column in compact windows and as many as fit from
 * medium up.
 *
 * @category components
 * @since 0.4.0
 */
export * as FeedLayout from "./components/FeedLayout/FeedLayout.ts"
/**
 * A list and its selected item's details: one pane at a time, or side by side.
 *
 * @category components
 * @since 0.4.0
 */
export * as ListDetailPaneScaffold from "./components/ListDetailPaneScaffold/ListDetailPaneScaffold.ts"
/**
 * The drag handle between two panes and the widths it snaps to.
 *
 * @category utils
 * @since 0.4.0
 */
export * as PaneExpansion from "./PaneExpansion.ts"
/**
 * One set of destinations as a navigation bar, a collapsed rail or an
 * expanded rail, around the page's content.
 *
 * @category components
 * @since 0.4.0
 */
export * as NavigationSuiteScaffold from "./components/NavigationSuiteScaffold/NavigationSuiteScaffold.ts"
/**
 * Main content with a supporting pane below it or beside it.
 *
 * @category components
 * @since 0.4.0
 */
export * as SupportingPaneScaffold from "./components/SupportingPaneScaffold/SupportingPaneScaffold.ts"
