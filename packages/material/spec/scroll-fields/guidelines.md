# Scroll fields: Guidelines

[video: Close-up of a scroll field component selecting height.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugsv6yd-GM3%20-%20Scroll%20Fields%20-%20Guidelines%2001%20-%20IA%20-%20v01.mp4?alt=media)

Scroll fields provide a flexible, focused way for people to input or adjust specific measurements and numeric values

## Usage

Scroll fields are an expressive way to select from a list of options. They're best used for numbers, but can be customized to many different use cases.

![Fitness app with scroll fields used to set desired heart rate.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugl9lil-02.png?alt=media)

Scroll fields are best used for choosing from a list of numbers

Scroll fields can be used for time selection, as well as other units of measurement like distance, weight, or temperature.

![UI displaying scroll fields setting temperature.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglgf16-03.png?alt=media)

Temperature can be set through paired scroll fields

Use scroll fields alongside other controls, like button groups, to set more specific filters or add greater choice.

If using scroll fields to choose time, use a time picker instead.

![Bottom sheet with an alarm using scroll fields for time, along with button group options for date of week.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugln1yz-04.png?alt=media)

Scroll fields can be used along with options for day to add precision

Multiple scroll fields can be placed side by side. If each scroll field is tracking a different value, clearly label each field.

![A timer with three scroll fields aligned to hours, minutes, and seconds.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglwygr-06.png?alt=media)

Add labels to scroll fields affecting different values

### Support keyboard input

For accessibility, scroll fields should have an option to swap to text input for keyboard users. Place this button near the scroll field.

In scroll time pickers, this button is built-in.

![Fitness app displaying a field for calories through scroll, with a keyboard icon to switch to text input.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglrn65-05.png?alt=media)

When scroll fields are present, the keyboard icon allows switching to text input

## Anatomy

The scroll field has different parts that can be customized.

![Diagram of scroll field listing container, inactive value, and active value.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugm0z3u-07.png?alt=media)

1. Scroll field container
2. Inactive value
3. Active value

![Diagram of scroll field elements with an active value and a container using a highlight and cursor.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugm2pcw-08.png?alt=media)

1. Selected scroll field container with highlight
2. Selected active value
3. Cursor

## Behavior

### Scrolling

To scroll between values in a field, swipe the field, or tap the inactive value above or below to navigate to it.

[video: ISO values are listed on a camera app, with inactive values scrollable by swiping or selecting the values themselves.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugsxvyc-GM3%20-%20Scroll%20Fields%20-%20Guidelines%2009%20-%20IA%20-%20v01.mp4?alt=media)

Scroll through values by swiping or tapping the inactive values

### Motion

Scrolled items snap to always be vertically centered. The active value is darker with an increased font size.

[video: Month and day in separate scroll fields being used for date selection.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugt1cdm-GM3%20-%20Scroll%20Field%20-%20Guidelines%2010%20-%20IA%20-%20v01.mp4?alt=media)

The item in the center of the container snaps into place

### Input behavior

When text input is selected, the numeric or standard keyboard can be used to select values.

For strings, the selection should auto-complete based on the initial character entered.

Any errors should appear below the scroll fields, and should highlight the incorrect value.

[video: UI for logging water shows numeric values added by keyboard after first selecting keyboard icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugt5bp2-GM3%20-%20Scroll%20Field%20-%20Guidelines%2011%20-%20IA%20-%20v01.mp4?alt=media)

Choosing text input swaps the focused scroll field to a text field

## Sizing

Material recommends only using up to four digits in scroll fields. However, more digits can still be added as needed. There are three size options with their own minimum widths:

- Small (1-2 digits): 100dp
- Medium (3 digits): 144dp
- Large (4 digits): 186dp

![Three different sizes of scroll fields: small with 2 digits, medium with 3 digits, and large with 4 digits.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugmu4uu-12.png?alt=media)

1. Small (1-2 digits)
2. Medium (3 digits)
3. Large (4 digits)

Avoid very long lists in scroll fields, such as consecutive numbers with five or more digits. Values should be quick to scroll to.

To avoid excessive scrolling time, add intervals between values, or use a different component for precise entry, like a text field.

![A banking app set to transfer money with the dollar amount running to five digits on a scroll field.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugmypl9-13-dont.png?alt=media)

Using five or more digits implies a long scroll time, unless values aren’t consecutive

## Placement

### Inline is preferred

Whenever possible, place scroll fields inline with content. When scroll fields are inline, people can easily see surrounding content.

![Camera app showing values for aperture and shutter speed above a scroll field to select ISO value.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugn8qe3-14.png?alt=media)

Inline scroll fields are ideal for multiple values that should be set together, like ISO, shutter speed, and aperture camera settings

### Non-modal dialog

When scroll fields can’t be placed inline, use a popup container like a non-modal dialog.

![An option to select a “custom amount” produces 2 scroll fields as a non-modal dialog to select total amount in ounces or liters.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpm1gf-15.png?alt=media)

When space is limited, scroll fields can be placed in a non-modal dialog

### Modal dialog

Modal dialogs should be used rarely, when the UI is too cluttered for a non-modal dialog.

![A modal listing temperature settings through two scroll fields.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpp75h-16-caution.png?alt=media)

Scroll fields can be placed in modals if needed

## Adaptive design

On larger screens, consider increasing scroll field height and width to more comfortably fill the containers they’re placed within.

[video: Scroll fields adapt to smaller or larger device size, filling the space.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugtau30-GM3%20-%20Scroll%20Field%20-%20Guidelines%2017%20-%20IA%20-%20v01.mp4?alt=media)

A taller and wider scroll field better fits the larger layout

### Customizations

Scroll fields can be customized to have a fixed size, or to adapt in size depending on the space they’re placed in. To preserve usability:

- Visually crop inactive values to indicate that more values are available by scrolling
- Corner radius shouldn't be less than 16dp

![Custom widths for a scroll field.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpyfqy-18.png?alt=media)

Scroll fields are customizable to fit panes of any size
