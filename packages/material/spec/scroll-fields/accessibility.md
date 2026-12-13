# Scroll fields: Accessibility

## Use cases

People should be able to use assistive technology to: 

- Select or enter values and units of measurement
- Enter measurement selection manually using input fields

## Interaction & style

### Include both swipe & text input options

Any scroll field needs a way to also input text with a keyboard, like a toggle button next to the scroll fields, or a separate text field.

Material's scroll time picker has a built-in button that toggles to an input time picker. Consider using a similar pattern.

[video: The keyboard toggle on a scroll field activates input mode and allows direct entry of liters.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuguspn0-GM3%20-%20Scroll%20Field%20-%20Guidelines%2011%20-%20IA%20-%20v01.mp4?alt=media)

Scroll fields are always paired with an input toggle in time pickers to allow text input

### Targets

Targets for inactive values need to maintain a minimum height of 48dp, which stretches outside the container by default.

![Diagram showing scroll field’s tap targets.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugql74i-02.png?alt=media)

All inactive values present should have a minimum 48dp height

## Keyboard navigation

| Keys                   | Actions                                              |
| ---------------------- | ---------------------------------------------------- |
| **Tab**                | Focus lands on scroll field                          |
| **Space** or **Enter** | Activates the scroll field                           |
| **Up** / **Down**      | Selects option above or below in scroll field’s list |
