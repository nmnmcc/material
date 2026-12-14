---
"@nmnmcc/material": minor
---

`Menu` takes `orientation: "horizontal"`: items in a row inside a fully rounded container, with icon-only items (`iconOnly` on `MenuItem`), groups, upright dividers and Right/Left keys, measured to the `md.comp.menus.horizontal` tokens. It scales up from its anchor and fades, as Compose's `DropdownMenu` does, so its round ends are never cut flat. A selected item's full corners are half its height, so its morph to and from medium corners never flashes a square. Menus that scroll keep a scrollbar on screen even where the system's scrollbars are overlays, and vibrant menu items turn their icons tertiary when hovered, focused or pressed.
