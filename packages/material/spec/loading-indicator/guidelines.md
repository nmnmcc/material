# Loading indicator: Guidelines

[video: Loading indicator on media player.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm41ke7ak-Loading_Indicator-A2.mp4?alt=media)

Loading indicators are best for indicating a short, indeterminate wait time

## Usage

Loading indicators use animation to grab attention, mitigate perceived latency, and indicate that an activity is in progress.  
  
They should be used when progress isn’t detectable, or when it’s not necessary to indicate how long an activity will take.  
  
While similar in function to circular progress indicators, loading indicators are a better alternative for short processes between 200ms and 5s.

[video: Loading indicator in loading state with “Getting your device ready...”.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd0ml7-Loading_Indicator-B.mp4?alt=media)

Use a loading indicator when a background process is running

Choose a loading or progress indicator that corresponds to the expected wait time and type of process.   
  
If the wait is very long, consider allowing users to navigate away from the page while the process finishes up.

| Expected wait time           | Recommendation     |
| ---------------------------- | ------------------ |
| Instant (under 200ms)        | No indicator       |
| Short (between 200ms and 5s) | Loading indicator  |
| Long (Over 5s)               | Progress indicator |

[video: Content appearing on a screen quickly without a loading indicator.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd16y4-Loading_Indicator-C.mp4?alt=media)

**Instant (under 200ms):** Display the content immediately

[video: Content appearing on a screen with a slight lag and a loading indicator.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd1o64-Loading_Indicator-D.mp4?alt=media)

**Short (between 200ms and 5s):** Use a loading indicator

[video: Content appearing on a screen with a long lag and a progress indicator.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd27h6-Loading-Indicator-E.mp4?alt=media)

**Long (over 5s):** Use a progress indicator

When a process can transition from indeterminate (unknown progress) to determinate (known remaining progress), transition between the corresponding progress indicators.   
  
Don’t transition a loading indicator into a progress indicator.

[video: A screen transitioning from an indeterminate progress indicator to a determinate progress indicator. ](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5l84tah-Loading-Indicator-F3.mp4?alt=media)

Transition from an indeterminate progress indicator to a determinate progress indicator

[video: A screen transitioning from a loading indicator to a determinate progress indicator.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5l855gf-Loading-Indicator-G2.mp4?alt=media)

Avoid transitioning from a loading indicator to a determinate progress indicator

## Anatomy

![2 parts of an active indicator.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0cads86-7.png?alt=media)

1. Active indicator
2. Container (optional)

### Active indicator

The active indicator is a looping shape morph sequence composed of seven unique Material 3 shapes.  
  
[More about the Material shape library](https://m3.material.io/styles/shape/overview-principles#579dd4ba-39f3-4e60-bd9b-1d97ed6ef1bf)

![Active indicator with shape morph.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0cafeiy-8.png?alt=media)

The active indicator morphs shape to capture attention

### Container (optional)

When the container is visible, the active indicator should change color from **primary** to **on-primary-container**.  
  
The container should be visible when the loading indicator is placed over other content. This helps it stand out better by giving it a stronger contrast. It’s not needed when the loading indicator is placed directly on a surface.  
  
The container should be used with pull-to-refresh behavior.

![Active indicator with container.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0caha9b-9.png?alt=media)

The container is a circle that provides extra contrast from body content

## Placement

While loading a page or container, the loading indicator should be centered on the element.

[video: Active indicator with shape morph centered on a screen.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm41keuij-Loading-Indicator-H2.mp4?alt=media)

Center the loading indicator in the middle of the page or container

When loading more items on a page with existing content, place the loading indicator in the empty space where the new content will appear. Avoid overlapping existing content.

[video: Loading indicator with shape morph underneath photos in a photo app.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd4yi5-Loading-Indicator-I.mp4?alt=media)

Center the loading indicator in the empty space where content will appear

Loading indicators can be placed within other components, such as buttons, to indicate that the action is ongoing, such as validating a form or checking for updates.

[video: Loading indicator in a button.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd5yv7-Loading-Indicator-J.mp4?alt=media)

Loading indicators can be placed in buttons that take a few seconds to take effect

[video: Loading indicator as the icon in a tab.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd65dd-Loading-Indicator-K.mp4?alt=media)

Use loading indicators to show progress without taking up much space

## Responsive layout

Loading indicators default to 48dp, but the size is flexible. It should be between 24dp to 240dp, depending on the placement and the breakpoint. Avoid exceeding the minimum and maximum sizes.  
  
The ratio between the container and the active indicator stays the same when resizing the loading indicator.   
  
Reserve very large progress indicators for large and extra-large windows, like desktop.

![Loading indicators can range from 24dps to 240dps.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0caprda-12.png?alt=media)

Loading indicators can range in size from 24–240dp

### Larger windows

As the pane or window size grows, consider scaling the loading indicator as well, so it remains proportional in size to the empty space around it. The loading indicator shouldn’t exceed 240dp.

[video: Loading indicator on mobile and tablet screens.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbf4z7li-GM3_Expressive_Loading-Indicator_Guidelines_16_IA_v01.mp4?alt=media)

The loading indicator’s default size is ideal for mobile and other compact windows. The loading indicator should scale up in larger windows.

## Behavior

### Pull-to-refresh

The loading indicator is used in [pull-to-refresh](https://developer.android.com/develop/ui/compose/components/pull-to-refresh) on Jetpack Compose only.  
  
Pull-to-refresh is an Android system feature that manually refreshes screen content with an action or gesture. It’s used at the beginning of lists, grid lists, and card collections where the most recent content appears.  
  
It’s best to use pull-to-refresh with dynamic content that can have frequent updates, where people have a high chance of seeing new content after refreshing.

[video: A loading indicator can appear above content in pull-to-refresh.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdewmr-Loading-Indicator-M.mp4?alt=media)

The loading indicator for pull-to-refresh can appear on top of the content or adjacent to it

### Threshold requirements

To ensure intentional usage of the pull-to-refresh gesture, the loading indicator must pass a threshold before the app will refresh.

[video: Loading indicator with screen refresh after threshold time has passed.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfatx-Loading-Indicator-N.mp4?alt=media)

After passing the threshold, completing the gesture initiates a refresh

[video: Loading indicator reversed can cancel refresh action.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfhyq-Loading-Indicator-O.mp4?alt=media)

Reversing the gesture past the threshold will cancel the refresh action

The loading indicator remains visible until the refresh activity completes and any new content is visible, or someone navigates away from the refreshing content.

[video: A loading indicator at the top of a screen, which appears until content loads.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfwxf-Loading-Indicator-P.mp4?alt=media)

Keep the loading indicator in view until the activity is completed to provide status of the refresh activity

[video: A loading indicator that scrolls off screen.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdg3wa-Loading-Indicator-Q.mp4?alt=media)

Don’t scroll the loading indicator off-screen, as it hides the status of the refresh activity. It could imply that the refresh activity is associated with a specific component, such as a card, instead of the entire screen.
