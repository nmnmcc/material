# Tabs: Accessibility

## Use cases

People should be able to use assistive tech to:

- Undertake actions or invoke navigation to a new destination
- Select an action or destination from an off-screen tab
- Maintain access to primary actions when the content is in a scrolled state

## Interaction & style

### Touch

- When a user taps on an icon button, a touch ripple appears, indicating interaction feedback
- The selected indicator becomes active and shifts into position once the touch has been engaged

[video: The ripple effect resulting from tapping on an action item.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaoxwho-GM3%20-%20Tabs%20-%20Accessibility%2001%20-%20DG%20-%20v01.mp4?alt=media)

Touch: Tap

### Scrollable

- When a set of tabs cannot fit on screen, scrollable tabs are used. They are best used for browsing on touch interfaces.
- To navigate between scrollable tabs, users swipe the set left or right. Users can also use arrow/tab to navigate through.
- It's **not recommended** to loop a tab set where it scrolls infinitely. This can trap users who are navigating linearly with a screen reader.
- To select an individual tab, users tap or press space/enter.
- Horizontal scrolling tabs meet accessibility requirements because they need to increase in width to respond to label text without affecting the layout, and horizontal scrolling is necessary to view those labels.

[video: Swiping right and left scrolls through tabs when scrolling is enabled.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlap071k-GM3%20-%20Tabs%20-%20Accessibility%2002%20-%20DG%20-%20v01.mp4?alt=media)

Scrollable tabs

### Cursor

- When hovered, the hover state appears, providing a visual cue that the icon button is interactive. When clicked (in both active and inactive states), a ripple appears and the indicator shifts into position, showing the user feedback.

[video: Hover state appears when hovering over tabs, clicking on them changes the state to active. ](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlap1lwx-GM3%20-%20Tabs%20-%20Accessibility%2003%20-%20DG%20-%20v01.mp4?alt=media)

Cursor: Hover, Click

### Keyboard & switch 

- When tabbed, a focus indicator appears, providing a visual cue to the user that the destination is now selected
- When the user engages with the selected tab via **Space** or **Enter** in active states, the user is taken to a new destination
- Within the tab menu, the user is able to arrow/tab through the menu items, **Space** or **Enter** to select an item, or tab to exit the active state

[video: Tabbing through navigation items. The focus indicator appears when an item is selected.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlap54g2-GM3%20-%20Tabs%20-%20Accessibility%2004%20-%20DG%20-%20v01.mp4?alt=media)

Keyboard/Switch: **Tab**, **Space** or **Enter**, **Arrow**

### Avoid applying density by default

Don't apply density to tabs by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

## Initial focus

On arrow/tab in a tab menu, the active indicator appears on the first interactive element, providing feedback to the user that it is selected. The user is then able to tab to additional interactive elements until all available items are complete within the tab menu.

[video: Arrow or Tab being used to navigate through a tab menu.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlap7wxi-GM3%20-%20Tabs%20-%20Accessibility%2005%20-%20DG%20-%20v01.mp4?alt=media)

Use Arrow/Tab to navigate through items

[video: Space or Enter being used to navigate through a tab menu.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlap9ese-GM3%20-%20Tabs%20-%20Accessibility%2006%20-%20DG%20-%20v01.mp4?alt=media)

Don't use Space/Enter for navigating tabs. Space/Enter is only used for completing actions.

## Keyboard navigation

| Keys                   | Actions                                                  |
| ---------------------- | -------------------------------------------------------- |
| Arrow                  | Focus lands on the next available navigation destination |
| **Space** or **Enter** | Activates the focused navigation destination             |
| Arrow                  | Allows navigation through menu items                     |

## Labeling elements

When the visible UI text is ambiguous, or there is no visible UI text, accessibility labels need to be more descriptive. For example, an icon button that visually represents a video camera requires additional information in its accessibility label to clarify the icon’s intent.

![Small device screen  with the tab highlighted and the label and role illustrated.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlapbu4q-07.png?alt=media)

While the icon visually represents a video camera, the accessibility label for this tab clarifies its function: **Video format media content**
