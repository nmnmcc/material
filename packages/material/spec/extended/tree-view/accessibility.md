# Tree views: Accessibility

## Use cases

People should be able to do the following using assistive technology:

- Learn what the tree holds from its name
- Hear each item's name, its level, its position among its siblings, and whether it is open
- Open and close parents, and move between levels
- Select or check items, and hear what is selected or checked
- Hear that a parent's children are loading

## Interaction & style

The tree is a `tree`, named by its label; each item is a `treeitem` with `aria-level`, `aria-setsize` and `aria-posinset`, and a parent's children are a `group` inside it. A parent carries `aria-expanded`. An item is named by its label alone, never by its children.

A single-select tree marks the selected item with `aria-selected`. A multi-select tree is `aria-multiselectable` and marks items with `aria-checked`, `mixed` for a partly checked parent; its checkboxes are drawn, not separate controls. A disabled item is `aria-disabled` and can still be focused. A group whose children are loading is `aria-busy`, and its loading item reads "Loading".

The tree is one tab stop: the selected item, or the first item. Focus moves within it by the keys below ([tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)), without wrapping.

| Keys         | Action                                                                                  |
| ------------ | --------------------------------------------------------------------------------------- |
| Tab          | Into or out of the tree                                                                 |
| Down, Up     | Next or previous item shown                                                             |
| Right        | Opens a closed parent; on an open parent, moves to its first child                      |
| Left         | Closes an open parent; on a child, moves to its parent                                  |
| Home, End    | First or last item shown                                                                |
| Enter        | Acts on the item, or selects or checks it; in a tree whose items act, opens or closes a parent |
| Space        | Selects or checks the item                                                              |
| \*           | Opens every sibling of the item                                                         |
| A character  | Next item whose label starts with what was typed                                         |

In right-to-left text, Right and Left swap, and the expand icon points left.

Selection never rests on color alone: the selected item changes shape and the checkbox shows checks. In forced colors, the selected item is marked by `Highlight` and the focused item by its outline.
