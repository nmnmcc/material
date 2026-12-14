# Tree views: Guidelines

## Usage

Use a tree view for a hierarchy people browse and pick from: folders, an outline, categories. For one level, use a list; for a few groups of destinations, use a navigation drawer's sections.

## Items

- Keep labels short; a label that doesn't fit ends in an ellipsis, so put the full name in the detail view
- Use leading icons to tell kinds of items apart, such as folders and files, not to decorate
- Use trailing text for a count or a size
- Order items in a logical way, as in lists: alphabetical, by date, or as the author arranged them

## Opening and closing

- A press on a parent's expand icon opens or closes it
- In a tree whose items act, a press anywhere on a parent opens or closes it; a press on a leaf acts
- Opening a parent never opens its children; they keep their own state
- Keep a tree shallow: each level takes 24dp, so past five levels show the deep part on its own, such as in a list-detail view

## Selection

A tree has one selection mode, as a list does ([lists](https://m3.material.io/components/lists/guidelines)):

- **None**: items act, such as opening a file
- **Single**: a press selects an item, as a navigation destination; selection doesn't follow focus, so moving through the tree loads nothing
- **Multiple**: items show checkboxes. Checking a parent checks everything under it, and a parent is checked when everything under it is

## Loading children

- Mark a parent as having children before they load, so it shows an expand icon
- Start loading when it first opens; show the loading item until the children arrive

## Density

- Start at density 0. Offer denser items as a setting people opt in to, and don't change it with the window size ([grids & spacing](https://m3.material.io/foundations/layout/grids-spacing))
- Below density 0, items are shorter than a 48dp target: keep them for pointer and keyboard use, such as a file tree on desktop
