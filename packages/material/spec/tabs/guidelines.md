# Tabs: Guidelines

## Usage

Tabs organize groups of related content that are at the same level of hierarchy.

![Mobile screen with 3 tabs: video, photos and audio. Each tab has an an icon and text.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlamvmq3-01.png?alt=media)

Tab labels can include icons and text. Text labels should be short.

There are two variants of tabs:

1. Primary tabs
2. Secondary tabs

Primary tabs are placed at the top of the content pane under app bars. They display the main content destinations.  
  
Secondary tabs are used within a content area to further separate related content and establish hierarchy.

![3 primary tabs above 3 secondary tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlamxbti-02.png?alt=media)

1. Primary tabs
2. Secondary tabs

### Related content  

Use tabs to group related content, not _sequential_ content.

![Scrolling up and down through content, then swiping left through tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlamyk1x-03_do.png?alt=media)

Utilize tabs to categorize related groups of content into clearly defined sets

![Mobile screen with scrollable tabs of sequential content: Chapter 1, Chapter 2, Chapter 3 and Chapter 4.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlamztcr-04_don't.png?alt=media)

Don’t use tabs to move through sequential content that needs to be read in a particular order. Instead, create hierarchy within the content using techniques like typography style and open space.

## Anatomy

![6 components of tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlan0qct-05.png?alt=media)

1. Container
2. Icon (optional)
3. Badge (optional)
4. Label
5. Divider
6. Active indicator

### Container

The container holds multiple tabs. Its contents can be fixed or scrollable.

It should always extend the full width of the window, with each tab equal in size.

The container is defined by a divider on the bottom edge to separate it from the content below. Content may scroll under the container.

![Mobile screen with fixed tabs with a dotted border to illustrate the container area.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlan29sj-06.png?alt=media)

The container should span the full width of the window

### Icon (optional)

Icons communicate the kind of content within a tab. Icons should be simple and recognizable.

![Media screen with primary tabs with icons and labels.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlan4cgy-07.png?alt=media)

Tabs can use a combination of labels and icons

Icons alone aren’t as effective as text labels at communicating complex content.

Use caution when representing tab content with icons alone, as an icon’s meaning may not be clear.

![Mobile screen with tabs represented by icons for “wishlist” and “location”.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlanptij-08_do.png?alt=media)

Use icons that are globally recognized when using icons alone

![Mobile screen with 1 tab labeled “Wishlist” and a second tab labeled “Orders” with an icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlan6pjz-09_don't.png?alt=media)

Don’t use tabs with both icons and text labels on only some tabs, but not others

### Label

Text labels should clearly and succinctly describe the content within the tab.

Tab labels appear in a single row. Labels can use a second line if needed, with truncated text. Alternatively, scrollable tabs can allow room for longer titles.

![A mobile app with the header “Fungi types” and primary tabs listing types of fungus.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlans72y-10.png?alt=media)

Tab labels should be short and succinct. There should be a clear relationship to the title above.

When using scrollable tabs, the first visible tab should be offset by 52dp from the left side of the device for both web and mobile. The width of each tab is defined by the length of its text label.

Avoid using inconsistent padding on each tab.

![Screen with scrollable tabs offset from the leading edge by 52dp.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlanton0-11_do.png?alt=media)

Offset the first scrollable tab 52dp from the leading edge so it's clear that more content is available

![Screen with scrollable tabs, with labels truncated with ellipsis.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlanu9st-12_don't.png?alt=media)

Don’t truncate labels unless required, as truncated text can impede comprehension

### Badge (optional) 

Badges can be used on primary or secondary tabs to show notifications or updates related to a specific tab. Limit badge content to four characters, including a "+".

Once the user views the relevant content in the tab, the badge value should update or the badge should disappear entirely.

Small and large badges can both be used with tabs. Read the [badge guidance](https://m3.material.io/components/badges/overview) for more details.

![Media app with 3 tabs labeled “Video”, “Photos”, and “Audio”. “Photos” is badged with “999+”.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlanw05n-13.png?alt=media)

Badges are used to highlight notifications related to tab specific content

### Active indicator

To differentiate an active tab from an inactive tab, apply an underline and color change to the active tab’s text and icon.

[video: Screen showing the changing selection of a active tab.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlanxmxd-GM3%20-%20Tabs%20-%20Guidelines%2014%20-%20DG%20-%20v01.mp4?alt=media)

An underline and color change differentiate an active tab from the inactive ones

## Choosing the tab variant

Primary tabs should be used when just one set of tabs is needed.  
  
Secondary tabs are necessary when a screen requires more than one level of tabs. These tabs use a simpler style of indicator, but their function is identical to primary tabs.

![Mobile screen with primary tabs near the top of the screen.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlao01uj-15.png?alt=media)

Tabs can be joined with components like app bars, embedded in a specific UI region, or nested into components like cards and sheets. Tabs control the UI region displayed below them.

## Placement

Tabs are displayed in a single row, with each tab connected to the content it represents. As a set, all tabs are unified by a shared topic.  
  
Secondary tabs should always be placed below primary tabs.

![Mobile screen with secondary tabs below the primary tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlao1t0g-16.png?alt=media)

Secondary tabs are found within other content to assist users with greater detail

## Adaptive design

### Compact

For fixed tabs, the maximum width for each tab should be determined by the width of the widest tab. The group of tabs should use a fluid margin and align to the center or leading edge of the body region.

Avoid using more than four tabs at once. At five or more tabs, the container becomes cramped.

![4 fixed tabs spaced to match one another.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlao4fqu-17.png?alt=media)

Tabs can grow in width in relation to the number of items contained within

## Behavior

### States

By default, tabs inherit enabled states with one active state.

The inactive and active states of a tab can inherit a hover, focus, and pressed state.

![4 states of an active tab.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6lmh7p-18.png?alt=media)

Enabled, hovered, focused, and pressed states for an active tab

### Fixed tabs

Fixed tabs display all tabs in a set simultaneously. They are best for switching between related content quickly, such as between transportation methods in a map. To navigate between fixed tabs, tap an individual tab, or swipe left or right in the content area.

[video: Mobile screen with fixed tabs, text only.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlao7yb9-GM3%20-%20Tabs%20-%20Guidelines%2019%20-%20DG%20-%20v01.mp4?alt=media)

Fixed tabs allow users to see all possible kinds of content available

### Tap a tab

Tapping a tab selects it.

[video: Tapping a tab selects it.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlao9y9w-GM3%20-%20Tabs%20-%20Guidelines%2020%20-%20DG%20-%20v01.mp4?alt=media)

Tapping on a tab directly

### Swipe within the content area

To navigate between tabs, users can swipe left or right within the content area.

[video: Swiping left or right on the content area moves the focus between fixed tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaob2bc-GM3%20-%20Tabs%20-%20Guidelines%2021%20-%20DG%20-%20v01.mp4?alt=media)

Users can swipe between fixed tabs to see related content quickly

Use caution when placing other swipeable content (such as interactive maps or list items) in the content area.

[video: Scrolling up and down through content, then swiping left through tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaoeoc5-GM3%20-%20Tabs%20-%20Guidelines%2022%20-%20DG%20-%20v01.mp4?alt=media)

Use different gesture directions when using tabs

[video: When scrolling up through content, tabs scroll behind the top app bar then reappear when scrolling back down.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaosxdw-GM3%20-%20Tabs%20-%20Guidelines%2023%20-%20DG%20-%20v01.mp4?alt=media)

Avoid placing swipeable items in the content area of a UI that has tabs, as the user may mistakenly swipe the wrong component

### Scrollable tabs

When a set of tabs can't fit on screen, use scrollable tabs. Scrollable tabs can use longer text labels and a larger number of tabs. They are best used for browsing on touch interfaces.

[video: Scrolling left and right on scrollable tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaomg2j-GM3%20-%20Tab%20-%20Guidelines%2024%20-%20IA%20-%20v01%20(1).mp4?alt=media)

Padding should remain the same when using scrolllable tabs and long labels

### Scrolling content

When a screen scrolls up and down through content, tabs can either be fixed to the top of the screen, or scroll off the screen. If they scroll off the screen, they will return when the user scrolls upward.

[video: A music app with fixed tabs at top of the screen, and cards scroll beneath the tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaooj30-GM3%20-%20Tabs%20-%20Guidelines%2025%20-%20DG%20-%20v01.mp4?alt=media)

Tabs can be used to create elevation



[video: When scrolling up through content, tabs scroll off screen, then reappear when scrolling back down.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaoqcl6-GM3%20-%20Tabs%20-%20Guidelines%2026%20-%20DG%20-%20v01.mp4?alt=media)

Tabs can scroll offscreen on scroll, and reappear when the page is scrolled up

[video: Tabs hidden behind an app bar while scrolling.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlaou87b-GM3_Tab_Guidelines_27_IA_v01.mp4?alt=media)

Don’t scroll tabs behind app bars. When tabs are attached to a component, they should appear and move as a single unit.
