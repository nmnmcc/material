# Tree views: Overview

- A tree view shows a hierarchy: items that hold other items, opened and closed in place
- Drawn as expressive list items, one level indented per depth, from Material color roles, type scale, shape, state layers and motion springs
- Items act, are selected one at a time, or are checked many at a time
- A parent's children can load when it first opens
- Density can be raised by people who opt in, in 4dp steps ([component scaling](https://m3.material.io/foundations/layout/grids-spacing))

## Elements

| Element      | Shows                                                         |
| ------------ | ------------------------------------------------------------- |
| Item         | One node: its label, and optionally an icon and trailing text |
| Expand icon  | Whether a parent is open; it turns as the parent opens        |
| Group        | A parent's children, one level in                             |
| Checkbox     | Which items are checked, in a multi-select tree               |
| Loading item | That a parent's children are on their way                     |

## Sources

Material 3 has no tree. Its lists expand one level ([lists](https://m3.material.io/components/lists/specs), the `md.comp.list.expand` tokens), and its navigation drawer groups destinations in sections; neither nests. These pages define a tree on Material's foundations:

- Items, their colors, shape morphing and state layers follow expressive list items; the opening group follows the list's expand interaction
- Behaviour and keys follow the WAI-ARIA Authoring Practices [tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)
- Option names follow [MUI X Tree View](https://mui.com/x/react-tree-view/) where they fit (`items`, `expandedItems` as `expanded`, `selectedItems` as `selected`, `checkboxSelection` as `selection: "multiple"`)
