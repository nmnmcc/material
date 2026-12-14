# Charts: Specs

## Anatomy

Cartesian charts (line, area, bar, scatter, bubble):

1. Title (optional)
2. Legend
3. Value axis labels
4. Gridlines
5. Plot
6. Marks: line, area, bar, point or bubble
7. Category axis labels
8. Crosshair or state layer of the active position
9. Tooltip

Radial charts (pie, doughnut, polar area, radar):

1. Title (optional)
2. Legend
3. Slices, or the radar's polygons and points
4. Radial grid and its labels (polar area, radar)
5. Center label (doughnut, optional)
6. Tooltip

## Tokens & specs

[tokens: md.comp.chart]

## Color

A single-series chart wears `primary` by default so it follows the app's theme. Charts with two or more series, and slice charts (pie, doughnut, polar area), wear the chart palette: eight custom color roles, each a tonal palette of one hue at chroma 60 (HCT), with tones for light, dark and high-contrast schemes ([define custom color roles](https://m3.material.io/styles/color/advanced/define-new-colors)). Series take them in this order and keep them when others are hidden.

| Role    | Hue | Light tone | Dark tone | Light high-contrast | Dark high-contrast |
| ------- | --- | ---------- | --------- | ------------------- | ------------------ |
| Color 1 | 265 | 44         | 68        | 32                  | 82                 |
| Color 2 | 60  | 50         | 58        | 36                  | 74                 |
| Color 3 | 180 | 44         | 76        | 36                  | 88                 |
| Color 4 | 25  | 42         | 62        | 22                  | 72                 |
| Color 5 | 295 | 50         | 76        | 36                  | 72                 |
| Color 6 | 95  | 40         | 76        | 28                  | 86                 |
| Color 7 | 330 | 46         | 62        | 32                  | 72                 |
| Color 8 | 145 | 40         | 58        | 22                  | 72                 |

Every role stays at least 3:1 against every Material surface role (including `surface-container-highest`, `surface-dim` and `surface-bright`), and at least 7:1 against `surface` (5:1 against every surface role) in high contrast (`prefers-contrast: more`). Adjacent roles—including the wrap-around pair (Color 8 and Color 1) of radial charts—stay apart under protanopia, deuteranopia and tritanopia (OKLab ΔE ≥ 8 under both Machado and Viénot models) in all four schemes. They are not harmonized, so a series keeps its color in every scheme. A series or slice may take any palette slot or Material color role instead.

Everything else wears system roles:

| Element               | Role                                  |
| --------------------- | ------------------------------------- |
| Title                 | On surface                            |
| Axis and legend text  | On surface variant                    |
| Gridlines             | Outline variant                       |
| Zero line, crosshair  | Outline                               |
| Gaps and point rings  | Surface (or container via `--md-chart-surface`, set by `Card`) |
| Tooltip container     | Surface container                     |
| Tooltip values        | On surface                            |
| State layer           | On surface                            |

Text never wears a series color: a key beside it carries the identity.

## Measurements

| Element                         | Value                                          |
| ------------------------------- | ---------------------------------------------- |
| Plot height (cartesian)         | 240dp                                          |
| Plot size (radial)              | 240dp                                          |
| Title to legend, legend to plot | 8dp                                            |
| Legend item height              | 32dp, touch target 48dp; 8dp row gap when wrapped |
| Legend item padding             | 12dp, 8dp between key and label                |
| Legend key                      | 12dp, corner extra small (bar, area, slices) or full (lines, points, bubbles) |
| Axis label to plot              | 8dp                                            |
| Gridline, zero line, crosshair  | 1dp                                            |
| Line                            | 2dp, round joins and caps                      |
| Point                           | 8dp, ring 2dp; 12dp in a 3dp ring while active |
| Point hit target                | 24dp (WCAG 2.2 AA minimum for dense point plots; sparse controls keep 48dp) |
| Area fill opacity               | 12%; 38% stacked                               |
| Bar thickness                   | 64% of the category, at most 24dp a bar        |
| Bar corner                      | 4dp at the data end, square at the baseline    |
| Gap between bars and segments   | 2dp                                            |
| Bubble                          | Area proportional to size, 4dp to 24dp radius, ring 2dp; drawn largest first |
| Slice gap                       | 2dp between slices; none on a single full slice |
| Doughnut hole                   | 50% of the radius                              |
| Active slice offset             | 8dp outward                                    |
| Radar and polar labels to grid  | 8dp; polar ticks centered on the 12 o'clock seam, radar ticks on the first sector bisector |
| Tooltip                         | 8dp from the datum; padding 12dp 16dp; corner medium; elevation 2; at most `min(312dp, plot width)` wide |
| Tooltip row                     | 20dp; key 12dp × 3dp, corner full; 8dp gaps    |

## Typography

| Element         | Type role    |
| --------------- | ------------ |
| Title           | Title medium |
| Legend label    | Label large  |
| Axis labels     | Body small   |
| Tooltip subhead | Title small  |
| Tooltip label   | Body medium  |
| Tooltip value   | Label large  |
| Doughnut center | Headline small over body small |

Axis and tooltip numbers use tabular figures.

## States

| State   | Mark                                                                 |
| ------- | -------------------------------------------------------------------- |
| Enabled | As above                                                             |
| Active  | Line and area: crosshair, points grow to 12dp. Bar: 8% state layer over the category. Point: grows to 12dp in a 3dp ring. Bubble: ring grows to 3dp. Slice: moves 8dp outward. Radar: spoke darkens to outline, points of the axis grow to 12dp |
| Hidden  | The series fades out (lines and areas collapse toward the baseline; bars and slices close); its legend key becomes a 2dp ring and its label is struck through. The last shown legend item is `aria-disabled="true"` |
| Focused | 3dp secondary focus ring 2dp outside the plot                        |

## Motion

| Change                          | Spring           |
| ------------------------------- | ---------------- |
| Marks enter from the baseline, the center, radius 0 or zero angle | Default spatial (clamped where overshoot would invert radius or wrap 360°) |
| Marks move to new data or scale | Default spatial  |
| Active point, bubble ring, slice offset | Fast spatial |
| Series hidden or shown          | Default effects  |
| Color, state layer, crosshair, active spoke, tooltip | Fast effects |

With reduced motion, marks take their place at once and fade in on the default effects spring.
