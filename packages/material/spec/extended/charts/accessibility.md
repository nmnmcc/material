# Charts: Accessibility

## Use cases

People should be able to do the following using assistive technology:

- Learn what the chart shows from its name
- Read every value, without the chart's picture
- Move through the data with a keyboard and hear each datum
- Hide and show series

## Interaction & style

The plot is one tab stop, a group named by the chart's label with the role description `"chart"` (overridable for localization via `roleDescription`). The picture is hidden from assistive technology; a table of every value, captioned by the label, is read in its place. Its corner cell is a `<td>`, never an empty `<th>`.

| Keys                      | Action                         |
| ------------------------- | ------------------------------ |
| Right arrow, Down arrow   | Next visible datum or position |
| Left arrow, Up arrow      | Previous visible datum or position |
| Home, End                 | First, last visible            |
| Escape                    | Clear the active datum (passes through when none is active) |

The active datum is announced politely when the keyboard moves it. Keyboard navigation skips hidden series and empty slices.

On touch devices, tapping a datum activates its tooltip without dismissing on lift; tapping the same datum again or blurring clears it.

Legend items are toggle buttons inside a group named `"Legend"` (overridable via `legendLabel`), whose pressed state is `"shown"`. When only one toggleable series remains shown, its button carries `aria-disabled="true"` so users know it cannot be hidden.

The coordinate plot stays left-to-right in RTL languages (per Material 3 bidirectionality guidelines), while text layers—title, legend, tooltip, center label and axis labels—preserve document direction and bidirectional text order.

Every palette role keeps 3:1 contrast against every Material surface role (and 7:1 on `surface` in high contrast), and identity never rests on color alone: the legend names each series and the tooltip names the series of each value.

In forced colors, gridlines, axis text and the tooltip take system colors, and marks keep the palette.
