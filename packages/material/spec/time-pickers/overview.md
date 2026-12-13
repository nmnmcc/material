# Time pickers: Overview

- Time pickers can be placed on a page, embedded directly within lists and sheets, or presented as modals
- Use **scroll pickers** inline, **dial pickers** in a modal, and have an option to swap these to **input pickers** for text input
- Can adapt to 12-hour and 24-hour time, horizontal or vertical orientations
- Only use for selecting hours and minutes
- Make sure time can easily be selected on a mobile device

![A scroll time picker, with the ability to select day of the week, next to a 12-hour dial time picker.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugz32pr-01.png?alt=media)

Time selection can be paired with day of the week and accessed through multiple inputs

## Availability & resources

## M3 Expressive update

The expressive update added the scroll time picker variant, updated shapes, and updated color styling to all variants. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

star

Note:

In Jetpack Compose, the Expressive styling is called "vibrant"

**Oct 2026**

Variants and naming

- Added **scroll time picker**
- Updated **input time picker** and **dial time picker** with expressive styles

Expressive styles

- Higher contrast on hour and minute fields, and dial selector
- Expressive button shape, color, and behavior for AM and PM buttons
- Removed **select time** label

![Expressive variants for time picker: scroll, input, and dial.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbza46v-03-2x.png?alt=media)

The expressive update added **scroll time pickers**, and updated **input** and **dial time pickers**

## Differences from M2 to M3 baseline

- Color: New color mappings and compatibility with dynamic color

![Time picker’s old color mappings. The selected hour of 7 and AM text is purple, on a purple background.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwacyuhf-04.png?alt=media)

M2: Time pickers had different color mappings

![Time picker's new color mappings. The selected hour of 7 and AM text is black, with different background colors.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwad1i2r-05.png?alt=media)

M3: Time pickers have new color mappings compatible with dynamic color
