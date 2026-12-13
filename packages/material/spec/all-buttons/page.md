# All buttons: Tab 1

##### There are 10 types of buttons in Material 3\.

![10 types of buttons.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4kdl8gi-1.png?alt=media)

1. Button
2. Toggle button
3. Icon button
4. Toggle icon button
5. Split button
6. Standard button group
7. Connected button group
8. Floating action button (FAB)
9. Extended FAB
10. FAB menu

## Choosing buttons

| Level of emphasis                                                                       | Component                                                                                                                                                                                                                | Rationale                                                                                                                                                                                                                          | Example actions                           |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| High emphasis: For the primary, most important, or most common action on a screen       | [Extended FAB](https://m3.material.io/components/extended-fab/overview/), [FAB](https://m3.material.io/components/floating-action-button/overview/), and [FAB menu](https://m3.material.io/components/fab-menu/overview) | The FAB and extended FAB are the largest and most visually prominent buttons. They’re designed for a page’s primary action. The extended FAB is best on large screens. The FAB menu provides multiple options.                     | Create ComposeNew threadNew file          |
| High emphasis: For the primary, most important, or most common action on a screen       | [Button (filled)](https://m3.material.io/components/buttons/guidelines#9ecffdb3-ef29-47e7-8d5d-f78b404fcafe)                                                                                                             | The filled button’s primary color palette makes it the most prominent button after the FAB. It’s used for final or unblocking actions in a flow.                                                                                   | SaveConfirmDone                           |
| High emphasis: For the primary, most important, or most common action on a screen       | [Split button](https://m3.material.io/components/split-button/overview)                                                                                                                                                  | The split button’s primary color palette and menu icon are best used for key actions with multiple options.                                                                                                                        | SendAddCreate                             |
| High emphasis: For the primary, most important, or most common action on a screen       | [Button group](https://m3.material.io/components/button-groups/overview)                                                                                                                                                 | The standard button group uses color, motion, and shape to capture attention. Use it to show multiple key actions.                                                                                                                 | Back, Pause, Next                         |
| Medium emphasis: For important actions that don’t distract users from the main task     | [Button (tonal)](https://m3.material.io/components/buttons/guidelines#07a1577b-aaf5-4824-a698-03526421058b)                                                                                                              | The tonal button has a secondary color palette, making it less visually prominent than a regular, filled button. It can be used for final or unblocking actions, or for supporting actions.                                        | SaveConfirmDone                           |
| Medium emphasis: For important actions that don’t distract users from the main task     | [Button (elevated)](https://m3.material.io/components/buttons/guidelines#4e89da4d-a8fa-4e20-bb8d-b8a93eff3e3e)                                                                                                           | The elevated button has a secondary color palette and a shadow. Only use it when a button requires visual separation from a patterned background.                                                                                  | ReplyView allAdd to cartTake out of trash |
| Medium emphasis: For important actions that don’t distract users from the main task     | [Button (outlined)](https://m3.material.io/components/buttons/guidelines#3742b09f-c224-43e0-a83e-541bd29d0f05)                                                                                                           | Use an outlined button for actions that need attention but aren’t the primary action, such as “See all” or “Add to cart.” This is also the button to use for giving someone the opportunity to change their mind or escape a flow. | ReplyView allAdd to cartTake out of trash |
| Low emphasis: For optional or supplementary actions with the least amount of prominence |                                                                                                                                                                                                                          | The connected button group shows multiple related options. Use it for changing the content visible on a page.                                                                                                                      | Walk, Bike, Drive                         |
| Low emphasis: For optional or supplementary actions with the least amount of prominence | [Button (text)](https://m3.material.io/components/buttons/guidelines#c9bcbc0b-ee05-45ad-8e80-e814ae919fbb)                                                                                                               | The text button has no outline or fill. It should be used for actions not essential to the user journey.                                                                                                                           | Learn moreView allChange accountTurn on   |
| Low emphasis: For optional or supplementary actions with the least amount of prominence | [Icon button](https://m3.material.io/components/icon-buttons/overview)                                                                                                                                                   | The most compact and subtle type of button, icon buttons are used for optional supplementary actions such as “Bookmark” or “Star.”                                                                                                 | Add to Favorites Print                    |

## Hierarchy

**One high emphasis button**

Each screen should contain a single prominent button for the primary action. This high-emphasis button commands the most attention. The arrangement of on-screen elements should clearly communicate that other buttons are less important.

  
**Other buttons**

A product can show more than one button at a time in a layout. Use different color styles to create visual hierarchy and indicate the importance of each button.

![3 types of hierarchy: high emphasis, medium emphasis, and low emphasis.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwl8437d-2.png?alt=media)

A button’s level of emphasis helps determine its appearance, typography, and placement

## Placement

Use a combination of button styles on the same screen to focus attention on a primary action, while offering alternatives.

![Newsfeed screen with 3 different types of buttons following the emphasis hierarchy.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k8798m-3.png?alt=media)

1. A filled button for a high-emphasis action
2. A text button for a low-emphasis action
3. An extended FAB for the highest emphasis action

![Text button to the left of a filled button.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87hb1-4.png?alt=media)

For multiple actions, choose a higher-emphasis button for the more important action, such as a filled button next to a text button

![Outlined button to the left of a filled button.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87km1-5.png?alt=media)

When using multiple buttons, you can place an outlined button (medium emphasis) next to a filled button (high emphasis)

![Text button to the left of an outlined button.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87oz2-6.png?alt=media)

When using multiple buttons, you can place a text button (low emphasis) next to an outlined button (medium emphasis)

![Single filled button at the bottom of a mobile screen.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87stt-7.png?alt=media)

Use a filled button on its own for a single important action

![Filled button stacked above a text button.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4k87x4t-8.png?alt=media)

Avoid placing a button below another button if there's space to place them side-by-side
