# Time pickers: Accessibility

## Use cases

People should be able to use assistive technology to: 

- Select or enter hours, minutes, seconds, or milliseconds
- Choose between 12-hour or 24-hour clock format
- Enter time selection directly using input fields

## Interaction & style

Material requires time pickers to allow direct time entry through text input in addition to the scroll and dial selector. This toggle is built into the component by default.

Allowing text input makes it easier for those using keyboard inputs rather than touch screens.

![Time picker with active manual text input for hours.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2bxcw-01.png?alt=media)

Text input is available for both dial and scroll time pickers

### Targets

Targets for a scroll field’s inactive values need to be at least 48dp high.

The tap targets for the AM/PM button and input toggle need to be at least 48x48dp.

![Diagram showing scroll fields' target sizes.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2f323-02.png?alt=media)

Scroll fields, whether active or inactive, must be at least 48dp high

Targets for each dial item need to be at least 48x48dp.

![Dial time picker selector specs, selecting hour 7.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2ijk3-03.png?alt=media)

Dial targets should be a minimum of 48x48dp

## Keyboard navigation

| **Keys**               | **Actions**                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Tab**                | Focus lands on (non-disabled) time slot, and moves to the next element                                                                                                                                       |
| **Shift** \+ **Tab**   | Focus moves to the previous element                                                                                                                                                                          |
| **Arrow keys**         | Focus moves between hours or minutes, once hour or minute field is selected. When AM/PM radio group is focused, selection moves between AM and PM.Up / down moves to previous / next option in scroll field. |
| **Space** or **Enter** | Activates the (non-disabled) time slot or button.Allows direct entry of numbers in input.Confirms hour and minute for dial, input, and scroll.                                                               |

## Labeling elements

The hour and minute fields have different roles depending on the type of time picker.

![Accessibility tag on a dial time picker's hour field lists “Toggle” for the element.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds4viy-04.png?alt=media)

On dial time pickers, the fields are toggles, not directly editable text fields

![Accessibility tag on an input time picker's hour field lists “Text input” for role.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds50lv-05.png?alt=media)

On input time pickers, the fields are text inputs

![Accessibility tag on a scroll time picker's hour  field lists “Rotor” for element. ](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds55qr-06.png?alt=media)

On scroll time pickers, the fields are rotors

The AM/PM buttons use a **radio group** role, as only one can be selected at a time.

![Accessibility tag on the AM button lists “Label: AM, Role: Button.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds2ksd-07.png?alt=media)

The AM/PM buttons are **radio group**. Selecting one unselects the other.

Each hour on the dial input is listed out of 12 for a 12-hour dial. Minutes are listed out of 60\. Examples:

- “Hour 7 of 12”
- “Hour 23”
- “Minute 24 of 60”

![Accessibility tag on the time picker's dial selector lists "Hour 7 of 12.”](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul346rr-08.png?alt=media)

The label on a dial time picker shows the hour out of 12, on a 12-hour dial

| **Element**               | **Accessibility label**                                                       | **Role (Wiz and Jetpack Compose)** | **Role (Android Views)** |
| ------------------------- | ----------------------------------------------------------------------------- | ---------------------------------- | ------------------------ |
| Hour input                | Hour                                                                          | Text input                         | Text input               |
| Hour scroll               | Hour                                                                          | Rotor (element)                    | Rotor (element)          |
| Hour dial                 | Hour                                                                          | Toggle (element)                   | Toggle (element)         |
| Minute input              | Minute                                                                        | Text input                         | Text input               |
| Minute dial               | Minute                                                                        | Rotor (element)                    | Rotor (element)          |
| Minute toggle             | Minute                                                                        | Toggle (element)                   | Toggle (element)         |
| AM/PM selection           | AM PM                                                                         | Radio group                        | Radio group              |
| Picker toggle button      | Toggle input pickerToggle dial pickerToggle scroll picker                     | Button                             | Button                   |
| Cancel button             | Cancel                                                                        | Button                             | Button                   |
| OK button                 | OK                                                                            | Button                             | Button                   |
| Clock dial time selection | 12-hour: Hour {Value} of 1224-hour: Hour {Value}Minutes: Minute {Value} of 60 | Button                             | Button                   |

## Navigation

### Initial focus

Initial focus lands on the hour field.

![Dial time picker with hour in focus.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds3l1s-09.png?alt=media)

The hour field is focused first

### Dial navigation

**Tab** to move through the hour, minute, and AM/PM options. Use arrow keys to toggle between AM and PM, and **Enter** to select.

**Enter** on the hour or minute field will allow selection of specific numbers. Once focus moves to the dial, it begins on minute 0 or hour 12\. **Right** or **Down** will move through hours or minutes clockwise. **Left** or **Up** will move counter-clockwise.

Selecting **Enter** will confirm hour or minute.

[video: A dial time picker with Tab and Left key moving the dial selector clockwise.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul49fpq-GMe-%20Time%20Pickers%20-%20Accessibility%2010%20-%20IA%20-%20V01.mp4?alt=media)

**Right** or **Down** moves the dial clockwise. **Left** or **Up** moves the dial counter-clockwise.
