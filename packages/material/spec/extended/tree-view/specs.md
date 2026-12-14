# Tree views: Specs

## Anatomy

1. Container
2. Item
3. Expand icon
4. Checkbox (multi-select)
5. Leading icon (optional)
6. Label text
7. Trailing text (optional)
8. Group: a parent's children, indented one level
9. Loading item

## Tokens & specs

[tokens: md.comp.tree-view]

## Color

| Element                      | Role                                                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| Container                    | None: the surface the tree is on                                     |
| Label text                   | On surface (`md.comp.list.list-item.label-text.color`)               |
| Expand icon, leading icon    | On surface variant (`md.comp.list.list-item.leading-icon.color`)     |
| Trailing text                | On surface variant (`md.comp.list.list-item.trailing-supporting-text.color`) |
| Selected item container      | Secondary container (`md.comp.list.list-item.selected.container.color`) |
| Selected item content        | On secondary container (`md.comp.list.list-item.selected.label-text.color`) |
| Checkbox                     | As the checkbox: primary when checked or mixed                       |
| State layer                  | On surface                                                           |
| Focus indicator              | Secondary                                                            |
| Disabled content             | On surface at 38%                                                    |
| Loading item text            | On surface variant                                                   |
| Loading indicator            | Primary                                                              |

## Measurements

| Element      | Density 0 | −1   | −2   | −3   |
| ------------ | --------- | ---- | ---- | ---- |
| Item height  | 48dp      | 44dp | 40dp | 36dp |

An item is one line, so at density 0 it is as tall as its target, 48dp. Each density step takes 4dp, as Material's [component scaling](https://m3.material.io/foundations/layout/grids-spacing) applies it; text and icons keep their size.

| Element         | Value                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------- |
| Item padding    | 16dp start and end (`md.sys.measurement.space200`, the list item's leading and trailing space) |
| Indent          | 24dp per level (`md.sys.measurement.space300`), inside the item: a selected item's container spans the tree's width |
| Expand icon     | 20dp `chevron_right` (`md.comp.list.list-item.leading-icon.expressive.size`), 4dp before the next element; a leaf keeps its space empty, so siblings' labels line up |
| Checkbox        | 18dp box in a 20dp space, its 40dp state layer reaching past it, as a list's leading checkbox; 12dp before the next element |
| Leading icon    | 20dp, 12dp before the label (`md.comp.list.list-item.between-space`)                          |
| Trailing text   | 12dp after the label                                                                          |
| Item shape      | 4dp (`md.comp.list.list-item.container.expressive.shape`)                                     |
| Loading indicator | 20dp, in the place of the leading icon                                                      |

## Typography

| Element            | Type role   |
| ------------------ | ----------- |
| Label text         | Body large  |
| Trailing text      | Label small |
| Loading item text  | Body large  |

A label stays on one line and ends in an ellipsis when it doesn't fit; trailing text never shrinks.

## States

| State    | Item                                                                                   |
| -------- | -------------------------------------------------------------------------------------- |
| Hover    | 8% state layer; corners 12dp (`md.comp.list.list-item.hovered.container.expressive.shape`) |
| Focus    | 10% state layer, the focus ring 3dp secondary inside the item; corners 16dp             |
| Pressed  | Ripple; corners 16dp                                                                    |
| Expanded | Expand icon turned 90° (pointing down); the group shows                                  |
| Selected | Secondary container, content in on secondary container; corners 16dp (`md.comp.list.list-item.selected.container.shape`) |
| Checked  | Checkbox checked. A parent with some but not all descendants checked shows mixed         |
| Disabled | Content on surface at 38%; no state layer, and presses do nothing                       |
| Loading  | An open parent whose children are loading shows one loading item: the loading indicator and "Loading" |

## Motion

| Change                                    | Spring                                                   |
| ----------------------------------------- | -------------------------------------------------------- |
| Group opens and closes: its height        | Default spatial, as the list's expand interaction        |
| Expand icon turns                         | Fast spatial                                             |
| Corners morph between states              | Fast spatial                                             |
| State layers, selected color, checkbox    | Fast effects                                             |

The group clips while it moves, so children slide in from under their parent.
