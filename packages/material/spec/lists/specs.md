# Lists: Specs

## Variants

### Expressive lists

Use the expressive list variant for more flexible styling, highlighted selection states, and customizable slots.

![2 expressive lists: a photos list on a tablet, and a song list on mobile.](img/specs-00.png)

An **expressive list** has a segmented style and round corners

### Baseline lists

Baseline lists are still available to use, but don’t have the latest visual style, selection treatment, and slot functionality.  
  
On web, expressive lists are built on top of baseline lists.

[See baseline list specs](https://m3.material.io/components/lists/specs#94cf7f4d-fe29-4fab-9aae-a99e9b754329)

![3 baseline list items with square corners.](img/specs-01.png)

**Baseline list items** have square corners and standard colors

| **Variants**       | **M3**    | **M3 Expressive**                              |
| ------------------ | --------- | ---------------------------------------------- |
| Lists (expressive) | \--       | Available                                      |
| Lists (baseline)   | Available | Not recommended. Use expressive lists instead. |

## Configurations

### Styles

The standard and segmented styles are a visual choice, and don’t affect a list’s behavior.

![A standard list and segmented list in dark mode.](img/specs-02.png)

1. Standard
2. Segmented

### List selection

A list can have only one selection mode at a time. For example, a single-action list can change to a multi-select list, but can’t be both at once.

![A single-action list with 4 items and no additional actions.](img/specs-03.png)

In a **single-action list**, each item is a single tappable area

![A list with 4 items. Each item has 2 trailing icons for additional actions.](img/specs-04.png)

**Multi-action list** items include a primary action, and one or more secondary actions

![A list with radio buttons and 1 item selected.](img/specs-05.png)

A **single-select list**

![A list with checkboxes and 2 items selected.](img/specs-06.png)

A **multi-select list**

### List interactions

Lists can:

- [Expand and collapse](https://m3.material.io/components/lists/guidelines#90a236ee-b587-4361-8911-34006f25a6f1)
- [Swipe to reveal](https://m3.material.io/components/lists/guidelines#01204f7d-ce32-4739-aece-e95db24858c9)\*

[More on list interaction accessibility](https://m3.material.io/components/lists/accessibility#a6f937f5-3e1f-4db4-ba35-ac6dd9fef140)

[video: 1 list item expands into a list with 6 items, then collapses.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmshrflwe-GM3%20-%20Expressive%20-%20Specs%2008%20-%203P%20-%20v01%20(2).mp4?alt=media)

A list can **expand** to include multiple items

![A list item is swiped, and reveals 3 more actions.](img/specs-07.png)

A list item can be **swiped** to reveal more actions

| **Category**    | **Configuration**                                       | **M3**    | **M3 Expressive** |
| --------------- | ------------------------------------------------------- | --------- | ----------------- |
| Styles          | Standard                                                | Available | Available         |
| Styles          | Segmented                                               | \--       | Available         |
| Selection modes | Single-action, multi-action,single-select, multi-select | Available | Available         |
| Interactions    | Expand, swipe\*                                         | Available | Available         |

\* Swipe-to-reveal interactions are only available on Android Views

## Tokens & specs

Use the table's menu to select a token set. The **common** set combines baseline tokens with new expressive shapes and sizes. The **expand** set has tokens for the expand interaction. [Learn about design tokens](https://m3.material.io/foundations/design-tokens/overview)

[tokens: md.comp.list, md.comp.list.reveal, md.comp.list.reorder, md.comp.list.expand]

## Anatomy

![Diagram with 10 elements that can be included in lists.](img/specs-08.png)

Container and label text are required. All other elements are optional:

1. Container
2. Overline
3. Label text
4. Trailing text
5. Supporting text
6. Trailing icon
7. Divider
8. Leading avatar
9. Leading icon
10. Leading media - image or video

### Flexibility & slots

The [M3 Design Kit](https://www.figma.com/community/file/1035203688168086460) includes lists with custom slots for designing flexible item layouts. Think of a custom list as a container with three different slots: leading, content, and trailing. Each slot can hold a different element.

#### **Slot accessibility**

Slots are not accessible by default. Consider the following:

- Elements must follow the rules, structure, and interaction patterns for lists
- Use standard list item padding
- Target size must be at least 48x48dp
- Don't add interactive elements that make the list item difficult to navigate, especially for people using screen readers

[More on required accessibility guidelines](https://m3.material.io/components/lists/accessibility#538f23f7-689c-4516-bfc8-5f6933a43f5e)

![A diagram with leading, content, and trailing slots.](img/specs-09.png)

Reserve the use of slots for use cases that maintain the list’s accessibility and functionality

1. Leading slot
2. Content slot
3. Trailing slot

warning

Caution:

Slots require custom code implementation that you must create and maintain

The **leading** and **trailing** slot positions must be a smaller width than the **content** section.

1\. **Leading slots** can contain:

- Elements: Avatar, checkbox, icon, image, radio button, switch, or video thumbnail
- Customizations: Badge\* or larger image

2\. **Content slots** must be the largest-width slot and can contain:

- Default content: Label text, supporting text
- Optional add-ons: Badge\*, icon, in-line label, or more text elements
- Avoid long lines of text to preserve readability

  
3\. **Trailing slots** can contain:

- Elements: Checkbox, icon, icon button, radio button, or switch
- Trailing text

\* Adding badges isn't supported on web

![Slot diagram showing slot placement in the middle of the list.](img/specs-10.png)

The content slot must be the largest section, placed in the middle of the list item

#### Selection lists

For selection lists, use only one selection interaction per list item.

![A selected list item with a checkmark in the leading slot.](img/specs-11.png)

Use only one selection interaction per list item

![A selected list item with both a checkmark in the leading slot and a bookmark in the trailing slot.](img/specs-12.png)

Don't use multiple selection interactions in one item

## Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![10 list element color roles in light mode and dark mode.](img/specs-13.png)

List color roles used for light and dark themes:

1. Surface
2. On surface variant
3. On surface
4. On surface variant
5. On surface variant
6. On surface variant
7. Outline variant
8. Primary container
9. On primary container
10. On surface variant

## States

States are visual representations used to communicate the status of a component or an interactive element. [Learn more about interaction states ](https://m3.material.io/m3/pages/interaction-states/overview)[More on list focus](https://m3.material.io/components/lists/accessibility#f7e067e1-722f-40c5-a95a-63929869bf3e)

### Default list items

![6 default list states in light and dark mode.](img/specs-14.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

### Selected list items

![6 selected list states in light and dark mode.](img/specs-15.png)

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

## Measurements

![Size and padding measurements for list items.](img/specs-16.png)

List item alignment, padding, and size measurements. The icon button height is dynamic, and automatically adjusts to fill the list item height.

### Shape morphing

When a list item is selected, the corner shape changes to highlight the active item:

- Unselected corner radius: 4dp inner, 16dp outer
- Selected corner radius: 16dp

![A 3-item list. The middle item is unselected, with a 4dp corner radius.](img/specs-17.png)

Unselected list items have a 4dp inner corner radius, and 16dp outer corner radius

![A 3-item list. The middle item is selected, with a 16dp corner radius.](img/specs-18.png)

Selected list items have a 16dp corner radius all around

## List (baseline)

The baseline list variant is available and continues to work in existing products. However, the [expressive list](https://m3.material.io/components/lists/specs#ebf87f58-d5bf-4cb5-a856-d2bb104eec4d) variant is recommended for new designs.

### Tokens & specs

Baseline list tokens are in the **common** token set. Note: This set also includes several expressive tokens.

[tokens: md.comp.list, md.comp.list.reveal, md.comp.list.reorder, md.comp.list.expand]

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/foundations/design-tokens/overview)

![9 baseline list element color roles in light and dark mode.](img/specs-19.png)

List color roles used for light and dark themes:

1. Surface
2. On surface
3. On surface variant
4. On surface variant
5. On surface variant
6. Outline variant
7. Primary container
8. On primary container
9. On surface variant

### States

States are visual representations used to communicate the status of a component or interactive element.

![6 baseline list states in light and dark mode.](img/specs-20.png)

1\. Enabled

2\. Disabled

3\. Hovered

4\. Focused

5\. Pressed

6\. Dragged

### Layout

#### One-line lists

![Alignment, padding, and size specifications for baseline list items with 1 line of text.](img/specs-21.png)

Baseline one-line list alignment, padding, and size measurements

![Measurements for a 3-item list with 1 line each.](img/specs-22.png)

Baseline list item measurements and padding

#### Two-line lists

![Alignment, padding, and size specifications for baseline list items with 2 lines of text.](img/specs-23.png)

Baseline two-line list alignment, padding, and size measurements

![Measurements for a 3-item list with 2 lines each.](img/specs-24.png)

Baseline list item measurements and padding

#### Three-line lists

![Alignment, padding, and size specifications for baseline list items with 3 lines of text.](img/specs-25.png)

Baseline three-line list alignment, padding, and size measurements

![Measurements for a 3-item list with 3 lines each.](img/specs-26.png)

Baseline list item measurements and padding

| Attribute                                                           | Value  |
| ------------------------------------------------------------------- | ------ |
| Label alignment                                                     | Center |
| Label alignment when height is 88dp or taller                       | Top    |
| Label left padding                                                  | 16dp   |
| Leading element alignment (vertical)                                | Center |
| Leading element alignment (vertical) when height is 88dp or taller  | Top    |
| Leading element left padding                                        | 16dp   |
| Leading icon alignment (vertical)                                   | Top    |
| Leading icon top padding                                            | 8dp    |
| Leading icon top padding when height is 88dp or taller              | 12dp   |
| Trailing element alignment (vertical)                               | Center |
| Trailing element alignment (vertical) when height is 88dp or taller | Top    |
| Trailing element left padding                                       | 16dp   |
| Trailing element right padding                                      | 24dp   |
| Padding above/below divider                                         | 0dp    |
| Targets                                                             | 48dp   |
| Divider full-width                                                  | 100%   |
| Divider inset left padding                                          | 16dp   |
| Divider inset right padding                                         | 24dp   |

### Configurations

#### Leading avatar

![1, 2, and 3-line list items with and without a leading avatar and trailing checkbox, in dark mode.](img/specs-27.png)

1. With leading avatar
2. With leading avatar and trailing checkbox

#### Leading image or thumbnail

![1, 2, and 3-line list items with and without a leading image and trailing checkbox, in dark mode.](img/specs-28.png)

1. With leading image
2. With leading image and trailing checkbox

#### Leading video

![1, 2, and 3-line list items with and without a leading video and trailing checkbox, in dark mode.](img/specs-29.png)

1. With leading video
2. With leading video and trailing checkbox

#### Leading icon

![1, 2, and 3-line list items with and without a leading icon and trailing checkbox, in dark mode.](img/specs-30.png)

1. With leading icon
2. With leading icon and trailing checkbox

#### Text-only

![1, 2, and 3-line text only list items with and without a trailing checkbox, in dark mode.](img/specs-31.png)

1. With text only
2. With text and trailing checkbox

#### Leading checkbox

![1, 2, and 3-line list items with and without a leading checkbox and trailing text, in dark mode.](img/specs-32.png)

1. With leading checkbox
2. With leading checkbox and trailing text

#### Leading radio button

![1, 2, and 3-line list items with and without a leading radio button and trailing text, in dark mode.](img/specs-33.png)

1. With leading radio button
2. With leading radio button and trailing text

#### Trailing switch

![1, 2, and 3-line list items with and without a leading icon and trailing switch, in dark mode.](img/specs-34.png)

1. With trailing switch
2. With leading icon and trailing switch
