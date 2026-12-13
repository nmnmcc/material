# Chips: Accessibility

## Use cases

People should be able to do the following with assistive technology:

- Use a chip to perform an action
- Navigate to a chip
- Activate a chip

## Interaction & style

The chip label needs at least 3:1 contrast with the background.

![UI with chip label that passes 3:1 contrast.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdg9b9w-01.png?alt=media)

High contrast helps differentiate chips clustered together

### Reflow methods

When there are too many chips to fit on one row, provide a way to display them all at once and avoid scrolling. 

**Reflow method:** Use a button as a leading element to reflow the horizontal set. This should shift down the content below and make room for all chips to show.

[video: Selecting a filter chip pushes chips previously reachable only by scroll below, making them all visible.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4c1yw-GM3_Chips_Guidelines_07_IA_v01.mp4?alt=media)

The **Show all** button is used to reflow the set, displaying all chips at once and pushing down the content below

**Menu method:** Create a leading button to preview all chip categories in a menu. Use this option to avoid shifting the position of the content below.

[video: Selecting a filter button produces a menu displaying all previously hidden categories.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4cs1u-GM3_Chips_Guidelines_08_IA_v01.mp4?alt=media)

The **Show all** leading button shows a menu of chip options, keeping the place of content below

### Avoid applying density by default

Don't apply density to chips by default — this lowers their targets below the standard 48x48 CSS pixels. Instead, provide a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

## Keyboard navigation

| Keys                        | Actions                                           |
| --------------------------- | ------------------------------------------------- |
| **Tab**                     | Moves focus to an enabled chip or chip set        |
| **Space** or **Enter**      | Activates, selects, or deselects the focused chip |
| **Backspace** or **Delete** | Removes currently focused input chip              |
| **Arrows**                  | Moves focus between chips                         |

## Labeling elements

The accessibility label for a chip is the chip's label text. Additional actions, like **Remove**, are labeled separately.

Chips should use a **Button** role, with the exception of single-select chips, which should use a **Radio button** role.

![Accessibility label for a chip is the same as the label text: “Hard.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6lsef2-04.png?alt=media)

The role for single-select chips is **Radio button**

### Selection

**Space** or **Enter** toggles selection on the focused chip.

- Single-select chip sets: Only one chip can be selected at a time. Selecting another chip from the set deselects the current one.
- Multi-select chip sets: Multiple chips can be selected at once from the group. They must be focused, and selected, one at a time.

![A multi-select chip for “Slides” has an accessibility label of “Slides” and role of “Button.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6lstu4-05.png?alt=media)

While multiple chips can be selected, only one can be in focus

### Input chip remove action

There are two ways to remove an input chip:

- Focus and select the trailing close chip.
- Press the **Delete** key to remove the entire chip.

![A focused remove action within a chip.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdgmea9-06.png?alt=media)

Focus and select the trailing close icon as a second way to delete input chips

### Showing chip interactivity

Material requires that chips use a secondary indicator to show that they are interactive in context, allowing users with low vision and cognitive disabilities to see them.   
  
Use one of the following methods: 

- Add a label before the chip group suggesting interaction, such as **Select type**

![Label saying “Select type” above a series of chips, with “Extra soft” selected.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7orxd0-09.png?alt=media)

Labels introducing a chip group can indicate that they are selectable

- Provide interactive page context, such as **Filter results**, indicating chips can be selected to narrow results

![Page context saying “Filter results” above chips listing different categories.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0i6r-10.png?alt=media)

Page context can indicate how search results will be narrowed by selecting chips

- Use the **outline** color role, instead of **outline variant**, to ensure a minimum 3:1 contrast
- Include an interactive chip label, such as **Turn on lights**, or leading icon

![Chips using darker outline to enhance contrast.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7ot1xs-11.png?alt=media)

Chips can show they are interactive with a darker outline color stroke

![A chip labeled “Turn on lights” with a leading icon related to lights.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0649-11%20(1).png?alt=media)

Chips can also use a leading icon or label to show interactivity
