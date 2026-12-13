# Lists: Accessibility

## Use cases

People should be able to do the following with assistive technology:

- Navigate to a list item
- Select a list item

## Indicate selection with more than color

To make selected items clear for everyone, don't rely on color as the only visual cue. 

Use an additional indicator that an item is selected such as:

- Radio buttons or checkboxes
- Leading or trailing icons
- A visual style not related to color, like underlined text

![A selected list item with a colored background, and a check as the leading icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif14iza-01.png?alt=media)

Use two visual cues to show a list item is selected, like a leading checkmark and filled color

## Interaction & style

### Touch

When a person taps on a list item, a touch ripple appears, indicating interaction feedback.

[video: A 3-item list shows a touch ripple animation as the second item is tapped and selected.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1hthv-GM3%20-%20Expressive%20-%20Accessibility%2002%20-%20v01.mp4?alt=media)

A ripple appears when a person taps on a list item to select it

### Cursor

When hovered, the hover state provides a visual cue that a list item is interactive.

![A list with the second item visually altered while hovered over, with a cursor and darker fill.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1lpwx-03.png?alt=media)

Cursor: Hover

![Selected list item with cursor, colored fill, and checked box.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1n85t-04.png?alt=media)

Cursor: Selected

### Keyboard & switch

When a person tabs to a single-action list, a focus indicator appears, providing a visual cue that the first list item is now focused and action can be taken.

When a person interacts with the focused list item via **Space** or **Enter**, the action is performed.

[video: A focus indicator appears on the first item of a 3-item list, which is then selected.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1rzoz-GM3%20-%20Expressive%20-%20Accessibility%2005%20-%20v01%20with%20Keyboards.mp4?alt=media)

**Tab** key navigates to the list. **Space** or **Enter** keys activate items.

### Swipe

List items that can be swiped should include alternative ways to access hidden actions, such as a **more** icon.   
  
Swipe alternatives can be:

- Single tap
- Double tap
- Long press
- Other single-point interactions

![A list item has a “more” button selected to reveal additional actions.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmshqfb4p-07-key04.png?alt=media)

List items can reveal more actions from swiping or using an accessible secondary action such as a double tap

## Focus

### Single-action lists

The first element in a list should always receive focus, unless the list has a selected element. In that case, focus should go to the selected list item instead.  
  
After an element is focused, a person should be able to navigate within the list using arrow keys.

![The first list item is automatically focused.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1yik5-08.png?alt=media)

**Tab** key focuses on the first item or the selected item

![A second list item focused using an arrow key.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1z0du-09.png?alt=media)

**Arrow** keys navigate up and down through list items

All list items must be able to be activated using the **Space** or **Enter** key.   
  
[More on single-action lists](https://m3.material.io/components/lists/guidelines#3e45f939-457a-44a8-8551-a2354c521d26)

![List item with focus indicator and filled checkbox, selected using the Space or Enter key.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif21ldt-10.png?alt=media)

**Space** or **Enter** keys activate an element in a list

### Multi-action lists

Multi-action list items contain a primary action and at least one secondary action.   
  
The list item as a whole isn't selectable; only the individual actions are.

 A person should be able to use a keyboard to:

- **Tab** to the list item, which focuses the first element
- Move between between all focusable elements in the list using the arrow keys
- Activate a focused element using **Space** or **Enter**

[More on multi-action lists](https://m3.material.io/components/lists/guidelines#db85439b-0e67-43b0-a2dc-61395738af64)

![The first element in a multi-action list is focused automatically.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8um9bl-11-VQA.png?alt=media)

**Tab** brings the focus to the first action

![The list action, a bookmark, is focused using the Down or Right arrow.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8uomf0-12-VQA.png?alt=media)

**Down** and **Right** arrow keys move focus to the next action of the list item, or to the first action in the next item

![A trailing bookmark icon is focused in the second list item.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8uwmgu-13-VQA.png?alt=media)

**Up** and **Left** arrow keys move focus to the previous action of the list item

![Label text and supporting text of the second list item is in focus using the Up or Left arrow.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8v0dqs-14-VQA.png?alt=media)

If the focus is on a list item’s first action, the **Up** and **Left** arrows move focus back to the last action of the previous item

![The Space or Enter key activates an overflow menu on a list item.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8v14y1-15-VQA.png?alt=media)

The **Space** or **Enter** key activates a selected action in a list

## Keyboard navigation

| **Keys**                  | **Actions**                                                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Tab**                   | To move focus to the first list item, last list item, or outside of the list component                                              |
| Down and right arrow keys | Moves to the next element in the list; if the focused element is the last in the list, it wraps back to the top of the list         |
| Up and left arrow keys    | Moves to the previous element in the list; if the focused element is the first in the list, it wraps back to the bottom of the list |
| **Space** or **Enter**    | To select a list item not yet selected                                                                                              |

## Labeling elements

Accessibility labels are used with assistive devices like screen readers.

The accessibility label for a list item is typically the same as the **label text** and **supporting text**.

Some labels, roles, and states are [dependent on platform](https://m3.material.io/components/lists/accessibility#09e32b7d-78a1-45c1-be12-4c6646cfe1d1).

![List item selected to show label of “Bread, sourdough or wheat”.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif3ecf9-16.png?alt=media)

A list item’s **label text** and **supporting text** is used for its accessibility label

### Platform-specific labels

#### Single-select lists

| **Trait**  | **Web**                                                                                       | **Android Views (MDC-Android)**                | **Jetpack Compose**                            |
| ---------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| Aria label | Container label: Should describe selection typeList item: Should match the visible label text | List item: Should match the visible label text | List item: Should match the visible label text |
| Role       | Container: List box List item: Option                                                         | List item: Radio button                        | List item: Radio button                        |
| State      | Selected or Not-selected                                                                      | Checked or Not-checked                         | Checked or Not-checked                         |

#### Multi-select lists

| **Trait**  | **Web**                                                                                       | **Android Views (MDC-Android)**                | **Jetpack Compose**                            |
| ---------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| Aria label | Container label: Should describe selection typeList item: Should match the visible label text | List item: Should match the visible label text | List item: Should match the visible label text |
| Role       | Container: List box List item: Option                                                         | List item: Checkbox                            | List item: Checkbox                            |
| State      | Selected or Not-selected                                                                      | Checked or Not-checked                         | Checked or Not-checked                         |

On web, a list container’s accessibility label describes the type of selection that can be made, and the role is **List box**.

![A list container is selected, showing a label of “Select either bread, pita, or rice” and role of “List box.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8wfvkj-17.png?alt=media)

On web, a list container’s role is **List box**

On Jetpack Compose, the role applies to the list item as a whole.

If a list isn't selectable, the label text is read out without a role.

![A selected list item shows a label of “Bread, sourdough, or wheat” and role of “Checkbox.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8wgxsf-18.png?alt=media)

When selectable, the role **Checkbox** applies to the entire list item on Jetpack Compose

On Android Views (MDC-Android), components contained within the list should be labeled according to that component’s specific guidelines:

- [Checkbox](https://m3.material.io/components/checkbox/accessibility)
- [Radio button](https://m3.material.io/components/radio-button/accessibility)

![Checkbox of a selected list item shows label of “Bread, sourdough or wheat” and role of “Checkbox.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif3mprn-19.png?alt=media)

On Android Views (MDC-Android), the accessibility label and role are applied to the interactive component by default
