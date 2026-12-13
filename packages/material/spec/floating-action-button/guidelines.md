# FABs: Guidelines

![3 screens with various FAB sizes.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6oa0a3-01.png?alt=media)

FABs have multiple sizes that scale with the breakpoint

## Usage

Use a FAB for the most important action on a screen; it appears in front of all other content.  
  
The FAB can be aligned left, center, or right. It can be positioned above the navigation bar, or nested within it.

![A Compose FAB is positioned above a nav bar on a mobile email inbox.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6oa5x4-02.png?alt=media)

FABs can use dynamic color

There are three FAB sizes:

1. FAB
2. Medium FAB (most recommended)
3. Large FAB

Choose the FAB size based on the visual hierarchy of your layout.   
  
Note: The small FAB is no longer recommended.

![3 FAB sizes.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkappjdx-03.png?alt=media)

1. FAB
2. Medium FAB
3. Large FAB

The FAB is the smallest size, and is best used in compact windows where other actions may be present on screen.  
  
The medium FAB is recommended for most situations, and works best in compact and medium windows. Use it for important actions without taking up too much space.   
  
A large FAB is useful in any breakpoint when the layout calls for a clear and prominent primary action, but is best suited for expanded and larger breakpoints, where its size helps draw attention.

![A medium FAB over an email app UI.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapq84r-04.png?alt=media)

Use a medium FAB in most breakpoints

![A large FAB over an email app UI.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapqn1b-05.png?alt=media)

Use a large FAB when the primary action needs to be prominent

![A photo feed with no FAB.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapr8x3-06-do.png?alt=media)

FABs are not needed on every screen, such as when images represent primary actions

![A screen with 3 FABs makes it hard to tell what the primary action should be.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaps2z9-07-don't.png?alt=media)

Don't display multiple FABs on a single screen

A FAB can transform into an extended FAB on larger screens, or it can transition into a FAB menu when selected. Use a FAB menu when there are many kinds of actions relevant to the FAB. 

[More on FAB menus](https://m3.material.io/components/fab-menu)

![A extended FAB saying “Share” with a less popular share icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6tcz8-08.png?alt=media)

Use the extended FAB when label text is necessary

![A FAB menu showing 3 actions related to sharing.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6uyqo-09.png?alt=media)

Use the FAB menu when there are many kinds of actions relevant to the FAB

## Actions

A FAB can trigger an action on the current screen, or it can perform an action that creates a new screen.  
  
A FAB promotes an important, constructive action such as:

- Create
- Favorite
- Share
- Start a process

![FABS for 12 common actions including, create, edit, and navigate.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaptzjv-10.png?alt=media)

Use FABs for primary, positive actions

Avoid using a FAB for minor or destructive actions, such as:

- Archive or trash
- Alerts or errors
- Limited tasks like cutting text
- Controls better suited to a toolbar, like to adjust volume or font color

![FABs for 18 minor or destructive actions, such as cut, trash, and volume.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapug9u-11.png?alt=media)

Don’t use FABs for minor, overflow, unclear, or destructive actions

## Anatomy

![2 elements of a FAB.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapv2og-12.png?alt=media)

1. Container
2. Icon

### Container

The FAB is typically displayed in a square container. The container shouldn’t be covered by other elements, such as badges.  
  
The container must have sufficient color contrast with the surface it’s placed on.

![A bright colored FAB has high contrast with the background.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq0msf-13.png?alt=media)

A FAB container color needs to stand out from its background

### Icon

An icon in a FAB should be clear and understandable. When hovering over a FAB on web products, FABs should display a tooltip with an accompanying icon text label. Use a filled icon instead of an outlined icon.  
  
A FAB shouldn't contain notifications or actions found elsewhere on a screen.

![4 FABs each with a simple icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq1779-14.png?alt=media)

Use clear and simple icons such as add, message, or edit

![4 FABs each with an ambiguous icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq1wxv-15.png?alt=media)

Don’t use confusing or open-ended icons to symbolize less common actions

## Adaptive design

In compact and medium breakpoints, the best place for the FAB is typically the lower right corner of a screen, since it’s easy to reach and is less likely to cover important content.  
  
In expanded breakpoints, consider placing the FAB in the upper left corner, like in the navigation rail. This positions it as one of the first interactive elements people see when they land on the page.  
  
Adjust the size of the FAB based on the context. Use a medium FAB for mobile layouts, and large FAB for tablets and large screens.

![Large screen layout showing FAB in upper left region of the screen, below navigation rail icon.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq2b6m-16.png?alt=media)

For large screens, place the FAB in the upper left corner

![A screen layout with several interactive elements. A single FAB is in the navigation rail.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq2qmb-17.png?alt=media)

A FAB can be used within a navigation component, such as a navigation rail

![A busy screen layout with 8 cards, each with their own FAB.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq35yc-18.png?alt=media)

Individual components, such as cards, shouldn’t have their own FAB

## Behaviors

### Appearing

When a FAB animates on screen, it expands outward from a central point. The icon within it can be animated as well.  
  
While FABs should be relevant to screen content, they aren't attached to the surface on which content appears. FABs move separately from other UI elements because of their relative importance.  
  
**Screen transitions** 
FABs can morph to launch related actions. When a screen changes its layout, the FAB should disappear and reappear during the transition.  
  
**Reappearance** 
The FAB should only reappear if it's relevant to the new screen. It should reappear in the same position, if possible.

[video: FAB appearing from the bottom of the screen, moving to a position above the navigation bar.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p42wm-GM3%20-%20Button%20FAB%20-%20Guidelines-%2019%20-%20V02.mp4?alt=media)

FAB animating on screen

### Expanding

The FAB can expand and adapt to any shape using a container transform transition pattern. This includes a surface that's part of the app structure, or a surface that spans the entire screen.  
  
The FAB can also transition into a FAB menu.   
  
[More on FAB menus](https://m3.material.io/components/fab-menu)

[video: Compose FAB expands to container size, opening a draft email screen.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6pifj3-GM3%20-%20Button%20FAB%20-%20Guidelines-%2020%20-%20V02.mp4?alt=media)

FABs can expand and adapt to any shape

### Scrolling

FABs remain in place on scroll.  
  
Extended FABs can collapse into a FAB on scroll and expand on reaching the bottom of the view.

[video: Extended FAB collapsed into a FAB when scrolling on the page.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p5bok-GM3%20-%20Button%20FAB%20-%20Guidelines-%2021%20-%20V02.mp4?alt=media)

FABs stay in place above a scrolling background

### Moving across tabs

When tabs are present, the FAB should briefly disappear, then reappear when the new content moves into place. This shows that the FAB is not connected to any particular tab.

[video: FAB blinks away and reappears with new screen content.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p5ui9-GM3%20-%20Button%20FAB%20-%20Guidelines-%2022%20-%20V02.mp4?alt=media)

The FAB should disappear and reappear when switching pages

Don't animate the FAB with body content.

[video: FAB moves horizontally when scrolling between tabs.](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p6ltp-GM3%20-%20Button%20FAB%20-%20Guidelines-%2023%20-%20V02.mp4?alt=media)

Don’t keep the FAB on screen when switching pages
