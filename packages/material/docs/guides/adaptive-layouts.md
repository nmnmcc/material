---
title: Adaptive layouts
description: Write a layout once and let it follow Material's window size classes and postures, with the navigation, panes, dialogs and menus each one calls for.
order: 6
---

# Adaptive layouts

Material layouts adapt to the window at five width
[breakpoints](https://m3.material.io/foundations/layout/breakpoints), three
height classes and, on foldables, the device's posture. From one class to the
next, a layout can change its navigation, its panes, its margins and the form
of some components. `@nmnmcc/material/adaptive` makes
those changes for you. You describe the layout once, and each wrapper draws the
standard components in the form the window calls for. The components inside
are the library's own, unchanged.

```ts
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/adaptive/styles.css"
```

Each wrapper is also a module of its own, such as
`@nmnmcc/material/adaptive/NavigationSuiteScaffold`.

The examples on this page follow the window, not the box they are drawn in.
Resize the window to see them change.

## Breakpoints

| Breakpoint   | Width       | Margins | Panes                      | Navigation                                       |
| ------------ | ----------- | ------- | -------------------------- | ------------------------------------------------ |
| `compact`    | under 600dp | 16dp    | 1                          | Navigation bar                                   |
| `medium`     | 600–839dp   | 24dp    | 1, or 2 split 50/50        | Collapsed rail (expands over the page), or a bar |
| `expanded`   | 840–1199dp  | 24dp    | 2, with a 360dp fixed pane | Collapsed rail (expands beside the page)         |
| `large`      | 1200–1599dp | 24dp    | 2, with a 412dp fixed pane | Collapsed rail (expands beside the page)         |
| `extraLarge` | 1600dp up   | 24dp    | 3, with a 412dp fixed pane | Collapsed or expanded rail                       |

Extra-large windows can show a third pane: a standard side sheet, at most
400dp wide (see [A third pane](#a-third-pane)).

The window's height has three classes too, at the bounds the breakpoints page
links (Compose's `WindowSizeClass`). They adjust the layout when the window is
unusually short or tall:

| Height class | Height      | What changes                                                                   |
| ------------ | ----------- | ------------------------------------------------------------------------------ |
| `compact`    | under 480dp | A bar replaces the rail; dialogs are full-screen                               |
| `medium`     | 480–899dp   | The width decides                                                              |
| `expanded`   | 900dp up    | A single-pane window stacks two panes (the supporting pane below the main one) |

`@nmnmcc/material/adaptive/Breakpoint` holds these values: `breakpointOf`,
`heightBreakpointOf`, `windowMargin`, `paneSpacer` (24dp), `fixedPaneWidth`,
`panesAt`, `mediaQuery` and `heightMediaQuery`. The stylesheets use the same
media queries as the components. The first paint is therefore right before any
script runs, including on a page rendered on the server.

### Foldables

On a foldable, the window is split into segments by the hinge, and the device
reports whether it is folded. The components read both, through Viewport
Segments and Device Posture, as Compose reads `WindowLayoutInfo`:

- **Book posture.** A vertical hinge splits two panes at the hinge, so no
  content falls into the fold.
- **Tabletop posture.** A horizontal hinge with the device half open puts the
  navigation in a bar, within reach on the lower half. A single-pane window
  stacks its two panes, one on each half.

Engines without these APIs report one flat segment, and layouts follow the
width and height alone. `hingePolicy` chooses which hinges panes avoid, as
Compose's `HingePolicy`: separating ones by default, every one, occluding
ones only, or none.

`paneScaffoldDirective(window)` is Compose's `calculatePaneScaffoldDirective`:
how many panes fit across and down, their spacers, preferred sizes and the
hinge bounds to avoid. The pane scaffolds use it, and so can your own layouts.

## Navigation suite

`NavigationSuiteScaffold` takes three to five destinations and places them
around your content. Compact windows get a navigation bar with the FAB above
it. From medium windows up, they get a collapsed navigation rail with the FAB
in it. A window under 480dp high, or a foldable in the tabletop posture, gets
a bar of horizontal items instead, as Compose's `navigationSuiteType` does. The rail's menu button expands it: over the page in medium windows,
beside it from expanded windows up. With `expandFrom: "extraLarge"`, the rail
opens expanded in extra-large windows.

::Example{id="guides-adaptive-layouts/navigation-suite"}

- `scroll: "page"` lets the document scroll instead of the content, as a
  website's pages do. The rail stays in view, and so does the bar.
- `hideNavigation` hides the navigation on secondary pages, as long as a back
  button leads to the primary one.
- `railFooter` places the `railFooter` slot at the bottom of the rail.
  `fab.float: false` keeps the FAB to the rail. Together they let a top app bar
  carry those actions in compact windows.

## Panes

### List-detail

`ListDetailPaneScaffold` shows a list and the details of its selected item. A
single-pane window shows one pane at a time: the list, or the detail with a
back action. From expanded windows up, it shows both, with the selection in
the list and a placeholder while nothing is selected. Your closures get what
differs between the two cases:

- `pane.selected`: the item to show as selected. It is `null` while the list
  shows alone.
- `pane.back`: a back action for the detail's top app bar. It is `undefined`
  beside the list.

When one pane replaces the other, focus moves to the pane that now shows. Each
pane keeps its scroll position.

#### Back

In a single-pane window, the detail is a step the reader can go back from. The
browser's back button, the system back gesture and Escape (any close request)
return to the list, as Compose's `NavigableListDetailPaneScaffold` does, and
send `onBack`. The scaffold adds a history entry while the detail shows alone
and takes it away when it leaves, so the history keeps no step that leads
nowhere. Engines report only the end of a back gesture, not its progress, so
the pane leaves when the gesture is released.

#### A third pane

`extra` is a third pane for details of the details, as Compose's `extraPane`.
Extra-large windows show it beside the list and the detail as a standard side
sheet, at most 400dp wide. Narrower windows show it in place of the list, or
alone in a single-pane window, with a back action that sends `onCloseExtra`.
`extraOpen` says whether it shows.

#### Resizing

With `resizable: true`, a drag handle stands between the two panes. Drag it to
resize them; on release, they snap to the nearest of the scaffold page's
widths: the list collapsed, 360dp, 412dp, half and half, or the list across
the whole width. A fling snaps to the next width in its direction, and a tap
moves to the next wider one. The handle is a `separator`: the arrow keys, Home
and End move it, and Enter moves it as a tap does.

The width persists, as the site asks for list-detail layouts: keep the
`expansion` that `onResize` gives you, and give it back. `anchors` replaces
the widths.

### One choice for medium windows

Medium windows show one pane by default. Low-density content, such as
settings, can take two panes of 50% each. Two panes then want a navigation bar
rather than a rail, so they keep the full width. Make the choice once, as a
`MediumPanes` value, and give it to both:

```ts
const medium: MediumPanes = "split"

NavigationSuiteScaffold(h, {
  props: { label: "Settings", value, destinations, medium },
  slots: { content: ListDetailPaneScaffold(h, { medium, selected, list, detail, onBack }) },
  onEmit: { RequestedSelect: ({ value }) => Message.Selected({ value }) }
})
```

### Supporting pane

`SupportingPaneScaffold` places supporting content below the main pane in
compact and medium windows. In a tall window, or in the tabletop posture, the
supporting pane takes the lower part, 420dp or half the height, and each pane
scrolls on its own. From expanded windows up, it places it beside the main
pane, at 360dp, or 412dp from large up, on the `side` you choose.

With `resizable: true`, a drag handle resizes the panes as in list-detail, but
for the moment only: the panes return to their widths once they no longer
stand side by side, as the site asks for supporting panes. `extra` adds a
third pane, as in list-detail.

::Example{id="guides-adaptive-layouts/supporting-pane"}

### Feed

`FeedLayout` stacks its items in one column in compact windows. From medium
windows up, it fits as many columns of at least `minItemWidth` as the window
allows. Items are 8dp apart, the most the card specs allow. To make an item
take a whole row, give it `.attrs(feedRow)`.

::Example{id="guides-adaptive-layouts/feed"}

## Dialogs and menus

Some components change form with the window:

- `AdaptiveDialog` is a full-screen dialog in windows of compact width or
  height and a basic dialog otherwise. You give its actions by role, and each
  variant places them where it should.
- `AdaptiveMenu` offers a choice of actions as a bottom sheet in compact
  windows and as a menu from medium windows up.

If the window crosses a class while one is open, it changes form and stays
open.

::Example{id="guides-adaptive-layouts/menu-and-dialog"}

## Your own adaptive views

`Adaptive` is a headless component that follows the window: `breakpoint`,
and `window` with its height class and posture. Apply its `root` part to the
element its closure draws. The window is then read before the first paint, so
the first frame is already drawn for it:

```ts
Adaptive(h, {
  view: (adaptive) =>
    adaptive.root(h.section).children(isAtLeast(adaptive.breakpoint, "expanded") ? wide(h) : narrow(h))
})
```

Prefer CSS when only the geometry changes. Use the ranges of `mediaQuery`, as
the library's stylesheets do, so CSS and components switch at the same width:

```css
@media (600px <= width < 840px) {
  .my-pane {
    padding-inline: 24px;
  }
}
```
